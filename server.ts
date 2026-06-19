/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";

// Interfaces for our DB structure
interface DBUser {
  id: string;
  username: string;
  passwordHash: string;
  passwordSalt: string;
  monthlyBudget: number;
  currency: string;
}

interface DBExpense {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
  type: 'income' | 'expense';
  userId: string;
}

interface Database {
  users: DBUser[];
  expenses: DBExpense[];
}

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");
const JWT_SECRET = process.env.JWT_SECRET || "expense-tracker-super-secret-key-2026";

// Initialize Database File if not exists
function initDB(): Database {
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    } catch (e) {
      console.error("Error reading database file, resetting database", e);
    }
  }
  const defaultDB: Database = { users: [], expenses: [] };
  fs.writeFileSync(DB_FILE, JSON.stringify(defaultDB, null, 2), "utf-8");
  return defaultDB;
}

const db = initDB();

function saveDB() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}

// Custom JWT Implementation using native Crypto
function signToken(payload: { userId: string; username: string }): string {
  const header = { alg: "HS256", typ: "JWT" };
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7; // 7 days expiration
  const fullPayload = { ...payload, exp };

  const base64Header = Buffer.from(JSON.stringify(header)).toString("base64url");
  const base64Payload = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");

  const signatureInput = `${base64Header}.${base64Payload}`;
  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(signatureInput)
    .digest("base64url");

  return `${signatureInput}.${signature}`;
}

function verifyToken(token: string): { userId: string; username: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, signature] = parts;
    const signatureInput = `${headerB64}.${payloadB64}`;
    
    const expectedSignature = crypto
      .createHmac("sha256", JWT_SECRET)
      .update(signatureInput)
      .digest("base64url");

    if (signature !== expectedSignature) return null;

    const payloadStr = Buffer.from(payloadB64, "base64url").toString("utf-8");
    const payload = JSON.parse(payloadStr);

    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null; // Expired
    }

    return { userId: payload.userId, username: payload.username };
  } catch (e) {
    return null;
  }
}

// Hash passwords using pbkdf2
function hashPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return { hash, salt };
}

function verifyPassword(password: string, hash: string, salt: string): boolean {
  const checkHash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return hash === checkHash;
}

// Express Application Setup
async function startServer() {
  const app = express();
  app.use(express.json());

  // CORS support (for development ease if frontend requests from elsewhere, though Vite proxies it)
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // Auth Middleware
  const authenticate = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided, authorization denied" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({ error: "Token is invalid or expired" });
    }

    (req as any).user = decoded;
    next();
  };

  // Seeding Default Expenses for a better dashboard demo
  const seedUserExpenses = (userId: string) => {
    const defaultExpenses: Omit<DBExpense, 'userId'>[] = [
      { id: "e1", amount: 1500, category: "Salary", date: "2026-06-01", description: "Monthly paycheck", type: "income" },
      { id: "e2", amount: 350, category: "Freelance", date: "2026-06-12", description: "UI Design project", type: "income" },
      { id: "e3", amount: 65, category: "Food & Dining", date: "2026-06-18", description: "Dinner with friends", type: "expense" },
      { id: "e4", amount: 120, category: "Transportation", date: "2026-06-15", description: "Monthly fuel refill", type: "expense" },
      { id: "e5", amount: 50, category: "Entertainment", date: "2026-06-17", description: "Netflix subscription & cinema", type: "expense" },
      { id: "e6", amount: 80, category: "Shopping", date: "2026-06-10", description: "Summer clothes", type: "expense" },
      { id: "e7", amount: 45, category: "Utilities", date: "2026-06-14", description: "Electricity bill", type: "expense" },
      { id: "e8", amount: 200, category: "Food & Dining", date: "2026-06-10", description: "Weekly grocery stocking", type: "expense" },
    ];

    defaultExpenses.forEach(exp => {
      db.expenses.push({
        ...exp,
        id: crypto.randomUUID(),
        userId
      });
    });
    saveDB();
  };

  // --- API ROUTE: AUTHENTICATION ---

  app.post("/api/auth/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Please enter all fields" });
    }

    const existingUser = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    const { hash, salt } = hashPassword(password);
    const newUser: DBUser = {
      id: crypto.randomUUID(),
      username,
      passwordHash: hash,
      passwordSalt: salt,
      monthlyBudget: 1500, // Default monthly budget
      currency: "USD" // Default currency
    };

    db.users.push(newUser);
    saveDB();

    // Auto-seed some realistic expenses to demonstrate the awesome interactive graphics instantly
    seedUserExpenses(newUser.id);

    const token = signToken({ userId: newUser.id, username: newUser.username });

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        monthlyBudget: newUser.monthlyBudget,
        currency: newUser.currency
      }
    });
  });

  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Please fill in all fields" });
    }

    const user = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const isMatch = verifyPassword(password, user.passwordHash, user.passwordSalt);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const token = signToken({ userId: user.id, username: user.username });

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        monthlyBudget: user.monthlyBudget,
        currency: user.currency
      }
    });
  });

  app.get("/api/auth/me", authenticate, (req: any, res) => {
    const user = db.users.find(u => u.id === req.user.userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      id: user.id,
      username: user.username,
      monthlyBudget: user.monthlyBudget,
      currency: user.currency
    });
  });

  app.put("/api/auth/profile", authenticate, (req: any, res) => {
    const { monthlyBudget, currency } = req.body;
    const userIndex = db.users.findIndex(u => u.id === req.user.userId);

    if (userIndex === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    if (monthlyBudget !== undefined) {
      db.users[userIndex].monthlyBudget = Number(monthlyBudget);
    }
    if (currency !== undefined) {
      db.users[userIndex].currency = String(currency);
    }

    saveDB();

    res.json({
      id: db.users[userIndex].id,
      username: db.users[userIndex].username,
      monthlyBudget: db.users[userIndex].monthlyBudget,
      currency: db.users[userIndex].currency
    });
  });

  // --- API ROUTE: EXPENSES (CRUD) ---

  // Get all user expenses
  app.get("/api/expenses", authenticate, (req: any, res) => {
    const userExpenses = db.expenses.filter(e => e.userId === req.user.userId);
    
    // Sort transactions by date descending, then id descending
    userExpenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    res.json(userExpenses);
  });

  // Create an expense
  app.post("/api/expenses", authenticate, (req: any, res) => {
    const { amount, category, date, description, type } = req.body;

    if (!amount || !category || !date || !type) {
      return res.status(400).json({ error: "Missing required fields (amount, category, date, type)" });
    }

    const newExpense: DBExpense = {
      id: crypto.randomUUID(),
      amount: Number(amount),
      category: String(category),
      date: String(date),
      description: String(description || ""),
      type: type === "income" ? "income" : "expense",
      userId: req.user.userId
    };

    db.expenses.push(newExpense);
    saveDB();

    res.status(201).json(newExpense);
  });

  // Edit Expense
  app.put("/api/expenses/:id", authenticate, (req: any, res) => {
    const { id } = req.params;
    const { amount, category, date, description, type } = req.body;

    const expenseIndex = db.expenses.findIndex(e => e.id === id && e.userId === req.user.userId);
    if (expenseIndex === -1) {
      return res.status(404).json({ error: "Transaction not found or unauthorized" });
    }

    if (amount !== undefined) db.expenses[expenseIndex].amount = Number(amount);
    if (category !== undefined) db.expenses[expenseIndex].category = String(category);
    if (date !== undefined) db.expenses[expenseIndex].date = String(date);
    if (description !== undefined) db.expenses[expenseIndex].description = String(description);
    if (type !== undefined) db.expenses[expenseIndex].type = type === "income" ? "income" : "expense";

    saveDB();
    res.json(db.expenses[expenseIndex]);
  });

  // Delete Expense
  app.delete("/api/expenses/:id", authenticate, (req: any, res) => {
    const { id } = req.params;
    const initialLength = db.expenses.length;

    db.expenses = db.expenses.filter(e => !(e.id === id && e.userId === req.user.userId));

    if (db.expenses.length === initialLength) {
      return res.status(404).json({ error: "Transaction not found or unauthorized" });
    }

    saveDB();
    res.json({ message: "Transaction deleted successfully" });
  });

  // --- API ROUTE: STATS & DASHBOARD DATA ---
  app.get("/api/stats", authenticate, (req: any, res) => {
    const uId = req.user.userId;
    const user = db.users.find(u => u.id === uId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const userExpenses = db.expenses.filter(e => e.userId === uId);

    // Calculate income, expense totals
    let totalIncome = 0;
    let totalExpenses = 0;

    userExpenses.forEach(exp => {
      if (exp.type === "income") {
        totalIncome += exp.amount;
      } else {
        totalExpenses += exp.amount;
      }
    });

    const balance = totalIncome - totalExpenses;
    const budgetUsagePercentage = user.monthlyBudget > 0 
      ? Math.round((totalExpenses / user.monthlyBudget) * 100) 
      : 0;

    // Category breakdown logic
    const categoryTotals: Record<string, number> = {};
    let totalSpentOnCategory = 0;

    userExpenses.forEach(exp => {
      if (exp.type === "expense") {
        categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
        totalSpentOnCategory += exp.amount;
      }
    });

    const colors = [
      "#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", 
      "#EC4899", "#14B8A6", "#6366F1", "#06B6D4", "#F43F5E"
    ];

    const categoryBreakdown = Object.entries(categoryTotals).map(([category, amount], index) => {
      const percentage = totalSpentOnCategory > 0 
        ? Math.round((amount / totalSpentOnCategory) * 100) 
        : 0;

      return {
        category,
        amount,
        percentage,
        color: colors[index % colors.length]
      };
    });

    // Sort category breakdown descending by spending amount
    categoryBreakdown.sort((a, b) => b.amount - a.amount);

    // Spending Trends: group by date for the last 30 days
    const dailyData: Record<string, { income: number; expenses: number }> = {};
    
    // Seed the last 14 days with 0s to make the AreaChart smooth and continuous
    for (let i = 14; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      dailyData[dateStr] = { income: 0, expenses: 0 };
    }

    userExpenses.forEach(exp => {
      const dateStr = exp.date;
      if (dailyData[dateStr]) {
        if (exp.type === "income") {
          dailyData[dateStr].income += exp.amount;
        } else {
          dailyData[dateStr].expenses += exp.amount;
        }
      } else {
        // If it falls outside the 14 days but we want to show it, we can list it
        dailyData[dateStr] = {
          income: exp.type === "income" ? exp.amount : 0,
          expenses: exp.type === "expense" ? exp.amount : 0
        };
      }
    });

    const spendingTrends = Object.entries(dailyData).map(([date, data]) => {
      // Format date for chart (e.g. "Jun 14")
      const parsedDate = new Date(date + "T00:00:00");
      const formattedDate = parsedDate.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return {
        date: formattedDate,
        rawDate: date,
        income: data.income,
        expenses: data.expenses
      };
    });

    // Sort spending trends by date ascending
    spendingTrends.sort((a, b) => a.rawDate.localeCompare(b.rawDate));

    res.json({
      totalIncome,
      totalExpenses,
      balance,
      budgetUsagePercentage,
      categoryBreakdown,
      spendingTrends
    });
  });

  // --- SERVICE INTEGRATION & FRONTEND MIDDLEWARE ---

  if (process.env.NODE_ENV !== "production") {
    // Vite middleware for Hot-Reload and developer local execution
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static files servier
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bound to exclusive port and interface
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Expense Tracker running on robust port ${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Critical server bootstrapping failure:", err);
});

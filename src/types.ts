/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  username: string;
  monthlyBudget: number;
  currency: string;
}

export type TransactionType = 'income' | 'expense';

export interface Expense {
  id: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  description: string;
  type: TransactionType;
  userId: string;
}

export interface BudgetLimit {
  category: string;
  limit: number;
}

export interface DashboardStats {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  budgetUsagePercentage: number;
  categoryBreakdown: { category: string; amount: number; percentage: number; color: string }[];
  spendingTrends: { date: string; income: number; expenses: number }[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

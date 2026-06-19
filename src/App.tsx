/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LogOut, Wallet, User as UserIcon, RefreshCw, Sun, Moon, Calendar, 
  TrendingUp, Compass, Settings, ShieldCheck, Sparkles, AlertCircle
} from 'lucide-react';
import { User, Expense, DashboardStats, AuthResponse } from './types';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import TransactionList from './components/TransactionList';
import BudgetSettings from './components/BudgetSettings';

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [appError, setAppError] = useState<string | null>(null);

  // Modal UI Controls
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  // Authenticate & save credentials
  const handleAuthSuccess = (authData: AuthResponse) => {
    localStorage.setItem('token', authData.token);
    localStorage.setItem('user', JSON.stringify(authData.user));
    setToken(authData.token);
    setUser(authData.user);
    setAppError(null);
  };

  // Sign out mechanism
  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setExpenses([]);
    setStats(null);
    setAppError(null);
  };

  // Synchronize statistics & transactions from API
  const syncTransactionsAndStats = async () => {
    if (!token) return;
    setLoadingData(true);
    setAppError(null);

    try {
      // Execute parallel calls
      const [expensesResponse, statsResponse] = await Promise.all([
        fetch('/api/expenses', {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
        fetch('/api/stats', {
          headers: { 'Authorization': `Bearer ${token}` },
        })
      ]);

      if (expensesResponse.status === 401 || statsResponse.status === 401) {
        handleSignOut();
        return;
      }

      if (!expensesResponse.ok || !statsResponse.ok) {
        throw new Error('Sync operation failed. Re-initiating interface update...');
      }

      const expensesData = await expensesResponse.json();
      const statsData = await statsResponse.json();

      setExpenses(expensesData);
      setStats(statsData);
    } catch (err: any) {
      setAppError(err.message || 'Error occurred while syncing finance streams');
    } finally {
      setLoadingData(false);
    }
  };

  // Load backend stats upon auth success
  useEffect(() => {
    if (token) {
      syncTransactionsAndStats();
    }
  }, [token]);

  // Handle local state edit of Budget limits & Currencies
  const handleProfileUpdate = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
    // Refetch newly recalculated stats
    syncTransactionsAndStats();
  };

  if (!token || !user) {
    return <Auth onSuccess={handleAuthSuccess} />;
  }

  return (
    <div id="main-app" className="min-h-screen bg-[#050505] text-[#E0E0E0] flex flex-col md:flex-row font-sans selection:bg-emerald-500/20 selection:text-white overflow-hidden">
      
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-64 border-r border-white/5 bg-[#0A0A0A] flex-col p-8 justify-between shrink-0 select-none">
        <div className="space-y-12">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-sm rotate-45"></div>
            </div>
            <span className="text-xl font-serif italic font-bold tracking-tight text-white">Aurelius</span>
          </div>

          {/* Nav groups */}
          <nav className="space-y-8">
            <div className="space-y-3.5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-semibold">Principal</p>
              <div className="flex items-center gap-2.5 text-xs text-emerald-400 font-medium">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                <span>Dashboard Overview</span>
              </div>
              <button
                id="sidebar-sync"
                type="button"
                onClick={syncTransactionsAndStats}
                disabled={loadingData}
                className="flex items-center gap-2.5 text-xs opacity-50 hover:opacity-100 text-left transition-opacity cursor-pointer w-full"
              >
                <RefreshCw size={12} className={loadingData ? "animate-spin" : ""} />
                <span>Synchronize Ledger</span>
              </button>
            </div>

            <div className="space-y-3.5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-semibold">Planning</p>
              <button
                id="sidebar-budgets"
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="flex items-center gap-2.5 text-xs opacity-50 hover:opacity-100 text-left transition-opacity cursor-pointer w-full"
              >
                <span>Budgets & Limits</span>
              </button>
            </div>

            <div className="space-y-3.5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-semibold">Account</p>
              <div className="text-xs text-white/50 flex flex-col gap-1.5 font-mono">
                <span className="text-[10px] tracking-tight">Active session as:</span>
                <span className="text-white font-bold truncate">{user.username}</span>
              </div>
            </div>
          </nav>
        </div>

        {/* User Card bottom */}
        <div className="pt-6 border-t border-white/5 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10 flex items-center justify-center text-xs font-mono font-bold shrink-0">
              {user.username.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{user.username}</p>
              <p className="text-[10px] opacity-40 font-mono">Pro Member</p>
            </div>
          </div>
          <button
            id="sidebar-btn-logout"
            type="button"
            onClick={handleSignOut}
            className="p-1.5 bg-white/5 hover:bg-rose-500/10 hover:text-rose-400 rounded-lg transition-all text-gray-400 shrink-0 cursor-pointer"
            title="Log Out"
          >
            <LogOut size={13} />
          </button>
        </div>
      </aside>

      {/* Topbar navigation - Mobile Only */}
      <header className="md:hidden flex items-center justify-between p-4 bg-[#0A0A0A] border-b border-white/5 select-none shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center">
            <div className="w-3.5 h-3.5 bg-white rounded-sm rotate-45 text-[9px]"></div>
          </div>
          <span className="text-lg font-serif italic font-bold tracking-tight text-white">Aurelius</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            id="mobile-btn-settings"
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="p-1.5 text-gray-400 hover:text-white"
          >
            <Settings size={16} />
          </button>
          <button
            id="mobile-btn-sync"
            type="button"
            onClick={syncTransactionsAndStats}
            disabled={loadingData}
            className="p-1.5 text-gray-400 hover:text-white"
          >
            <RefreshCw size={16} className={loadingData ? "animate-spin" : ""} />
          </button>
          <button
            id="mobile-btn-logout"
            type="button"
            onClick={handleSignOut}
            className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg"
          >
            <LogOut size={14} />
          </button>
        </div>
      </header>

      {/* Main Area Container - Scrollable */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-8 md:p-10 bg-[radial-gradient(circle_at_top_right,_#111,_#050505)] relative flex flex-col space-y-8">
        
        {/* Upper Master Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-6">
          <div>
            <h2 className="text-3xl sm:text-4xl font-serif italic text-white leading-none">Financial Overview</h2>
            <p className="text-xs text-white/40 mt-2 font-mono">
              System synchronized. Last ledger updates: {loadingData ? "Syncing..." : "Perfect state."}
            </p>
          </div>
          <button
            id="btn-quick-budget-trigger"
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 text-xs font-bold uppercase tracking-widest rounded-full transition-all cursor-pointer inline-flex items-center gap-1.5"
          >
            <Settings size={12} className="text-emerald-400" />
            Budget Settings
          </button>
        </header>

        {/* Sync Failure Notification */}
        {appError && (
          <motion.div
            id="error-stripe"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-4 bg-red-900/20 border border-red-500/20 text-red-300 rounded-xl flex items-start gap-3 text-xs"
          >
            <AlertCircle className="shrink-0 mt-0.5" size={15} />
            <div>
              <span className="font-bold uppercase tracking-wider block">Connection Glitch</span>
              <span>{appError}</span>
            </div>
            <button
              id="btn-dismiss-error"
              type="button"
              onClick={() => setAppError(null)}
              className="ml-auto hover:underline"
            >
              Dismiss
            </button>
          </motion.div>
        )}

        {/* Dashboard and transaction tables */}
        {stats ? (
          <div className="space-y-10">
            <Dashboard stats={stats} user={user} />
            
            <TransactionList 
              expenses={expenses} 
              user={user} 
              token={token} 
              onRefresh={syncTransactionsAndStats} 
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-32 text-center">
            <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
            <div>
              <p className="text-white/40 font-serif italic text-sm">Translating encrypted ledgers...</p>
              <p className="text-[10px] text-white/20 font-mono mt-1">Acquiring verified stream sequences</p>
            </div>
          </div>
        )}
      </main>

      {/* Global Settings Dialog */}
      <AnimatePresence>
        {isSettingsOpen && (
          <BudgetSettings 
            user={user} 
            token={token}
            onUpdate={handleProfileUpdate} 
            onClose={() => setIsSettingsOpen(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

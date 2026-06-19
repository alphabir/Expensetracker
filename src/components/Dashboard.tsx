/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, 
  PieChart, Pie, Cell, BarChart, Bar 
} from 'recharts';
import { motion } from 'motion/react';
import { 
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Percent, Award, Sparkles, 
  Compass, PieChart as PieIcon, LineChart as LineIcon
} from 'lucide-react';
import { DashboardStats, User } from '../types';

interface DashboardProps {
  stats: DashboardStats;
  user: User;
}

export default function Dashboard({ stats, user }: DashboardProps) {
  const currentSymbol = user.currency === 'EUR' ? '€' :
                        user.currency === 'GBP' ? '£' :
                        user.currency === 'INR' ? '₹' :
                        user.currency === 'JPY' ? '¥' : '$';

  // Quick statistics
  const currentBalance = stats.balance;
  const savingRate = stats.totalIncome > 0 
    ? Math.round((currentBalance / stats.totalIncome) * 100) 
    : 0;

  // Custom tooltips
  const renderTrendsTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0b0f19]/90 border border-white/10 backdrop-blur-md rounded-xl p-3 shadow-2xl text-xs font-sans">
          <div className="text-gray-400 font-medium mb-1.5">{payload[0].payload.date}</div>
          <div className="space-y-1">
            <div className="flex items-center gap-4 justify-between">
              <span className="text-emerald-400 font-medium flex items-center gap-1">● Income:</span>
              <span className="text-white font-mono font-bold">{currentSymbol}{payload[0].value.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-4 justify-between">
              <span className="text-rose-400 font-medium flex items-center gap-1">● Expense:</span>
              <span className="text-white font-mono font-bold">{currentSymbol}{payload[1].value.toLocaleString()}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const renderBreakdownTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0b0f19]/90 border border-white/10 backdrop-blur-md rounded-xl p-2.5 shadow-2xl text-xs font-sans">
          <div className="flex items-center gap-2 justify-between">
            <span className="text-white font-medium">{payload[0].name}</span>
            <span className="text-cyan-400 font-mono font-bold">{currentSymbol}{payload[0].value.toLocaleString()}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  // Advice Generator
  const getSmartFinancialAdvice = () => {
    if (stats.budgetUsagePercentage === 0) {
      return {
        message: "No current expenses registered. Add some transactions below to build your charts!",
        type: "neutral",
        emoji: "📖"
      };
    }
    if (stats.budgetUsagePercentage > 100) {
      return {
         message: `Attention: You exceeded your monthly limit by ${(stats.budgetUsagePercentage - 100)}%. Minimize discretionary shopping.`,
         type: "dangerous",
         emoji: "🏛️"
      };
    }
    if (stats.budgetUsagePercentage > 80) {
      return {
         message: "Approaching budget ceiling. Keep an eye on non-essential entertainment categories.",
         type: "warning",
         emoji: "🏺"
      };
    }
    if (savingRate > 50) {
      return {
         message: `Exceptional! Saving ${savingRate}% of income. Consider investing standard surpluses.`,
         type: "success",
         emoji: "⚜️"
      };
    }
    return {
       message: `Budget is stable at ${stats.budgetUsagePercentage}% consumption. Enjoy your remaining savings!`,
       type: "stable",
       emoji: "⚖️"
    };
  };

  const advice = getSmartFinancialAdvice();

  return (
    <div id="dashboard" className="space-y-6">
      
      {/* Smart Advice strip */}
      <motion.div
        id="advice-strip"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`border p-4 rounded-xl flex items-center gap-3.5 text-xs leading-relaxed transition-all ${
          advice.type === 'dangerous' 
            ? 'bg-red-500/10 border-red-500/20 text-red-300' 
            : advice.type === 'warning'
            ? 'bg-amber-500/10 border-amber-500/20 text-amber-300'
            : advice.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
            : 'bg-[#0a0a0a] border-white/5 text-white/70'
        }`}
      >
        <span className="text-sm bg-white/5 h-8 w-8 flex items-center justify-center rounded-lg shrink-0 border border-white/10">{advice.emoji}</span>
        <div>
          <span className="font-bold uppercase tracking-[0.15em] block text-[9px] text-white/40 mb-0.5">Aurelius Intellect</span>
          <span>{advice.message}</span>
        </div>
      </motion.div>

      {/* KPI Cards section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="bg-[#0A0A0A] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all flex flex-col justify-between h-40">
          <div className="flex items-center justify-between text-white/45">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em]">Total Income</span>
            <TrendingUp size={14} className="text-emerald-400" />
          </div>
          <div>
            <div className="text-3xl font-serif italic text-white tracking-tight font-bold">
              {currentSymbol}{stats.totalIncome.toLocaleString()}
            </div>
            <p className="text-[9px] text-white/30 tracking-tight mt-1 font-mono uppercase">Verified inflows</p>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="bg-[#0A0A0A] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all flex flex-col justify-between h-40">
          <div className="flex items-center justify-between text-white/45">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em]">Total Outflow</span>
            <TrendingDown size={14} className="text-rose-400" />
          </div>
          <div>
            <div className="text-3xl font-serif italic text-white tracking-tight font-bold">
              {currentSymbol}{stats.totalExpenses.toLocaleString()}
            </div>
            <p className="text-[9px] text-white/30 tracking-tight mt-1 font-mono uppercase">Disbursed ledgers</p>
          </div>
        </div>

        {/* Total Balance */}
        <div className="bg-[#0A0A0A] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all flex flex-col justify-between h-40">
          <div className="flex items-center justify-between text-white/45">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em]">Net Reserves</span>
            <Award size={14} className="text-purple-400" />
          </div>
          <div>
            <div className={`text-3xl font-serif italic tracking-tight font-bold ${currentBalance >= 0 ? 'text-white' : 'text-rose-400'}`}>
              {currentBalance < 0 ? '-' : ''}{currentSymbol}{Math.abs(currentBalance).toLocaleString()}
            </div>
            <p className="text-[9px] text-white/30 tracking-tight mt-1 font-mono uppercase">
              Saving rate: {savingRate > 0 ? savingRate : 0}%
            </p>
          </div>
        </div>

        {/* Monthly Budget Capacity */}
        <div className="bg-[#0A0A0A] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all flex flex-col justify-between h-40">
          <div className="flex items-center justify-between text-white/45 pl-0.5">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em]">Monthly Limit</span>
            <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded">
              {stats.budgetUsagePercentage}%
            </span>
          </div>
          <div>
            <div className="text-xl font-serif italic text-white font-bold tracking-tight">
              {currentSymbol}{stats.totalExpenses.toLocaleString()}{' '}
              <span className="text-xs text-white/30 font-normal font-sans not-italic">
                / {currentSymbol}{user.monthlyBudget.toLocaleString()}
              </span>
            </div>
            <div className="mt-2.5 w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${
                  stats.budgetUsagePercentage > 100 
                    ? 'bg-rose-500' 
                    : stats.budgetUsagePercentage > 80 
                    ? 'bg-amber-500' 
                    : 'bg-emerald-400'
                }`} 
                style={{ width: `${Math.min(stats.budgetUsagePercentage, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Spending Trends Chart */}
        <div className="lg:col-span-2 bg-[#0A0A0A] border border-white/5 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
              <LineIcon size={14} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white tracking-widest uppercase">Wealth Velocity & Trends</h3>
              <p className="text-[10px] text-white/40 mt-0.5">Dual area overlay mapping inflow vs outflows</p>
            </div>
          </div>

          <div className="h-72 w-full text-[10px]">
            {stats.spendingTrends && stats.spendingTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.spendingTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.03)" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="rgba(255, 255, 255, 0.25)" 
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                    style={{ fontSize: 9, fontFamily: 'monospace' }}
                  />
                  <YAxis 
                    stroke="rgba(255, 255, 255, 0.25)" 
                    tickLine={false} 
                    axisLine={false}
                    dx={-10}
                    style={{ fontSize: 9, fontFamily: 'monospace' }}
                  />
                  <Tooltip content={renderTrendsTooltip} cursor={{ stroke: 'rgba(255, 255, 255, 0.06)', strokeWidth: 1 }} />
                  <Area 
                    type="monotone" 
                    dataKey="income" 
                    stroke="#10B981" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorIncome)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="expenses" 
                    stroke="#8B5CF6" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorExpenses)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-white/30">
                No history entries recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Category Breakdown list */}
        <div className="bg-[#0A0A0A] border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-xl">
                <PieIcon size={14} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white tracking-widest uppercase">Destination Splits</h3>
                <p className="text-[10px] text-white/40 mt-0.5">Categorized distribution list</p>
              </div>
            </div>

            {/* Custom Pie Chart */}
            <div className="h-44 w-full flex justify-center items-center relative mb-4">
              {stats.categoryBreakdown && stats.categoryBreakdown.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.categoryBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="amount"
                        nameKey="category"
                      >
                        {stats.categoryBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={renderBreakdownTooltip} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none">
                    <span className="text-[9px] text-white/30 uppercase tracking-[0.12em] font-semibold">Volume</span>
                    <span className="text-sm font-bold text-white font-mono mt-0.5">{currentSymbol}{stats.totalExpenses.toLocaleString()}</span>
                  </div>
                </>
              ) : (
                <div className="text-white/20 text-xs">No active category allocations.</div>
              )}
            </div>
          </div>

          {/* List of active categories */}
          <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
            {stats.categoryBreakdown && stats.categoryBreakdown.length > 0 ? (
              stats.categoryBreakdown.map((cat, index) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span className="text-white/60 font-medium">{cat.category}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-white/80 font-mono">{currentSymbol}{cat.amount.toLocaleString()}</span>
                      <span className="text-emerald-400 font-bold font-mono">({cat.percentage}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-300"
                      style={{ backgroundColor: cat.color, width: `${cat.percentage}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-xs text-white/20 py-4">No categories spent.</div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Search, Filter, Calendar, Edit3, Trash2, X, Tag, DollarSign, TextQuote, AlertCircle, TrendingDown, TrendingUp
} from 'lucide-react';
import { Expense, User, TransactionType } from '../types';

interface TransactionListProps {
  expenses: Expense[];
  user: User;
  token: string;
  onRefresh: () => void;
}

const expenseCategories = [
  'Food & Dining', 'Rent & Housing', 'Entertainment', 'Transportation', 
  'Shopping', 'Utilities', 'Healthcare', 'Other'
];

const incomeCategories = [
  'Salary', 'Freelance', 'Investments', 'Other'
];

export default function TransactionList({ expenses, user, token, onRefresh }: TransactionListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');
  
  // Modal & Edit State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  
  // Form State
  const [formAmount, setFormAmount] = useState('');
  const [formCategory, setFormCategory] = useState(expenseCategories[0]);
  const [formDate, setFormDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [formDescription, setFormDescription] = useState('');
  const [formType, setFormType] = useState<TransactionType>('expense');
  
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Filter Categories
  const categoriesToUse = formType === 'expense' ? expenseCategories : incomeCategories;

  const currentSymbol = user.currency === 'EUR' ? '€' :
                        user.currency === 'GBP' ? '£' :
                        user.currency === 'INR' ? '₹' :
                        user.currency === 'JPY' ? '¥' : '$';

  // Toggle Modal for Add/Edit
  const openAddModal = () => {
    setIsEditing(false);
    setEditId(null);
    setFormAmount('');
    setFormType('expense');
    setFormCategory(expenseCategories[0]);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormDescription('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (expense: Expense) => {
    setIsEditing(true);
    setEditId(expense.id);
    setFormAmount(String(expense.amount));
    setFormType(expense.type);
    setFormCategory(expense.category);
    setFormDate(expense.date);
    setFormDescription(expense.description);
    setFormError(null);
    setIsModalOpen(true);
  };

  // Handle Form Submit
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const parsedAmount = parseFloat(formAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setFormError('Please enter a valid amount greater than 0.');
      return;
    }

    if (!formCategory) {
      setFormError('Please select a category.');
      return;
    }

    if (!formDate) {
      setFormError('Please select a date.');
      return;
    }

    setFormLoading(true);

    try {
      const url = isEditing ? `/api/expenses/${editId}` : '/api/expenses';
      const method = isEditing ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: parsedAmount,
          category: formCategory,
          date: formDate,
          description: formDescription.trim(),
          type: formType,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save your transaction');
      }

      onRefresh();
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  // Handle Delete
  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this transaction? This action is permanent.')) return;

    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete transaction');
      }

      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  // Filter Expenses
  const filteredExpenses = expenses.filter((exp) => {
    const matchesSearch = exp.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          exp.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'All' || exp.category === selectedCategory;
    const matchesType = selectedType === 'all' || exp.type === selectedType;

    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div id="transactions-container" className="space-y-6">
      {/* Search & Filter bar holding layout */}
      <div className="bg-[#0A0A0A] border border-white/5 rounded-2xl p-6 flex flex-col md:flex-row gap-4 justify-between items-center select-none">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/35">
            <Search size={14} />
          </div>
          <input
            id="transaction-search"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search descriptions & category..."
            className="w-full bg-white/5 border border-white/10 hover:border-white/15 focus:border-emerald-500/35 focus:bg-white/10 text-white rounded-xl py-2.5 pl-10 pr-4 text-xs transition-all focus:outline-none"
          />
        </div>

        {/* Options */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Type Filter */}
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/5 text-xs">
            {(['all', 'income', 'expense'] as const).map((type) => (
              <button
                id={`filter-type-${type}`}
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 rounded-lg capitalize font-bold text-[10px] tracking-wider uppercase transition-all whitespace-nowrap cursor-pointer ${
                  selectedType === type
                    ? 'bg-white text-black'
                    : 'text-white/40 hover:text-white/70'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Category Dropdown */}
          <div className="relative">
            <select
              id="filter-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white/5 border border-white/10 hover:border-white/15 focus:border-emerald-500/35 text-white rounded-xl px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-wider transition-all focus:outline-none outline-none appearance-none cursor-pointer pr-8"
            >
              <option value="All" className="bg-[#050505] text-white">All Categories</option>
              {[...expenseCategories, ...incomeCategories]
                .filter((v, i, self) => self.indexOf(v) === i)
                .map((cat) => (
                  <option key={cat} value={cat} className="bg-[#050505] text-white">
                    {cat}
                  </option>
                ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-white/30">
              <Filter size={11} />
            </div>
          </div>

          {/* Add Transaction Button */}
          <button
            id="btn-add-transaction"
            type="button"
            onClick={openAddModal}
            className="ml-auto md:ml-0 px-6 py-2.5 bg-white text-black hover:bg-emerald-400 active:scale-[0.98] font-bold text-[10px] uppercase tracking-widest rounded-full flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
          >
            <Plus size={12} className="stroke-[3]" />
            <span>Add Entry</span>
          </button>
        </div>
      </div>

      {/* Grid of details */}
      <div className="bg-[#0A0A0A] border border-white/5 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center select-none">
          <h3 className="text-xs font-bold text-white tracking-widest uppercase flex items-center gap-2">
            <span>Transaction Ledger</span>
            <span className="text-[9px] font-mono font-bold bg-white/5 text-emerald-400 py-0.5 px-2 rounded">
              {filteredExpenses.length} Records
            </span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          {filteredExpenses.length === 0 ? (
            <div className="py-16 text-center select-none">
              <p className="text-white/40 text-xs">No entries match your filtering parameters.</p>
              <button
                id="btn-clear-search"
                type="button"
                onClick={() => { setSearchTerm(''); setSelectedCategory('All'); setSelectedType('all'); }}
                className="mt-3 text-[10px] font-bold uppercase tracking-widest text-[#10b981] hover:underline"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <table id="transactions-table" className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-white/5 text-[9px] font-bold text-white/40 uppercase tracking-widest bg-white/[0.01]">
                  <th className="py-4.5 px-6">Description</th>
                  <th className="py-4.5 px-6">Category</th>
                  <th className="py-4.5 px-6">Date</th>
                  <th className="py-4.5 px-6 text-right">Amount</th>
                  <th className="py-4.5 px-6 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-white/70">
                {filteredExpenses.map((exp) => {
                  const isIncome = exp.type === 'income';
                  return (
                    <motion.tr
                      key={exp.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="font-semibold text-white">{exp.description || 'No Description'}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[9px] uppercase border ${
                          isIncome 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' 
                            : 'bg-white/5 border-white/10 text-white/60'
                        }`}>
                          {exp.category}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-mono text-white/40">
                        {new Date(exp.date + 'T00:00:00').toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className={`py-4 px-6 font-serif italic font-bold text-right text-sm ${
                        isIncome ? 'text-emerald-400' : 'text-white'
                      }`}>
                        <span className="flex items-center justify-end gap-1 select-none">
                          {isIncome ? '+' : '-'} {currentSymbol}{exp.amount.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            id={`btn-edit-tx-${exp.id}`}
                            type="button"
                            onClick={() => openEditModal(exp)}
                            className="p-1.5 hover:bg-white/5 hover:text-white rounded-lg text-white/30 transition-colors"
                            title="Edit"
                          >
                            <Edit3 size={12} />
                          </button>
                          <button
                            id={`btn-delete-tx-${exp.id}`}
                            type="button"
                            onClick={() => handleDelete(exp.id)}
                            className="p-1.5 hover:bg-rose-500/10 hover:text-rose-400 rounded-lg text-white/30 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Adding / Editing Modal Panel */}
      <AnimatePresence>
        {isModalOpen && (
          <div id="add-tx-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              id="add-tx-card"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[#0a0a0a] border border-white/15 rounded-2xl p-7 shadow-2xl relative select-none"
            >
              <button
                id="btn-close-modal"
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-white/40 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-xl transition-all"
              >
                <X size={15} />
              </button>

              <h2 className="text-sm font-bold text-white mb-6 tracking-widest uppercase flex items-center gap-2">
                <span>{isEditing ? 'Modify Transaction' : 'Record Transaction'}</span>
              </h2>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                {formError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-300 p-3 rounded-lg text-xs flex items-start gap-2">
                    <AlertCircle className="shrink-0 mt-0.5" size={15} />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Type Selection */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Transaction Standard</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      id="opt-type-expense"
                      type="button"
                      onClick={() => {
                        setFormType('expense');
                        setFormCategory(expenseCategories[0]);
                      }}
                      className={`py-2.5 rounded-lg text-[10px] uppercase tracking-wider font-bold border transition-all ${
                        formType === 'expense'
                          ? 'bg-[#1a1a1a] border-white/20 text-white font-bold'
                          : 'bg-white/5 border-white/5 text-white/40 hover:text-white'
                      }`}
                    >
                      Outflow Payment
                    </button>
                    <button
                      id="opt-type-income"
                      type="button"
                      onClick={() => {
                        setFormType('income');
                        setFormCategory(incomeCategories[0]);
                      }}
                      className={`py-2.5 rounded-lg text-[10px] uppercase tracking-wider font-bold border transition-all ${
                        formType === 'income'
                          ? 'bg-[#1a1a1a] border-white/20 text-emerald-400 font-bold'
                          : 'bg-white/5 border-white/5 text-white/40 hover:text-white'
                      }`}
                    >
                      Inflow Deposit
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Amount Field */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Amount ({currentSymbol})</label>
                    <input
                      id="input-tx-amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      value={formAmount}
                      onChange={(e) => setFormAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/15 focus:border-emerald-500/35 focus:bg-white/10 text-white rounded-xl py-2.5 px-4 text-xs font-mono transition-all focus:outline-none"
                    />
                  </div>

                  {/* Date Field */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Date</label>
                    <input
                      id="input-tx-date"
                      type="date"
                      required
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 hover:border-white/15 focus:border-emerald-500/35 focus:bg-white/10 text-white rounded-xl py-2.5 px-4 text-xs font-mono transition-all focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Category Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest font-sans">Category</label>
                    <select
                      id="opt-tx-category"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full bg-[#111111] border border-white/10 hover:border-white/15 focus:border-emerald-500/35 text-white rounded-xl py-2.5 px-4 text-xs focus:outline-none transition-all"
                    >
                      {categoriesToUse.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Description Label</label>
                    <input
                      id="input-tx-description"
                      type="text"
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="E.g. Rent installment"
                      className="w-full bg-white/5 border border-white/10 hover:border-white/15 focus:border-emerald-500/35 focus:bg-white/10 text-white rounded-xl py-2.5 px-4 text-xs transition-all focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  id="btn-tx-submit"
                  type="submit"
                  disabled={formLoading}
                  className="w-full mt-6 bg-white text-black hover:bg-emerald-400 active:scale-[0.98] font-bold text-[10px] uppercase tracking-widest rounded-full py-3.5 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  {formLoading ? (
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  ) : (
                    <>
                      <Plus size={12} className="stroke-[3]" />
                      <span>{isEditing ? 'Update Entry' : 'Verify & Add Standard Entry'}</span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

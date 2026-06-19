/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, DollarSign, Wallet, Star } from 'lucide-react';
import { User } from '../types';

interface BudgetSettingsProps {
  user: User;
  onUpdate: (updatedUser: User) => void;
  token: string;
  onClose: () => void;
}

const currencies = [
  { code: 'USD', symbol: '$', name: 'US Dollar (USD)' },
  { code: 'EUR', symbol: '€', name: 'Euro (EUR)' },
  { code: 'GBP', symbol: '£', name: 'British Pound (GBP)' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR)' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen (JPY)' },
];

export default function BudgetSettings({ user, onUpdate, token, onClose }: BudgetSettingsProps) {
  const [budget, setBudget] = useState(user.monthlyBudget);
  const [currency, setCurrency] = useState(user.currency);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          monthlyBudget: Number(budget),
          currency: currency,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update settings');
      }

      const updatedUser = await response.json();
      onUpdate(updatedUser);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="budget-settings-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div
        id="budget-settings-card"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-[#0a0a0a] border border-white/15 rounded-2xl p-7 shadow-2xl relative select-none"
      >
        <button
          id="btn-close-settings"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-white/40 hover:text-white text-xs bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl transition-all font-semibold"
        >
          Cancel
        </button>

        <div className="flex items-center gap-3.5 mb-6">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <Wallet className="text-emerald-400" size={18} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-widest uppercase">Limit settings</h2>
            <p className="text-white/40 text-[10px] mt-0.5">Adjust currency & monthly spending ceiling</p>
          </div>
        </div>

        <form onSubmit={handleUpdate} className="space-y-5">
          {/* Budget Field */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest pl-0.5">
              Monthly Limit
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-emerald-400 font-mono font-bold text-xs">
                {currencies.find(c => c.code === currency)?.symbol || '$'}
              </div>
              <input
                id="input-budget-limit"
                type="number"
                min="0"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                placeholder="2000"
                className="w-full bg-white/5 border border-white/10 hover:border-white/15 focus:border-emerald-500/40 focus:bg-white/10 text-white rounded-xl py-3 pl-10 pr-4 text-xs font-mono transition-all focus:outline-none"
              />
            </div>
          </div>

          {/* Currency Field */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest pl-0.5">
              Primary Currency
            </label>
            <div className="grid grid-cols-1 gap-1.5 max-h-40 overflow-y-auto pr-1 border border-white/5 p-2 rounded-xl bg-white/[0.02]">
              {currencies.map((curr) => {
                const isSelected = currency === curr.code;
                return (
                  <button
                    id={`currency-${curr.code}`}
                    key={curr.code}
                    type="button"
                    onClick={() => setCurrency(curr.code)}
                    className={`flex items-center justify-between p-2.5 rounded-lg text-left text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#1a1a1a] border border-white/10 text-emerald-400 font-bold'
                        : 'hover:bg-white/5 text-white/40 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-emerald-400 bg-emerald-400/10 h-6 w-6 flex items-center justify-center rounded text-[11px] font-bold">
                        {curr.symbol}
                      </span>
                      <span className="text-[11px] font-medium">{curr.name}</span>
                    </span>
                    {isSelected && <Check size={12} className="text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            id="btn-save-settings"
            type="submit"
            disabled={loading || success}
            className={`w-full mt-4 font-bold text-[10px] uppercase tracking-widest rounded-full py-3.5 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              success
                ? 'bg-emerald-500 text-black'
                : 'bg-white text-black hover:bg-emerald-400'
            }`}
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
            ) : success ? (
              <>
                <Check size={12} className="stroke-[3]" />
                <span>Ceiling applied</span>
              </>
            ) : (
              <>
                <Star size={12} className="stroke-[2.5]" />
                <span>Save credentials</span>
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

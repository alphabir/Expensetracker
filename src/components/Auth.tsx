/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { KeyRound, User as UserIcon, LogIn, UserPlus, AlertCircle, Sparkles } from 'lucide-react';
import { AuthResponse } from '../types';

interface AuthProps {
  onSuccess: (authData: AuthResponse) => void;
}

export default function Auth({ onSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError('Please fill in all credentials.');
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong during authentication');
      }

      onSuccess({
        token: data.token,
        user: data.user,
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-page" className="min-h-screen bg-[#050505] flex items-center justify-center p-4 relative overflow-hidden font-sans select-none bg-[radial-gradient(circle_at_top_right,_#1a1a1a,_#050505)]">
      {/* Elegant Radial Lighting */}
      <div className="absolute top-[10%] right-[10%] w-[50%] h-[50%] bg-[#10b981]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[10%] w-[50%] h-[50%] bg-[#8b5cf6]/5 rounded-full blur-[140px] pointer-events-none" />

      <motion.div
        id="auth-container"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-sm"
      >
        {/* Brand Header */}
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="inline-flex items-center gap-3 mb-4"
          >
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <div className="w-4 h-4 bg-white rounded-sm rotate-45"></div>
            </div>
            <span className="text-2xl font-serif italic font-bold tracking-tight text-white">Aurelius</span>
          </motion.div>
          <p className="text-white/40 text-[11px] uppercase tracking-[0.2em] font-semibold mt-1">Sophisticated Ledger Management</p>
        </div>

        {/* Auth Glassmorphic Card */}
        <div className="bg-[#0a0a0a] border border-white/15 rounded-2xl p-7 shadow-2xl relative">
          <div className="flex border-b border-white/5 mb-6 pb-2">
            <button
              id="tab-login"
              type="button"
              onClick={() => { setIsLogin(true); setError(null); }}
              className={`flex-1 pb-3 text-center font-bold text-xs uppercase tracking-widest transition-all duration-300 relative ${
                isLogin ? 'text-white' : 'text-white/40 hover:text-white/60'
              }`}
            >
              Sign In
              {isLogin && (
                <motion.div 
                  layoutId="active-tab" 
                  className="absolute bottom-[-1px] left-0 right-0 h-[1.5px] bg-emerald-400" 
                />
              )}
            </button>
            <button
              id="tab-register"
              type="button"
              onClick={() => { setIsLogin(false); setError(null); }}
              className={`flex-1 pb-3 text-center font-bold text-xs uppercase tracking-widest transition-all duration-300 relative ${
                !isLogin ? 'text-white' : 'text-white/40 hover:text-white/60'
              }`}
            >
              Register
              {!isLogin && (
                <motion.div 
                  layoutId="active-tab" 
                  className="absolute bottom-[-1px] left-0 right-0 h-[1.5px] bg-emerald-400" 
                />
              )}
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={isLogin ? 'login-form' : 'register-form'}
              initial={{ opacity: 0, x: isLogin ? -10 : 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isLogin ? 10 : -10 }}
              transition={{ duration: 0.15 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {error && (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs flex items-start gap-2"
                >
                  <AlertCircle className="shrink-0 mt-0.5" size={15} />
                  <span>{error}</span>
                </motion.div>
              )}

              {/* Username Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest pl-0.5">Username</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/30">
                    <UserIcon size={14} />
                  </div>
                  <input
                    id="input-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="E.g. alex_rivers"
                    className="w-full bg-white/5 border border-white/10 hover:border-white/15 focus:border-emerald-500/40 focus:bg-white/10 text-white rounded-xl py-2.5 pl-10 pr-4 text-xs placeholder-white/20 transition-all focus:outline-none focus:ring-0 focus:shadow-[0_0_15px_rgba(16,185,129,0.08)]"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest pl-0.5">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/30">
                    <KeyRound size={14} />
                  </div>
                  <input
                    id="input-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 hover:border-white/15 focus:border-emerald-500/40 focus:bg-white/10 text-white rounded-xl py-2.5 pl-10 pr-4 text-xs placeholder-white/20 transition-all focus:outline-none focus:ring-0 focus:shadow-[0_0_15px_rgba(16,185,129,0.08)]"
                  />
                </div>
              </div>

              {/* Actions Button */}
              <button
                id="btn-auth-submit"
                type="submit"
                disabled={loading}
                className="w-full mt-6 bg-white text-black hover:bg-emerald-400 active:scale-[0.98] font-bold text-[10px] uppercase tracking-widest rounded-full py-3.5 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                ) : isLogin ? (
                  <>
                    <LogIn size={14} />
                    <span>Access Dashboard</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={14} />
                    <span>Create Account</span>
                  </>
                )}
              </button>
            </motion.form>
          </AnimatePresence>

          {/* Seed note indicator */}
          <p className="text-center text-[10px] text-white/30 mt-6 leading-relaxed px-2">
            Each registration automatically provisions interactive assets & mock entries so you can immediately view cash-flow data.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

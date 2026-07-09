import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sun, Mail, Lock, User as UserIcon, Building, LogIn, ChevronRight, Check } from 'lucide-react';
import { showToast } from '../components/Toast';
import { User } from '../types';

interface AuthProps {
  setTab: (tab: string) => void;
  onLoginSuccess: (token: string, user: User) => void;
}

export default function Auth({ setTab, onLoginSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!email || !password) {
      showToast('Please enter both your email and password.', 'error');
      return;
    }

    if (!isLogin && !fullName) {
      showToast('Please provide your full name for registration.', 'error');
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin 
        ? { email, password } 
        : { email, password, fullName, organization, role };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      showToast(
        isLogin 
          ? `Welcome back, ${data.user.fullName}!` 
          : 'Registration successful! Welcome to SolarCycle AI.',
        'success'
      );

      // Trigger login callback
      onLoginSuccess(data.token, data.user);
      
      // Route to dashboard
      setTab('dashboard');

    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'An error occurred during authentication', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setIsLogin(true);
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: demoPassword })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      showToast(`Welcome back, ${data.user.fullName}!`, 'success');
      onLoginSuccess(data.token, data.user);
      setTab('dashboard');
    } catch (err: any) {
      console.error(err);
      showToast(err.message || 'An error occurred during authentication', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-950 text-white min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Background radial highlight */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.04)_0%,transparent_65%)] pointer-events-none" />

      <div className="max-w-md w-full relative z-10">
        
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-900/30 mx-auto mb-4">
            <Sun className="w-6.5 h-6.5 text-zinc-950 stroke-[2.5]" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-zinc-100">
            {isLogin ? 'Access SolarCycle AI' : 'Join the Circular Loop'}
          </h2>
          <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">
            {isLogin 
              ? 'Enter your credentials to assess PV assets, download PDFs, and browse recyclers.' 
              : 'Create your secure account to manage solar panel warranty and material lifecycles.'}
          </p>
        </div>

        {/* Card Form */}
        <motion.div
          layout
          className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-xl"
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            
            {/* FULL NAME (Signup only) */}
            {!isLogin && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-400">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                    <UserIcon className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Dr. Arthur Dent"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg pl-10 pr-3 py-2.5 text-sm font-medium focus:outline-none transition text-zinc-100"
                  />
                </div>
              </div>
            )}

            {/* EMAIL */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-400">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. user@solarcycle.ai"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg pl-10 pr-3 py-2.5 text-sm font-medium focus:outline-none transition text-zinc-100"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-zinc-400">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg pl-10 pr-3 py-2.5 text-sm font-medium focus:outline-none transition text-zinc-100"
                />
              </div>
            </div>

            {/* ORGANIZATION (Signup only) */}
            {!isLogin && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-400">Organization (Optional)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                    <Building className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="e.g. EcoPower Solutions"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg pl-10 pr-3 py-2.5 text-sm font-medium focus:outline-none transition text-zinc-100"
                  />
                </div>
              </div>
            )}

            {/* ROLE (Signup only - toggle for testing admins) */}
            {!isLogin && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-400">Account Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('user')}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border transition text-center cursor-pointer ${
                      role === 'user'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                        : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700 text-zinc-400'
                    }`}
                  >
                    Solar Asset Owner
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('admin')}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border transition text-center cursor-pointer ${
                      role === 'admin'
                        ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400'
                        : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700 text-zinc-400'
                    }`}
                  >
                    System Admin
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-emerald-500 to-emerald-400 disabled:from-zinc-700 disabled:to-zinc-800 disabled:cursor-not-allowed text-zinc-950 font-bold py-3 rounded-lg text-xs shadow-md mt-2 hover:brightness-105 cursor-pointer transition"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  {isLogin ? 'Access Dashboard' : 'Register Secure Account'}
                </>
              )}
            </button>

          </form>

          {/* Divider */}
          <div className="relative my-6 text-center">
            <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-zinc-800" />
            <span className="relative bg-zinc-900 px-3 text-[10px] font-mono uppercase text-zinc-500">
              Testing Sandboxed Accounts
            </span>
          </div>

          {/* Quick Demo Accounts */}
          <div className="flex flex-col gap-2.5 bg-zinc-950/60 p-3.5 border border-zinc-800/80 rounded-xl text-xs">
            <div className="flex justify-between items-center">
              <span className="font-mono text-[10px] text-zinc-400 uppercase font-semibold">Demo credentials (pre-seeded):</span>
              <span className="text-[9px] font-semibold text-emerald-400 animate-pulse">Click row to Quick-Login</span>
            </div>
            <div className="flex flex-col gap-2 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => handleQuickLogin('demo@solarcycle.ai', 'user123')}
                disabled={loading}
                className="w-full flex items-center justify-between p-2 rounded bg-zinc-900/60 border border-zinc-800 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group text-zinc-400 animate-none"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-zinc-500 group-hover:text-emerald-400 transition">👤</span>
                  <span>Customer:</span>
                  <b className="text-zinc-300 group-hover:text-zinc-100 transition">demo@solarcycle.ai</b>
                </div>
                <div className="flex items-center gap-1">
                  <span>Pass:</span>
                  <b className="text-zinc-300 group-hover:text-zinc-100 transition">user123</b>
                </div>
              </button>
              
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@solarcycle.ai', 'admin123')}
                disabled={loading}
                className="w-full flex items-center justify-between p-2 rounded bg-zinc-900/60 border border-zinc-800 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group text-zinc-400 animate-none"
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-zinc-500 group-hover:text-indigo-400 transition">👤</span>
                  <span>Admin:</span>
                  <b className="text-zinc-300 group-hover:text-zinc-100 transition">admin@solarcycle.ai</b>
                </div>
                <div className="flex items-center gap-1">
                  <span>Pass:</span>
                  <b className="text-zinc-300 group-hover:text-zinc-100 transition">admin123</b>
                </div>
              </button>
            </div>
          </div>

          {/* Toggle Tab */}
          <div className="text-center mt-6 text-xs font-semibold text-zinc-400">
            {isLogin ? "Don't have an account yet?" : 'Already registered?'}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-emerald-400 hover:text-emerald-300 underline ml-1.5 focus:outline-none cursor-pointer"
            >
              {isLogin ? 'Create one here' : 'Sign in here'}
            </button>
          </div>

        </motion.div>

      </div>
    </div>
  );
}

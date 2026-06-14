'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../lib/api';
import { ShieldAlert, Key, Mail, Sparkles, ArrowRight } from 'lucide-react';

export default function AdminLoginPage() {
  const { login, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Step 1: Login
      const data = await api.post('/auth/login', { email, password });
      
      // Step 2: Check role before letting them enter admin console
      if (data.user.role !== 'ADMIN') {
        // Clear token and logout
        api.clearToken();
        setError('Access Denied: This console is restricted to System Administrators.');
        setLoading(false);
        return;
      }

      // If admin, store token and let AuthContext redirect
      api.setToken(data.token);
      // Directly log them in context
      window.location.href = '/admin';
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify security keys.');
      setLoading(false);
    }
  };

  const handleQuickAdminLogin = async () => {
    setError('');
    setLoading(true);
    const mockEmail = 'admin@taskmaster.ai';
    const mockPassword = 'password123';

    try {
      try {
        const data = await api.post('/auth/login', { email: mockEmail, password: mockPassword });
        if (data.user.role !== 'ADMIN') {
          setError('Preset account is not an administrator.');
          setLoading(false);
          return;
        }
        api.setToken(data.token);
        window.location.href = '/admin';
      } catch (loginErr) {
        // Auto register admin if not seeded yet
        const API_BASE_URL = 'http://localhost:5001/api';
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'System Commander', email: mockEmail, password: mockPassword })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        api.setToken(data.token);
        window.location.href = '/admin';
      }
    } catch (err: any) {
      setError(err.message || 'Quick Admin authentication failed.');
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 relative bg-slate-950">
      {/* Background neon grid lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ef444405_1px,transparent_1px),linear-gradient(to_bottom,#ef444405_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none" />
      <div className="absolute top-10 left-[20%] w-60 h-60 rounded-full bg-red-500/5 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md glass-panel border-red-500/25 p-8 flex flex-col space-y-6 relative overflow-hidden rounded-xl">
        {/* Glow indicator top border */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-red-500 to-cyber-purple shadow-[0_0_10px_rgba(239,68,68,0.6)]" />

        <div className="text-center space-y-1.5">
          <span className="text-[10px] text-red-500 font-extrabold tracking-widest uppercase flex items-center justify-center space-x-1">
            <ShieldAlert size={10} />
            <span>SECURE CLEARANCE LEVEL 4</span>
          </span>
          <h2 className="text-xl font-bold uppercase tracking-wider text-slate-100">COMMANDER LINK</h2>
          <p className="text-xs text-gray-500">Authorize database control telemetry and Cadet profiles.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400 flex items-center space-x-2">
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-gray-600" size={16} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="commander@taskmaster.ai"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-white/5 rounded-lg text-sm text-slate-100 placeholder-gray-600 focus:outline-none focus:border-red-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Security Key (Password)</label>
            <div className="relative">
              <Key className="absolute left-3 top-3 text-gray-600" size={16} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-white/5 rounded-lg text-sm text-slate-100 placeholder-gray-600 focus:outline-none focus:border-red-500 transition-all"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-red-600 to-cyber-purple text-black font-extrabold uppercase tracking-widest rounded-lg flex items-center justify-center space-x-2 text-xs transition-all hover:opacity-95 active:scale-98 shadow-[0_0_15px_rgba(239,68,68,0.3)] cursor-pointer"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Establish Uplink</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Quick Admin Auth Button */}
        <div className="border-t border-white/5 pt-4 space-y-3">
          <button 
            onClick={handleQuickAdminLogin}
            disabled={loading}
            className="w-full py-2.5 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 rounded-lg text-xs font-bold text-red-500 uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center space-x-1"
          >
            <Sparkles size={12} />
            <span>Link Command Center Preset</span>
          </button>
        </div>

        <div className="text-center text-xs text-gray-500">
          Standard user? <Link href="/login" className="text-cyber-blue hover:underline font-bold">Log in here</Link>
        </div>
      </div>
    </div>
  );
}

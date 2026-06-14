'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, UserPlus, Mail, Lock, User, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Try a different email.');
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 relative">
      {/* Background overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(189,0,255,0.05)_0%,transparent_60%)] pointer-events-none" />

      <div className="w-full max-w-md glass-card-purple p-8 flex flex-col space-y-6 relative overflow-hidden">
        {/* Glow indicator top border */}
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-cyber-purple to-cyber-blue shadow-[0_0_10px_rgba(189,0,255,0.6)]" />

        <div className="text-center space-y-1.5">
          <span className="text-[10px] text-cyber-purple font-bold tracking-widest uppercase">CADET ENLISTMENT</span>
          <h2 className="text-2xl font-bold uppercase tracking-wider text-slate-100">CREATE PROFILE</h2>
          <p className="text-xs text-gray-400">Join the academy, build your character, and claim your rewards.</p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400 flex items-center space-x-2">
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Callsign (Full Name)</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-gray-500" size={16} />
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ranger Alex"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-slate-100 placeholder-gray-500 focus:outline-none focus:border-cyber-purple transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-gray-500" size={16} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@domain.com"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-slate-100 placeholder-gray-500 focus:outline-none focus:border-cyber-purple transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Tactical Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-500" size={16} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-sm text-slate-100 placeholder-gray-500 focus:outline-none focus:border-cyber-purple transition-all"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-cyber-purple to-cyber-blue text-black font-bold uppercase tracking-wider rounded-lg flex items-center justify-center space-x-2 text-sm transition-all hover:opacity-95 active:scale-98 shadow-[0_0_15px_rgba(189,0,255,0.4)] cursor-pointer"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Enlist Profile</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-gray-400">
          Already registered? <Link href="/login" className="text-cyber-blue hover:underline font-bold">Resume Session</Link>
        </div>
      </div>
    </div>
  );
}

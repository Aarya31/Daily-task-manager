'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { 
  User as UserIcon, 
  Mail, 
  Flame, 
  Coins, 
  Trophy, 
  Calendar,
  Save,
  CheckCircle2,
  Lock,
  Volume2,
  VolumeX,
  AlertTriangle
} from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshProfile, updateUserStats } = useAuth();
  const [name, setName] = useState('');
  const [avatarSeed, setAvatarSeed] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // Audio mock setting
  const [audioEnabled, setAudioEnabled] = useState(true);

  // Statistics summaries
  const [stats, setStats] = useState({
    completedTasks: 0,
    totalPoints: 0,
    badgesEarned: 0,
    avgDelay: 0
  });

  useEffect(() => {
    if (user) {
      setName(user.name);
      // Extract seed from Dicebear URL if possible
      const match = user.profileImage.match(/seed=([^&]+)/);
      setAvatarSeed(match ? decodeURIComponent(match[1]) : user.name);

      const fetchStats = async () => {
        try {
          const tasksData = await api.get('/tasks');
          const completed = tasksData.tasks.filter((t: any) => t.status === 'Completed');
          const badgesRes = await api.get('/achievements');
          
          let totalPoints = completed.reduce((sum: number, t: any) => sum + t.pointsEarned, 0);
          let totalDelay = completed.reduce((sum: number, t: any) => sum + (t.delayDuration || 0), 0);
          
          setStats({
            completedTasks: completed.length,
            totalPoints,
            badgesEarned: badgesRes.achievements.length,
            avgDelay: completed.length > 0 ? Math.round(totalDelay / completed.length) : 0
          });
        } catch (err) {
          console.error(err);
        }
      };

      fetchStats();
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    setLoading(true);

    try {
      const profileImage = `https://api.dicebear.com/7.x/pixel-art/svg?seed=${encodeURIComponent(avatarSeed)}`;
      
      const res = await api.post('/auth/profile/update', {
        name,
        profileImage
      });

      updateUserStats({
        name: res.user.name,
        profileImage: res.user.profileImage
      });

      setSuccess('Tactical card updated successfully!');
      await refreshProfile();
    } catch (err: any) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const generateRandomSeed = () => {
    const seeds = ['Warrior', 'Alpha', 'Ranger', 'Ninja', 'Rogue', 'Ghost', 'Sentinel', 'Viper', 'Phoenix', 'Sage'];
    const random = seeds[Math.floor(Math.random() * seeds.length)] + Math.floor(Math.random() * 100);
    setAvatarSeed(random);
  };

  if (!user) return null;

  return (
    <div className="flex-1 py-8 px-4 md:px-12 max-w-6xl w-full mx-auto space-y-8">
      
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold uppercase tracking-wider text-slate-100 flex items-center space-x-2">
          <UserIcon className="text-cyber-blue" />
          <span>Cadet Operations Profile</span>
        </h1>
        <p className="text-xs text-gray-400">Configure your player credentials, visual avatar seeds, and analyze combat stats.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: EDIT PROFILE */}
        <div className="lg:col-span-7 glass-card p-6 space-y-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-cyber-blue" />
          
          <h3 className="text-xs text-gray-400 uppercase tracking-widest font-bold">Edit Character Card</h3>
          
          {success && (
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-xs text-cyber-green flex items-center space-x-2">
              <CheckCircle2 size={16} />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400 flex items-center space-x-2">
              <AlertTriangle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Avatar seed preview */}
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 bg-slate-950/40 p-4 rounded-xl border border-white/5">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-cyber-blue/30 blur-md" />
              <img 
                src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${encodeURIComponent(avatarSeed)}`}
                alt="Avatar Preview" 
                className="relative w-20 h-20 rounded-full border-2 border-cyber-blue bg-slate-900"
              />
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <h4 className="text-xs font-bold text-slate-300 uppercase">Dicebear Pixel Avatar Generator</h4>
              <p className="text-[10px] text-gray-500 leading-normal">Enter any custom word/seed below to generate your unique pixel callsign avatar.</p>
              <button 
                type="button"
                onClick={generateRandomSeed}
                className="px-3 py-1.5 bg-slate-900 border border-white/10 hover:border-cyber-blue rounded text-[10px] font-bold text-cyber-blue uppercase tracking-wide cursor-pointer"
              >
                Randomize Seed
              </button>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Player Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyber-blue"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Avatar Seed</label>
                <input 
                  type="text" 
                  value={avatarSeed}
                  onChange={(e) => setAvatarSeed(e.target.value)}
                  required
                  placeholder="e.g. WarriorAlpha"
                  className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-white/10 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-cyber-blue"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Tactical Email (Cannot Change)</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 text-gray-600" size={14} />
                <input 
                  type="email" 
                  value={user.email}
                  disabled
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-950/20 border border-white/5 rounded-lg text-xs text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-cyber-blue text-black font-extrabold uppercase tracking-wider text-xs rounded hover:opacity-95 transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.2)]"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Save size={14} />
                  <span>Update Character Card</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: STATISTICS & COMBAT PANEL */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          
          {/* COMBAT STATS CARD */}
          <div className="glass-card-purple border-[rgba(189,0,255,0.2)] p-6 space-y-4">
            <h3 className="text-xs text-gray-400 uppercase tracking-widest font-bold flex items-center space-x-1">
              <Trophy size={14} className="text-cyber-purple" />
              <span>Tactical Diagnostics Stats</span>
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950/40 p-4 rounded-lg border border-white/5 space-y-1">
                <span className="text-[10px] text-gray-500 uppercase">Missions Cleared</span>
                <h4 className="text-lg font-bold text-cyber-green font-mono">{stats.completedTasks}</h4>
              </div>
              <div className="bg-slate-950/40 p-4 rounded-lg border border-white/5 space-y-1">
                <span className="text-[10px] text-gray-500 uppercase">Total Points Earned</span>
                <h4 className="text-lg font-bold text-slate-100 font-mono">{stats.totalPoints}</h4>
              </div>
              <div className="bg-slate-950/40 p-4 rounded-lg border border-white/5 space-y-1">
                <span className="text-[10px] text-gray-500 uppercase">Badges Earned</span>
                <h4 className="text-lg font-bold text-cyber-purple font-mono">{stats.badgesEarned} / 7</h4>
              </div>
              <div className="bg-slate-950/40 p-4 rounded-lg border border-white/5 space-y-1">
                <span className="text-[10px] text-gray-500 uppercase">Average Task Delay</span>
                <h4 className="text-lg font-bold text-orange-400 font-mono">{stats.avgDelay} min</h4>
              </div>
            </div>
          </div>

          {/* MOCK GAME SETTINGS CARD */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-xs text-gray-400 uppercase tracking-widest font-bold flex items-center space-x-1.5">
              <span>⚙️</span>
              <span>Tactical System Preferences</span>
            </h3>

            <div className="space-y-4 divide-y divide-white/5 text-xs text-slate-300">
              
              {/* Sound toggle */}
              <div className="flex items-center justify-between pb-3">
                <div className="space-y-0.5">
                  <span className="font-semibold">Mission Sound Effects</span>
                  <p className="text-[10px] text-gray-500">Play victory chest alerts and level-up alarms.</p>
                </div>
                <button 
                  onClick={() => setAudioEnabled(!audioEnabled)}
                  className={`p-2 rounded border transition-all cursor-pointer ${
                    audioEnabled ? 'bg-cyber-blue/15 border-cyber-blue text-cyber-blue' : 'bg-slate-900 border-white/10 text-gray-500'
                  }`}
                >
                  {audioEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
              </div>

              {/* Password reset mock */}
              <div className="flex items-center justify-between pt-3 pb-3">
                <div className="space-y-0.5">
                  <span className="font-semibold">Reset Security Key</span>
                  <p className="text-[10px] text-gray-500">Update password used to link sessions.</p>
                </div>
                <button 
                  onClick={() => alert('Security reset request sent! (Simulated)')}
                  className="px-3 py-1.5 bg-slate-950 border border-white/10 hover:border-cyber-purple rounded text-[10px] font-bold text-gray-400 hover:text-white transition-all cursor-pointer"
                >
                  Change Key
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

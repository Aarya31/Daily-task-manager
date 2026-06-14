'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { 
  Plus, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Play, 
  Trophy, 
  Flame, 
  Coins, 
  Sparkles,
  ChevronRight,
  TrendingUp,
  Brain,
  Gift
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Task {
  id: string;
  title: string;
  description?: string;
  category: string;
  priority: string;
  startTime: string;
  endTime: string;
  status: string;
  pointsEarned: number;
  xpEarned: number;
}

export default function DashboardPage() {
  const { user, refreshProfile, updateUserStats } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<string[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [chestOpening, setChestOpening] = useState(false);
  const [chestResult, setChestResult] = useState<any>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Work');
  const [priority, setPriority] = useState('Medium');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const fetchDashboardData = async () => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const taskData = await api.get(`/tasks?date=${todayStr}`);
      setTasks(taskData.tasks);

      const insightData = await api.get('/ai/insights');
      setInsights(insightData.insights);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#00f0ff', '#bd00ff', '#00ff66', '#ffd700']
    });
  };

  const handleStartTask = async (id: string) => {
    try {
      await api.post(`/tasks/${id}/start`);
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'In Progress' } : t));
    } catch (err) {
      alert('Error starting task');
    }
  };

  const handleCompleteTask = async (id: string) => {
    try {
      const res = await api.post(`/tasks/${id}/complete`, { completionTime: new Date().toISOString() });
      
      triggerConfetti();
      
      // Update task in state
      setTasks(prev => prev.map(t => t.id === id ? { 
        ...t, 
        status: 'Completed', 
        pointsEarned: res.pointsEarned, 
        xpEarned: res.xpGained 
      } : t));

      // Refresh auth stats
      updateUserStats({
        xp: res.newXp || (user ? user.xp + res.xpGained : 0),
        level: res.newLevel || user?.level,
        productivityLevel: res.newRank || user?.productivityLevel,
        coins: res.coinsGained ? (user ? user.coins + res.coinsGained : 0) : user?.coins,
        currentStreak: res.currentStreak || user?.currentStreak
      });

      // Show level up popups if any
      if (res.leveledUp) {
        alert(`✨ LEVEL UP! You reached Level ${res.newLevel}!`);
      }

      await refreshProfile();
    } catch (err: any) {
      alert(err.message || 'Error completing task');
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const start = new Date(startTime).toISOString();
      const end = new Date(endTime).toISOString();
      
      const res = await api.post('/tasks', {
        title,
        description,
        category,
        priority,
        startTime: start,
        endTime: end
      });

      setTasks(prev => [...prev, res.task]);
      setShowAddModal(false);
      
      // Reset form
      setTitle('');
      setDescription('');
      setCategory('Work');
      setPriority('Medium');
      setStartTime('');
      setEndTime('');
    } catch (err: any) {
      alert(err.message || 'Error creating task');
    }
  };

  const handleOpenChest = async () => {
    if (!user || user.coins < 50) {
      alert('Not enough coins! Earn at least 50 coins to open a chest.');
      return;
    }

    setChestOpening(true);
    setChestResult(null);

    try {
      const res = await api.post('/chest/open');
      
      // Animate opening
      setTimeout(() => {
        setChestResult(res);
        triggerConfetti();
        updateUserStats({
          coins: res.remainingCoins,
          xp: res.newXp,
          level: res.newLevel,
          productivityLevel: res.newRank
        });
        setChestOpening(false);
      }, 1500);

    } catch (err: any) {
      alert(err.message || 'Error opening chest');
      setChestOpening(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <span className="w-8 h-8 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Dashboard Stats Calculations
  const totalTodayTasks = tasks.length;
  const completedTodayTasks = tasks.filter(t => t.status === 'Completed').length;
  const completionRate = totalTodayTasks > 0 ? Math.round((completedTodayTasks / totalTodayTasks) * 100) : 0;
  const pendingTasks = tasks.filter(t => t.status !== 'Completed').length;
  
  // XP calculations for leveling bar
  const xpThresholds = [0, 500, 1500, 3000, 5000, 7500, 10500, 14000, 18000, 22500];
  const nextLvlXp = xpThresholds[user.level] !== undefined ? xpThresholds[user.level] : xpThresholds[xpThresholds.length - 1] + (user.level - 9) * 5000;
  const prevLvlXp = xpThresholds[user.level - 1] !== undefined ? xpThresholds[user.level - 1] : xpThresholds[xpThresholds.length - 1] + (user.level - 10) * 5000;
  const currentLvlProgress = user.xp - prevLvlXp;
  const maxLvlRange = nextLvlXp - prevLvlXp;
  const xpProgressPct = Math.min(100, Math.max(0, (currentLvlProgress / maxLvlRange) * 100));

  return (
    <div className="flex-1 py-8 px-4 md:px-12 max-w-7xl w-full mx-auto space-y-8">
      
      {/* Welcome banner grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* Profile Card */}
        <div className="md:col-span-8 glass-card border-[rgba(0,240,255,0.2)] p-6 flex flex-col md:flex-row items-center justify-between space-y-6 md:space-y-0 relative overflow-hidden">
          {/* Neon background shine */}
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-cyber-blue/5 blur-3xl pointer-events-none" />
          
          <div className="flex items-center space-x-5 w-full md:w-auto">
            <div className="relative group">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyber-blue to-cyber-purple blur-md opacity-70 group-hover:opacity-100 transition-opacity" />
              <img 
                src={user.profileImage} 
                alt="Avatar" 
                className="relative w-16 h-16 rounded-full border-2 border-cyber-blue bg-slate-900" 
              />
            </div>
            <div className="space-y-1">
              <h1 className="text-xl font-bold uppercase tracking-wider text-slate-100">Welcome Back, {user.name}</h1>
              <div className="flex items-center space-x-2 text-xs">
                <span className="bg-cyber-blue text-black font-extrabold px-1.5 py-0.5 rounded uppercase text-[10px]">Level {user.level}</span>
                <span className="text-gray-400 font-bold uppercase tracking-widest">{user.productivityLevel}</span>
              </div>
            </div>
          </div>

          {/* XP Bar */}
          <div className="w-full md:w-72 flex flex-col space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400 uppercase tracking-wider text-[10px]">XP progression</span>
              <span className="text-cyber-blue font-bold">{user.xp} / {nextLvlXp} XP</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-950 overflow-hidden border border-white/5 relative">
              <div 
                className="h-full bg-gradient-to-r from-cyber-blue to-cyber-purple" 
                style={{ width: `${xpProgressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stats Summary Panel */}
        <div className="md:col-span-4 glass-card-purple border-[rgba(189,0,255,0.2)] p-6 flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">TACTICAL METRICS</span>
            <span className="text-[10px] text-cyber-purple font-bold">TODAY</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950/40 p-3 rounded-lg border border-white/5 flex flex-col">
              <span className="text-xs text-gray-500 uppercase">Missions Done</span>
              <span className="text-xl font-bold text-cyber-green">{completedTodayTasks} / {totalTodayTasks}</span>
            </div>
            <div className="bg-slate-950/40 p-3 rounded-lg border border-white/5 flex flex-col">
              <span className="text-xs text-gray-500 uppercase">XP Multiplier</span>
              <span className="text-xl font-bold text-orange-400 flex items-center">
                <Flame size={18} className="fill-orange-400 mr-0.5" />
                <span>{user.currentStreak}x</span>
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Primary Panels: Daily Missions (Left), Progress circular dials (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Daily Mission Board */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <h2 className="text-lg font-bold uppercase tracking-wider text-slate-100 flex items-center space-x-2">
              <CheckCircle2 className="text-cyber-blue" size={20} />
              <span>Today's Daily Missions</span>
            </h2>
            
            <div className="flex space-x-2">
              <button 
                onClick={() => setShowAddModal(true)}
                className="px-3 py-1.5 bg-cyber-blue text-black font-bold uppercase tracking-wider rounded text-xs hover:bg-cyber-blue/80 transition-all cursor-pointer flex items-center space-x-1"
              >
                <Plus size={14} className="stroke-[3]" />
                <span>Add Mission</span>
              </button>
            </div>
          </div>

          {totalTodayTasks === 0 ? (
            <div className="glass-card p-12 text-center flex flex-col items-center justify-center space-y-4">
              <Calendar className="text-gray-600" size={40} />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-300 uppercase">No active missions scheduled</h3>
                <p className="text-xs text-gray-500">Deploy a new mission block to begin earning points today.</p>
              </div>
              <button 
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 border border-cyber-blue text-cyber-blue hover:bg-cyber-blue/10 text-xs font-bold uppercase tracking-widest rounded transition-all cursor-pointer"
              >
                Create Task
              </button>
            </div>
          ) : (
            <div className="flex flex-col space-y-3">
              {tasks.map((task) => (
                <div 
                  key={task.id}
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 transition-all ${
                    task.status === 'Completed' 
                      ? 'bg-slate-950/40 border-cyber-green/20 opacity-70' 
                      : 'bg-slate-900/40 border-white/5 hover:border-cyber-blue/30 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-sm uppercase ${
                        task.priority === 'Critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                        task.priority === 'High' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                        task.priority === 'Medium' ? 'bg-blue-500/20 text-cyber-blue border border-cyber-blue/30' :
                        'bg-gray-500/20 text-gray-400 border border-white/10'
                      }`}>
                        {task.priority}
                      </span>
                      <span className="text-xs text-gray-500 uppercase font-semibold">{task.category}</span>
                    </div>
                    <h3 className={`text-sm font-bold ${task.status === 'Completed' ? 'line-through text-gray-500' : 'text-slate-100'}`}>
                      {task.title}
                    </h3>
                    <div className="flex items-center space-x-4 text-xs text-gray-400">
                      <span className="flex items-center space-x-1">
                        <Clock size={12} />
                        <span>
                          {new Date(task.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(task.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </span>
                      {task.status === 'Completed' ? (
                        <span className="text-cyber-green font-bold">Reward Claimed: +{task.xpEarned} XP</span>
                      ) : (
                        <span className="text-cyber-blue">Estimated Reward: +100 XP</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 sm:self-center">
                    {task.status === 'Pending' && (
                      <button 
                        onClick={() => handleStartTask(task.id)}
                        className="px-3.5 py-2 bg-slate-950 border border-white/10 hover:border-cyber-blue text-xs font-bold uppercase tracking-wide rounded text-slate-300 hover:text-white transition-all cursor-pointer flex items-center space-x-1"
                      >
                        <Play size={10} className="fill-slate-300 group-hover:fill-white" />
                        <span>Start</span>
                      </button>
                    )}

                    {task.status === 'In Progress' && (
                      <button 
                        onClick={() => handleCompleteTask(task.id)}
                        className="px-3.5 py-2 bg-cyber-purple text-black font-extrabold uppercase tracking-wide rounded hover:bg-cyber-blue transition-all cursor-pointer flex items-center space-x-1"
                      >
                        <CheckCircle2 size={12} className="stroke-[2.5]" />
                        <span>Complete</span>
                      </button>
                    )}

                    {task.status === 'Completed' && (
                      <span className="px-3.5 py-2 bg-cyber-green/10 text-cyber-green border border-cyber-green/20 rounded text-xs font-bold uppercase tracking-wide">
                        Claimed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Circular Progress & Rewards Loot Chest */}
        <div className="lg:col-span-4 flex flex-col space-y-6">
          
          {/* circular completion dial */}
          <div className="glass-card p-6 flex flex-col items-center justify-center space-y-4">
            <h3 className="text-xs text-gray-400 uppercase tracking-widest font-bold self-start">Daily Progress Dial</h3>
            
            <div className="relative w-36 h-36 flex items-center justify-center">
              {/* Outer SVG circle */}
              <svg className="w-full h-full transform -rotate-90">
                <circle 
                  cx="72" 
                  cy="72" 
                  r="62" 
                  stroke="rgba(255,255,255,0.05)" 
                  strokeWidth="8" 
                  fill="transparent" 
                />
                <circle 
                  cx="72" 
                  cy="72" 
                  r="62" 
                  stroke="url(#cyberGradient)" 
                  strokeWidth="8" 
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 62}
                  strokeDashoffset={2 * Math.PI * 62 * (1 - completionRate / 100)}
                  className="transition-all duration-500 ease-out"
                />
                <defs>
                  <linearGradient id="cyberGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#bd00ff" />
                    <stop offset="100%" stopColor="#00f0ff" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-slate-100">{completionRate}%</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">COMPLETED</span>
              </div>
            </div>

            <div className="text-xs text-gray-400 text-center">
              {completedTodayTasks} out of {totalTodayTasks} daily missions cleared. Keep grinding!
            </div>
          </div>

          {/* Gamified Rewards Loot Chest Shop Card */}
          <div className="glass-card-purple p-6 flex flex-col space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyber-purple/10 rounded-full blur-2xl pointer-events-none" />
            
            <h3 className="text-xs text-gray-400 uppercase tracking-widest font-bold flex items-center space-x-1">
              <Gift size={14} className="text-cyber-purple" />
              <span>LOOT CHEST VAULT</span>
            </h3>

            <div className="flex items-center space-x-4 bg-slate-950/50 p-4 rounded-lg border border-white/5">
              <div className="text-3xl text-center">🎁</div>
              <div className="flex-1 space-y-1">
                <h4 className="text-xs font-bold uppercase text-slate-200">Daily Vault Chest</h4>
                <p className="text-[10px] text-gray-400">Unlock random XP booster packages.</p>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Cost to Unlock:</span>
              <span className="text-yellow-400 font-bold flex items-center">
                <Coins size={12} className="mr-0.5 fill-yellow-400" />
                <span>50 Coins</span>
              </span>
            </div>

            <button 
              onClick={handleOpenChest}
              disabled={chestOpening || user.coins < 50}
              className={`w-full py-2.5 bg-gradient-to-r from-cyber-purple to-cyber-blue text-black font-extrabold uppercase tracking-wider text-xs rounded transition-all cursor-pointer shadow-[0_0_10px_rgba(189,0,255,0.2)] ${
                user.coins < 50 ? 'opacity-40 cursor-not-allowed' : 'hover:scale-[1.01]'
              }`}
            >
              {chestOpening ? 'De-crypting Vault...' : 'Claim Loot Chest'}
            </button>

            {chestResult && (
              <div className="bg-slate-950/60 p-3.5 rounded border border-cyber-green/30 text-center animate-bounce text-xs space-y-1">
                <div className="font-bold text-cyber-green text-[11px] uppercase tracking-wide">🏆 VAULT REVEAL!</div>
                <div className="text-slate-100 font-semibold">
                  Gained <span className="text-cyber-blue font-bold">+{chestResult.xpReward} XP</span> and <span className="text-yellow-400 font-bold">+{chestResult.coinReward} Coins</span>!
                </div>
              </div>
            )}
          </div>

          {/* AI Productivity Advice Card */}
          <div className="glass-card p-6 flex flex-col space-y-3.5">
            <h3 className="text-xs text-gray-400 uppercase tracking-widest font-bold flex items-center space-x-1.5">
              <Brain size={14} className="text-cyber-blue" />
              <span>AI Tactical Advisor</span>
            </h3>
            
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {insights.length === 0 ? (
                <p className="text-xs text-gray-500">Deploy missions to enable AI tactical insight recommendations.</p>
              ) : (
                insights.map((ins, idx) => (
                  <p key={idx} className="text-xs text-slate-300 border-l border-cyber-blue/30 pl-2 leading-relaxed">
                    {ins}
                  </p>
                ))
              )}
            </div>
            
            <Link 
              href="/analytics" 
              className="text-xs text-cyber-blue font-bold uppercase tracking-wider flex items-center hover:underline self-end"
            >
              <span>See Full Report</span>
              <ChevronRight size={14} />
            </Link>
          </div>

        </div>

      </div>

      {/* CREATE TASK MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md glass-card-purple p-6 flex flex-col space-y-5 relative">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">DEPLOY TACTICAL MISSION</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Mission Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Review code architecture"
                  required
                  className="w-full px-3 py-2 bg-slate-950/80 border border-white/10 rounded text-xs text-slate-100 placeholder-gray-600 focus:outline-none focus:border-cyber-purple"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Tactical Details (Description)</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Check database models and express config..."
                  className="w-full px-3 py-2 bg-slate-950/80 border border-white/10 rounded text-xs text-slate-100 placeholder-gray-600 focus:outline-none focus:border-cyber-purple h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Category</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950/80 border border-white/10 rounded text-xs text-slate-300 focus:outline-none focus:border-cyber-purple"
                  >
                    <option value="Work">Work</option>
                    <option value="Learning">Learning</option>
                    <option value="Health">Health</option>
                    <option value="Personal">Personal</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Danger Priority</label>
                  <select 
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950/80 border border-white/10 rounded text-xs text-slate-300 focus:outline-none focus:border-cyber-purple"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Start Time</label>
                  <input 
                    type="datetime-local" 
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-950/80 border border-white/10 rounded text-xs text-slate-300 focus:outline-none focus:border-cyber-purple"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">Deadline Time</label>
                  <input 
                    type="datetime-local" 
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-950/80 border border-white/10 rounded text-xs text-slate-300 focus:outline-none focus:border-cyber-purple"
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 bg-slate-950 border border-white/10 hover:border-red-500/30 rounded text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white transition-all cursor-pointer text-center"
                >
                  Abate
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-2 bg-gradient-to-r from-cyber-purple to-cyber-blue text-black font-extrabold uppercase tracking-wider text-xs rounded transition-all cursor-pointer text-center hover:opacity-95"
                >
                  Deploy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

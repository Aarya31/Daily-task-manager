'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { 
  Play, 
  CheckCircle, 
  Trash2, 
  Copy, 
  Mic, 
  Maximize2, 
  Minimize2, 
  Clock, 
  AlertOctagon, 
  Brain, 
  Timer, 
  Plus, 
  ArrowRight,
  Sparkles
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
}

export default function TasksPage() {
  const { user, refreshProfile, updateUserStats } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Voice command variables
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  // Active Timer Panel State
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0); // in seconds
  const [overtime, setOvertime] = useState<number>(0); // in seconds
  const [pointsEstimate, setPointsEstimate] = useState<number>(100);

  // Focus and Pomodoro Modes
  const [focusMode, setFocusMode] = useState(false);
  const [pomoMode, setPomoMode] = useState(false);
  const [pomoMinutes, setPomoMinutes] = useState(25);
  const [pomoSeconds, setPomoSeconds] = useState(0);
  const [pomoRunning, setPomoRunning] = useState(false);

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Work');
  const [priority, setPriority] = useState('Medium');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const fetchTasks = async () => {
    try {
      const data = await api.get('/tasks');
      setTasks(data.tasks);
      
      // Auto-set first In Progress task as active timer task
      const active = data.tasks.find((t: Task) => t.status === 'In Progress');
      if (active) setActiveTask(active);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user]);

  // Timer Tick Engine
  useEffect(() => {
    if (!activeTask) return;

    const calculateTimer = () => {
      const now = new Date();
      const end = new Date(activeTask.endTime);
      const diffMs = end.getTime() - now.getTime();

      if (diffMs > 0) {
        setTimeLeft(Math.floor(diffMs / 1000));
        setOvertime(0);
        setPointsEstimate(100);
      } else {
        setTimeLeft(0);
        const lateSecs = Math.abs(Math.floor(diffMs / 1000));
        setOvertime(lateSecs);

        // Point deduction formula: 100 - minutes late * 2
        const lateMinutes = Math.floor(lateSecs / 60);
        const deduction = lateMinutes * 2;
        setPointsEstimate(Math.max(0, 100 - deduction));
      }
    };

    calculateTimer();
    const interval = setInterval(calculateTimer, 1000);

    return () => clearInterval(interval);
  }, [activeTask]);

  // Pomodoro Timer Engine
  useEffect(() => {
    if (!pomoRunning) return;

    const interval = setInterval(() => {
      if (pomoSeconds > 0) {
        setPomoSeconds(pomoSeconds - 1);
      } else if (pomoMinutes > 0) {
        setPomoMinutes(pomoMinutes - 1);
        setPomoSeconds(59);
      } else {
        // Pomodoro complete!
        confetti({ particleCount: 50, colors: ['#bd00ff', '#00f0ff'] });
        alert('🔔 Pomodoro Focus block finished! Take a 5 minute break.');
        setPomoRunning(false);
        setPomoMinutes(25);
        setPomoSeconds(0);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [pomoRunning, pomoMinutes, pomoSeconds]);

  // DRAG & DROP APIs (HTML5 Standard)
  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('taskId', id);
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: string) => {
    const id = e.dataTransfer.getData('taskId');
    if (!id) return;

    try {
      const task = tasks.find(t => t.id === id);
      if (!task) return;

      if (targetStatus === 'Completed') {
        await handleCompleteTask(id);
      } else if (targetStatus === 'In Progress') {
        await handleStartTask(id);
      } else {
        await api.put(`/tasks/${id}`, { status: targetStatus });
        setTasks(prev => prev.map(t => t.id === id ? { ...t, status: targetStatus } : t));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartTask = async (id: string) => {
    try {
      const res = await api.post(`/tasks/${id}/start`);
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'In Progress' } : t));
      setActiveTask(res.task);
    } catch (err) {
      alert('Error starting task');
    }
  };

  const handleCompleteTask = async (id: string) => {
    try {
      const res = await api.post(`/tasks/${id}/complete`, { completionTime: new Date().toISOString() });
      
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });

      setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'Completed' } : t));
      
      if (activeTask?.id === id) {
        setActiveTask(null);
      }

      updateUserStats({
        xp: res.newXp || (user ? user.xp + res.xpGained : 0),
        level: res.newLevel || user?.level,
        productivityLevel: res.newRank || user?.productivityLevel,
        coins: res.coinsGained ? (user ? user.coins + res.coinsGained : 0) : user?.coins,
        currentStreak: res.currentStreak || user?.currentStreak
      });

      await refreshProfile();
    } catch (err: any) {
      alert(err.message || 'Error completing task');
    }
  };

  const handleDuplicateTask = async (id: string) => {
    try {
      const res = await api.post(`/tasks/${id}/duplicate`);
      setTasks(prev => [...prev, res.task]);
    } catch (err) {
      alert('Error duplicating task');
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this mission?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(prev => prev.filter(t => t.id !== id));
      if (activeTask?.id === id) setActiveTask(null);
    } catch (err) {
      alert('Error deleting task');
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

  // Voice recognition triggers
  const handleVoiceInput = () => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice Speech Recognition is not supported by your browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setIsListening(true);
    recognition.start();

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setVoiceTranscript(transcript);
      setIsListening(false);

      // Hit our Express NLP voice-parse endpoint!
      try {
        const res = await api.post('/ai/voice-parse', { transcript });
        if (res.success && res.task) {
          setTitle(res.task.title);
          setCategory(res.task.category);
          setPriority(res.task.priority);
          
          // Format date for datetime-local input (YYYY-MM-DDTHH:MM)
          const formatLocalDate = (dateStr: string) => {
            const date = new Date(dateStr);
            const offset = date.getTimezoneOffset();
            const local = new Date(date.getTime() - (offset * 60 * 1000));
            return local.toISOString().substring(0, 16);
          };
          
          setStartTime(formatLocalDate(res.task.startTime));
          setEndTime(formatLocalDate(res.task.endTime));
          
          // Open Modal
          setShowAddModal(true);
        }
      } catch (err) {
        console.error('Failed to parse voice command:', err);
        setTitle(transcript);
        setShowAddModal(true);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  };

  // Render Time helpers
  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs > 0 ? `${hrs}:` : ''}${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <span className="w-8 h-8 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Filter columns
  const pendingLanes = tasks.filter(t => t.status === 'Pending');
  const inProgressLanes = tasks.filter(t => t.status === 'In Progress');
  const completedLanes = tasks.filter(t => t.status === 'Completed');

  return (
    <div className={`flex-1 py-8 px-4 md:px-12 max-w-7xl w-full mx-auto space-y-8 ${focusMode ? 'bg-slate-950/90 relative' : ''}`}>
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-wider text-slate-100 flex items-center space-x-2">
            <Timer className="text-cyber-blue" />
            <span>Tactical Mission Control</span>
          </h1>
          <p className="text-xs text-gray-400">Drag missions to alter status. Initiate countdowns to secure points.</p>
        </div>

        {/* Tactical Actions */}
        <div className="flex flex-wrap gap-3 items-center">
          {/* Voice Command */}
          <button 
            onClick={handleVoiceInput}
            className={`p-2.5 rounded border transition-all cursor-pointer ${
              isListening 
                ? 'bg-red-500/20 border-red-500 text-red-500 animate-pulse' 
                : 'bg-slate-900 border-white/10 hover:border-cyber-blue text-cyber-blue'
            }`}
            title="Create Task via Voice (e.g. Schedule gym at 5 pm priority high)"
          >
            <Mic size={18} />
          </button>

          {/* Focus mode */}
          <button 
            onClick={() => setFocusMode(!focusMode)}
            className={`px-3.5 py-2 rounded text-xs font-bold uppercase border tracking-wider transition-all cursor-pointer ${
              focusMode 
                ? 'bg-cyber-blue text-black border-cyber-blue shadow-[0_0_10px_rgba(0,240,255,0.4)]' 
                : 'bg-slate-900 border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            {focusMode ? 'Disable Focus' : 'Focus Mode'}
          </button>

          {/* Pomodoro block */}
          <button 
            onClick={() => setPomoMode(!pomoMode)}
            className={`px-3.5 py-2 rounded text-xs font-bold uppercase border tracking-wider transition-all cursor-pointer ${
              pomoMode 
                ? 'bg-cyber-purple text-black border-cyber-purple shadow-[0_0_10px_rgba(189,0,255,0.4)]' 
                : 'bg-slate-900 border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            {pomoMode ? 'Hide Pomodoro' : 'Pomodoro'}
          </button>

          {/* Add Task */}
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-cyber-blue text-black font-extrabold uppercase tracking-wider text-xs rounded hover:bg-cyber-blue/95 transition-all cursor-pointer flex items-center space-x-1"
          >
            <Plus size={14} className="stroke-[3]" />
            <span>New Mission</span>
          </button>
        </div>
      </div>

      {/* POMODORO TIMER ROW */}
      {pomoMode && (
        <div className="glass-card-purple border-[rgba(189,0,255,0.25)] p-4 flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-3">
            <Timer className="text-cyber-purple animate-pulse" />
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-200">POMODORO FOCUS BLOCK</h4>
              <p className="text-[10px] text-gray-400">Lock down distractions for 25 minutes of deep training.</p>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            {/* Clock display */}
            <span className="text-2xl font-mono font-bold text-cyber-purple tracking-widest">
              {pomoMinutes.toString().padStart(2, '0')}:{pomoSeconds.toString().padStart(2, '0')}
            </span>

            <div className="flex space-x-2">
              <button 
                onClick={() => setPomoRunning(!pomoRunning)}
                className="px-3 py-1 bg-cyber-purple text-black font-bold text-xs uppercase rounded cursor-pointer hover:opacity-90"
              >
                {pomoRunning ? 'Pause' : 'Start'}
              </button>
              <button 
                onClick={() => {
                  setPomoRunning(false);
                  setPomoMinutes(25);
                  setPomoSeconds(0);
                }}
                className="px-3 py-1 bg-slate-950 border border-white/10 hover:border-red-500/30 text-xs font-bold text-gray-400 hover:text-white rounded cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE SMART TIMER PANEL */}
      {activeTask && (
        <div className="glass-card border-cyber-blue/30 p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative overflow-hidden">
          {/* Animated top stripe */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-cyber-blue animate-pulse" />
          
          <div className="md:col-span-8 space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-[9px] bg-cyber-blue/20 text-cyber-blue font-bold px-1.5 py-0.5 rounded border border-cyber-blue/30 uppercase animate-pulse">ACTIVE ENGAGEMENT</span>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest">{activeTask.category}</span>
            </div>
            <h2 className="text-base font-bold text-slate-100 uppercase tracking-wide">{activeTask.title}</h2>
            <p className="text-xs text-gray-400">{activeTask.description || 'No sub-tactical notes provided.'}</p>
          </div>

          <div className="md:col-span-4 flex flex-col items-center sm:items-end justify-center space-y-3">
            {overtime > 0 ? (
              <div className="flex flex-col items-center sm:items-end text-center sm:text-right space-y-0.5">
                <span className="text-[10px] text-red-500 font-bold uppercase tracking-widest flex items-center space-x-1">
                  <AlertOctagon size={12} className="animate-bounce" />
                  <span>OVERTIME DELAY</span>
                </span>
                <span className="text-3xl font-mono font-bold text-red-500 tracking-wider">
                  +{formatTime(overtime)}
                </span>
                <span className="text-[10px] text-gray-500">Reward decaying: {pointsEstimate} XP expected</span>
              </div>
            ) : (
              <div className="flex flex-col items-center sm:items-end text-center sm:text-right space-y-0.5">
                <span className="text-[10px] text-cyber-blue font-bold uppercase tracking-widest">TACTICAL COUNTDOWN</span>
                <span className="text-3xl font-mono font-bold text-cyber-blue tracking-wider animate-pulse">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-[10px] text-gray-500">Full reward: +100 XP guaranteed</span>
              </div>
            )}

            <button 
              onClick={() => handleCompleteTask(activeTask.id)}
              className="px-6 py-2.5 bg-cyber-blue text-black font-extrabold uppercase tracking-wider text-xs rounded hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all cursor-pointer"
            >
              Complete Objective
            </button>
          </div>
        </div>
      )}

      {/* DRAG AND DROP TASK BOARD LANES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PENDING COLUMN */}
        <div 
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDrop(e, 'Pending')}
          className="bg-slate-950/50 p-4 rounded-xl border border-white/5 flex flex-col space-y-4 min-h-[500px]"
        >
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-xs font-bold uppercase text-slate-300 tracking-wider">ACTIVE INVENTORY ({pendingLanes.length})</span>
            <span className="w-2.5 h-2.5 rounded-full bg-cyber-blue shadow-[0_0_5px_rgba(0,240,255,0.5)]" />
          </div>

          <div className="flex flex-col space-y-3 overflow-y-auto">
            {pendingLanes.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-600 italic">No pending tasks. Drag cards here to reset.</div>
            ) : (
              pendingLanes.map((task) => (
                <div 
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  className="bg-slate-900/60 border border-white/5 p-4 rounded-lg hover:border-cyber-blue/30 cursor-grab active:cursor-grabbing transition-all space-y-3 relative group"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-semibold text-gray-500 uppercase">{task.category}</span>
                    <div className="flex space-x-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleDuplicateTask(task.id)} className="text-gray-500 hover:text-white"><Copy size={12} /></button>
                      <button onClick={() => handleDeleteTask(task.id)} className="text-gray-500 hover:text-red-500"><Trash2 size={12} /></button>
                    </div>
                  </div>

                  <h4 className="text-xs font-bold text-slate-200">{task.title}</h4>

                  <div className="flex items-center justify-between text-[10px] text-gray-400">
                    <span className={`px-1 rounded-sm ${
                      task.priority === 'Critical' ? 'bg-red-500/20 text-red-400' :
                      task.priority === 'High' ? 'bg-orange-500/20 text-orange-400' :
                      'bg-slate-500/20 text-gray-400'
                    }`}>{task.priority}</span>
                    
                    <button 
                      onClick={() => handleStartTask(task.id)}
                      className="text-[9px] bg-cyber-blue/10 border border-cyber-blue/20 hover:bg-cyber-blue/20 text-cyber-blue px-2 py-0.5 rounded cursor-pointer uppercase font-bold"
                    >
                      Deploy
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* IN PROGRESS COLUMN */}
        <div 
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDrop(e, 'In Progress')}
          className="bg-slate-950/50 p-4 rounded-xl border border-white/5 flex flex-col space-y-4 min-h-[500px]"
        >
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-xs font-bold uppercase text-slate-300 tracking-wider">DEPLOYED MISSIONS ({inProgressLanes.length})</span>
            <span className="w-2.5 h-2.5 rounded-full bg-cyber-purple shadow-[0_0_5px_rgba(189,0,255,0.5)] animate-pulse" />
          </div>

          <div className="flex flex-col space-y-3 overflow-y-auto">
            {inProgressLanes.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-600 italic">No tasks active. Drag a card here to engage.</div>
            ) : (
              inProgressLanes.map((task) => (
                <div 
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  className="bg-slate-900/60 border border-cyber-purple/30 p-4 rounded-lg hover:border-cyber-purple/60 cursor-grab active:cursor-grabbing transition-all space-y-3 relative group"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-semibold text-cyber-purple uppercase">ACTIVE UNIT</span>
                    <div className="flex space-x-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleDuplicateTask(task.id)} className="text-gray-500 hover:text-white"><Copy size={12} /></button>
                      <button onClick={() => handleDeleteTask(task.id)} className="text-gray-500 hover:text-red-500"><Trash2 size={12} /></button>
                    </div>
                  </div>

                  <h4 className="text-xs font-bold text-slate-100">{task.title}</h4>

                  <div className="flex items-center justify-between text-[10px] text-gray-400">
                    <span className="text-cyber-blue font-mono">{new Date(task.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    
                    <button 
                      onClick={() => handleCompleteTask(task.id)}
                      className="text-[9px] bg-cyber-purple text-black font-extrabold px-2.5 py-0.5 rounded cursor-pointer uppercase hover:bg-cyber-blue"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* COMPLETED COLUMN */}
        <div 
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => handleDrop(e, 'Completed')}
          className="bg-slate-950/50 p-4 rounded-xl border border-white/5 flex flex-col space-y-4 min-h-[500px]"
        >
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <span className="text-xs font-bold uppercase text-slate-300 tracking-wider">CLEARED OBJECTIVES ({completedLanes.length})</span>
            <span className="w-2.5 h-2.5 rounded-full bg-cyber-green shadow-[0_0_5px_rgba(0,255,102,0.5)]" />
          </div>

          <div className="flex flex-col space-y-3 overflow-y-auto">
            {completedLanes.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-600 italic">No tasks completed. Finish active items to clear.</div>
            ) : (
              completedLanes.map((task) => (
                <div 
                  key={task.id}
                  className="bg-slate-950/40 border border-cyber-green/10 p-4 rounded-lg opacity-60 transition-all space-y-3 relative group"
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] text-cyber-green font-semibold uppercase flex items-center">
                      <CheckCircle size={10} className="mr-0.5" />
                      <span>CLEARED</span>
                    </span>
                    <button onClick={() => handleDeleteTask(task.id)} className="text-gray-600 hover:text-red-500"><Trash2 size={12} /></button>
                  </div>

                  <h4 className="text-xs font-bold text-gray-400 line-through">{task.title}</h4>

                  <div className="flex items-center justify-between text-[10px] text-gray-500">
                    <span>{task.category}</span>
                    <span className="text-cyber-green font-bold">Claimed</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* CREATE TASK MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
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

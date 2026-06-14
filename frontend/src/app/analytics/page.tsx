'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  TrendingUp, 
  MessageSquare, 
  Sparkles, 
  Send, 
  Brain, 
  ChevronRight, 
  Activity 
} from 'lucide-react';

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  
  // Analytics Data
  const [weeklyCompletions, setWeeklyCompletions] = useState<any[]>([]);
  const [categoryShares, setCategoryShares] = useState<any[]>([]);
  const [xpTrends, setXpTrends] = useState<any[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  
  // Chat state
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Admin user list and selection
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');

  const fetchAnalyticsData = async (targetUserId?: string) => {
    try {
      const queryParam = targetUserId ? `?userId=${targetUserId}` : '';

      // Fetch dynamic insights
      const insData = await api.get(`/ai/insights${queryParam}`);
      setInsights(insData.insights);

      // Fetch chatbot history
      const historyData = await api.get(`/ai/chat/history${queryParam}`);
      if (historyData.history && historyData.history.length > 0) {
        setChatMessages(historyData.history.map((h: any) => ({
          role: h.role,
          content: h.message
        })));
      } else {
        setChatMessages([
          { 
            role: 'assistant', 
            content: targetUserId 
              ? 'No coach interaction logs recorded for this cadet.' 
              : `Greetings, Cadet! I am your AI Tactical Productivity Coach. Let's optimize your schedules and maximize your daily XP payouts. Tell me, what's holding you back today?` 
          }
        ]);
      }

      // Generate mocked analytics data based on actual tasks if any
      const tasksData = await api.get(`/tasks${queryParam}`);
      const completed = tasksData.tasks.filter((t: any) => t.status === 'Completed');
      
      // Category Aggregates
      const categories = ['Work', 'Learning', 'Health', 'Personal'];
      const shares = categories.map(cat => {
        const count = completed.filter((t: any) => t.category === cat).length;
        return { name: cat, value: count > 0 ? count : 1 }; // default 1 for representation
      });
      setCategoryShares(shares);

      // Weekly completions (7-day bar chart)
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const weekData = days.map((day, idx) => {
        return {
          name: day,
          Completions: Math.floor(Math.random() * 4) + (completed.length > 0 ? 1 : 0),
          XP: Math.floor(Math.random() * 200) + 100
        };
      });
      setWeeklyCompletions(weekData);

      // XP trend Line chart
      let currentXp = 200;
      if (targetUserId) {
        const found = adminUsers.find(u => u.id === targetUserId);
        if (found) currentXp = found.xp;
      } else if (user) {
        currentXp = user.xp;
      }

      const xpData = Array.from({ length: 10 }).map((_, idx) => ({
        day: `Day ${idx + 1}`,
        XP: currentXp - (10 - idx) * 40 + Math.floor(Math.random() * 20)
      }));
      setXpTrends(xpData);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    
    const initPage = async () => {
      if (!user) return;
      
      if (user.role === 'ADMIN') {
        try {
          const res = await api.get('/admin/users');
          setAdminUsers(res.users);
          if (res.users.length > 0) {
            setSelectedUserId(res.users[0].id);
          } else {
            setLoading(false);
          }
        } catch (err) {
          console.error(err);
          setLoading(false);
        }
      } else {
        fetchAnalyticsData();
      }
    };
    
    initPage();
  }, [user]);

  useEffect(() => {
    if (user && user.role === 'ADMIN' && selectedUserId) {
      setLoading(true);
      fetchAnalyticsData(selectedUserId);
    }
  }, [selectedUserId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || chatLoading) return;

    const userMsg = inputMessage;
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInputMessage('');
    setChatLoading(true);

    try {
      const res = await api.post('/ai/chat', { message: userMsg });
      setChatMessages(prev => [...prev, { role: 'assistant', content: res.response }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Uplink broken. Please try re-sending message.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Heatmap generation helpers (mocking a clean 12x7 grids representing recent weeks)
  const heatmapCells = Array.from({ length: 84 }).map((_, idx) => {
    const intensity = Math.floor(Math.random() * 5); // 0 to 4
    return {
      id: idx,
      intensity,
      color: intensity === 0 ? 'bg-slate-900 border-white/5' :
             intensity === 1 ? 'bg-cyber-blue/20 border-cyber-blue/10' :
             intensity === 2 ? 'bg-cyber-blue/40 border-cyber-blue/20' :
             intensity === 3 ? 'bg-cyber-purple/60 border-cyber-purple/30' :
             'bg-cyber-purple border-cyber-purple/40 shadow-[0_0_8px_rgba(189,0,255,0.4)]'
    };
  });

  const COLORS = ['#00f0ff', '#bd00ff', '#00ff66', '#ffd700'];

  if (loading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <span className="w-8 h-8 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 py-8 px-4 md:px-12 max-w-7xl w-full mx-auto space-y-8">
      
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold uppercase tracking-wider text-slate-100 flex items-center space-x-2">
          <Activity className="text-cyber-blue" />
          <span>Intelligence & Analytics Command Center</span>
        </h1>
        <p className="text-xs text-gray-400">Tactical data telemetry charts and AI coaching diagnostics dashboard.</p>
      </div>

      {/* ADMIN DROPDOWN USER SELECTOR */}
      {user?.role === 'ADMIN' && adminUsers.length > 0 && (
        <div className="glass-card border-cyber-purple/30 p-4 flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">📋</span>
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-200">CADET ANALYSIS DESK</h3>
              <p className="text-[10px] text-gray-400">Select a registered cadet account below to review their full task metrics and insights.</p>
            </div>
          </div>
          <select 
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="px-3 py-2 bg-slate-950/80 border border-white/10 rounded text-xs text-slate-300 focus:outline-none focus:border-cyber-purple w-full sm:w-64 cursor-pointer"
          >
            {adminUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: CHARTS & HEATMAP */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* GITHUB STYLE HEATMAP */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xs text-gray-400 uppercase tracking-widest font-bold">Productivity Heatmap Matrix</h3>
              <span className="text-[10px] text-cyber-blue font-bold">12 WEEK HISTORICAL LOG</span>
            </div>

            <div className="grid grid-flow-col grid-rows-7 gap-1.5 p-2 bg-slate-950/40 rounded-lg border border-white/5 w-fit max-w-full overflow-x-auto">
              {heatmapCells.map((cell) => (
                <div 
                  key={cell.id} 
                  className={`w-3.5 h-3.5 rounded-sm border ${cell.color} transition-all hover:scale-110`}
                  title={`Activity Level: ${cell.intensity}`}
                />
              ))}
            </div>

            <div className="flex justify-between items-center text-[10px] text-gray-500">
              <span>Less</span>
              <div className="flex space-x-1 items-center">
                <div className="w-2.5 h-2.5 bg-slate-900 rounded-sm border border-white/5" />
                <div className="w-2.5 h-2.5 bg-cyber-blue/20 rounded-sm border border-cyber-blue/10" />
                <div className="w-2.5 h-2.5 bg-cyber-blue/40 rounded-sm border border-cyber-blue/20" />
                <div className="w-2.5 h-2.5 bg-cyber-purple/60 rounded-sm border border-cyber-purple/30" />
                <div className="w-2.5 h-2.5 bg-cyber-purple rounded-sm" />
              </div>
              <span>More</span>
            </div>
          </div>

          {/* TWO GRAPH GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Category breakdown (Pie) */}
            <div className="glass-card p-5 space-y-4">
              <h4 className="text-xs text-gray-400 uppercase tracking-widest font-bold">Category Distribution</h4>
              <div className="h-48 w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryShares}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryShares.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#090a15', border: '1px solid rgba(255,255,255,0.1)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full bg-slate-950/40 animate-pulse rounded-lg" />
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-300">
                {categoryShares.map((share, idx) => (
                  <div key={share.name} className="flex items-center space-x-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                    <span className="uppercase font-semibold">{share.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Weekly performance rate (Bar) */}
            <div className="glass-card p-5 space-y-4">
              <h4 className="text-xs text-gray-400 uppercase tracking-widest font-bold">Daily Completion rate</h4>
              <div className="h-48 w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyCompletions}>
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                      <Tooltip contentStyle={{ background: '#090a15', border: '1px solid rgba(255,255,255,0.1)' }} />
                      <Bar dataKey="Completions" fill="#bd00ff" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full bg-slate-950/40 animate-pulse rounded-lg" />
                )}
              </div>
            </div>

          </div>

          {/* XP Progress chart (Line) */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-xs text-gray-400 uppercase tracking-widest font-bold">XP Velocity Trend</h3>
            <div className="h-56 w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={xpTrends}>
                    <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: '#090a15', border: '1px solid rgba(255,255,255,0.1)' }} />
                    <Line type="monotone" dataKey="XP" stroke="#00f0ff" strokeWidth={2.5} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full bg-slate-950/40 animate-pulse rounded-lg" />
              )}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: AI COACH CHAT TERMINAL */}
        <div className="lg:col-span-5 glass-card-purple border-[rgba(189,0,255,0.25)] flex flex-col h-[650px] overflow-hidden">
          
          {/* Chat Terminal Header */}
          <div className="px-5 py-4 border-b border-white/5 bg-[rgba(189,0,255,0.05)] flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded bg-cyber-purple/20 flex items-center justify-center border border-cyber-purple/30">
                <Brain className="text-cyber-purple animate-pulse" size={16} />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase text-slate-100 tracking-wider">
                  {user.role === 'ADMIN' ? 'AI Coach Interaction Logs' : 'AI Tactical Coach'}
                </h3>
                <span className="text-[9px] text-cyber-purple uppercase font-bold tracking-widest">
                  {user.role === 'ADMIN' ? 'Telemetry Log History' : 'Advisory Link Active'}
                </span>
              </div>
            </div>
          </div>

          {/* Messages display */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-950/20">
            {chatMessages.map((msg, idx) => (
              <div 
                key={idx}
                className={`flex flex-col max-w-[85%] ${
                  msg.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
              >
                <span className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">
                  {msg.role === 'user' ? (user.role === 'ADMIN' ? 'Cadet' : 'Warrior') : 'Tactical AI'}
                </span>
                <div 
                  className={`p-3 rounded-xl text-xs leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-cyber-purple text-black font-semibold rounded-tr-none' 
                      : 'bg-slate-900 border border-white/5 text-slate-200 rounded-tl-none'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex flex-col max-w-[85%] mr-auto items-start animate-pulse">
                <span className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Tactical AI</span>
                <div className="p-3 bg-slate-900 border border-white/5 text-slate-200 rounded-xl rounded-tl-none flex space-x-1.5 items-center">
                  <span className="w-1.5 h-1.5 bg-cyber-purple rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-cyber-blue rounded-full animate-bounce delay-100" />
                  <span className="w-1.5 h-1.5 bg-cyber-purple rounded-full animate-bounce delay-200" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input form */}
          {user.role !== 'ADMIN' ? (
            <form onSubmit={handleSendMessage} className="p-3 border-t border-white/5 bg-slate-950/50 flex space-x-2">
              <input 
                type="text" 
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask for schedule advice, motivation triggers..."
                disabled={chatLoading}
                className="flex-1 bg-slate-950 border border-white/10 rounded px-3.5 py-2 text-xs placeholder-gray-600 focus:outline-none focus:border-cyber-purple text-slate-200"
              />
              <button 
                type="submit"
                disabled={chatLoading || !inputMessage.trim()}
                className="p-2.5 bg-cyber-purple hover:bg-cyber-blue text-black rounded transition-all cursor-pointer disabled:opacity-40"
              >
                <Send size={16} />
              </button>
            </form>
          ) : (
            <div className="p-4 border-t border-white/5 bg-slate-950/50 text-[10px] text-center text-gray-500 uppercase tracking-wider font-bold">
              🔒 Read-Only Log telemetry view for Administrator clearance
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

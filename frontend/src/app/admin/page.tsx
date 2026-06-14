'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { 
  ShieldAlert, 
  Users, 
  Activity, 
  Search, 
  Download, 
  Trash2, 
  Slash,
  CheckCircle2,
  FileSpreadsheet,
  Printer
} from 'lucide-react';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  profileImage: string;
  totalPointsInt: number;
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  productivityLevel: string;
  createdAt: string;
  isDisabled: boolean;
}

interface PlatformStats {
  totalUsers: number;
  activeUsers: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  avgPoints: number;
  dailyCompletedCount: number;
}

export default function AdminPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Search
  const [search, setSearch] = useState('');

  const fetchAdminData = async () => {
    if (user?.role !== 'ADMIN') return;
    try {
      const usersRes = await api.get(`/admin/users?search=${encodeURIComponent(search)}`);
      setUsers(usersRes.users);

      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [user, search]);

  const handleToggleStatus = async (id: string) => {
    try {
      await api.post(`/admin/users/${id}/toggle-status`);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, isDisabled: !u.isDisabled } : u));
    } catch (err) {
      alert('Error updating user status');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to permanently terminate this user account?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      alert('Error deleting user');
    }
  };

  // CSV Export Utility
  const handleExportCSV = async () => {
    try {
      const res = await api.get('/admin/reports');
      const data = res.report;
      if (data.length === 0) {
        alert('No report data available to export.');
        return;
      }

      // Convert JSON to CSV content
      const headers = ['Task ID', 'User Name', 'User Email', 'Title', 'Category', 'Priority', 'Status', 'Points', 'Planned Duration', 'Actual Duration', 'Delay Min', 'Date'];
      const csvRows = [headers.join(',')];

      data.forEach((row: any) => {
        const values = [
          row.taskId,
          `"${row.userName.replace(/"/g, '""')}"`,
          row.userEmail,
          `"${row.title.replace(/"/g, '""')}"`,
          row.category,
          row.priority,
          row.status,
          row.pointsEarned,
          row.plannedDuration,
          row.actualDuration,
          row.delayMinutes,
          row.date
        ];
        csvRows.push(values.join(','));
      });

      const csvString = csvRows.join('\n');
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `TaskMaster_Platform_Report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert('Error generating CSV report');
    }
  };

  // PDF Export Utility via standard window print trigger
  const handleExportPDF = () => {
    window.print();
  };

  if (user?.role !== 'ADMIN') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <ShieldAlert className="text-red-500" size={50} />
        <h2 className="text-xl font-bold uppercase tracking-wider text-red-500">Access Restricted</h2>
        <p className="text-xs text-gray-400 max-w-sm">This console is reserved exclusively for system administrators.</p>
      </div>
    );
  }

  if (loading || !stats) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <span className="w-8 h-8 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 py-8 px-4 md:px-12 max-w-7xl w-full mx-auto space-y-8 print:p-0">
      
      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 print:hidden">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-wider text-slate-100 flex items-center space-x-2">
            <ShieldAlert className="text-cyber-blue" />
            <span>Futuristic Command Center</span>
          </h1>
          <p className="text-xs text-gray-400">System metrics dashboard, reports exporter, and Cadet profile moderation panel.</p>
        </div>

        <div className="flex space-x-3">
          <button 
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-slate-900 border border-white/10 hover:border-cyber-blue text-xs font-bold uppercase tracking-wider rounded text-cyber-blue hover:text-white transition-all cursor-pointer flex items-center space-x-1"
          >
            <FileSpreadsheet size={14} />
            <span>Export CSV</span>
          </button>
          <button 
            onClick={handleExportPDF}
            className="px-3.5 py-2 bg-cyber-blue text-black font-extrabold uppercase tracking-wider text-xs rounded hover:opacity-90 transition-all cursor-pointer flex items-center space-x-1"
          >
            <Printer size={14} />
            <span>Generate PDF Report</span>
          </button>
        </div>
      </div>

      {/* SYSTEM STATS OVERVIEW WIDGETS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-5 space-y-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-cyber-blue/5 rounded-full blur-xl pointer-events-none" />
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold flex items-center space-x-1">
            <Users size={12} className="text-cyber-blue" />
            <span>Total Cadets Registered</span>
          </span>
          <h3 className="text-2xl font-extrabold font-mono text-slate-100">{stats.totalUsers}</h3>
        </div>

        <div className="glass-card p-5 space-y-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-cyber-green/5 rounded-full blur-xl pointer-events-none" />
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold flex items-center space-x-1">
            <CheckCircle2 size={12} className="text-cyber-green" />
            <span>Active Deployments</span>
          </span>
          <h3 className="text-2xl font-extrabold font-mono text-cyber-green">{stats.activeUsers}</h3>
        </div>

        <div className="glass-card p-5 space-y-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-cyber-purple/5 rounded-full blur-xl pointer-events-none" />
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold flex items-center space-x-1">
            <Activity size={12} className="text-cyber-purple" />
            <span>Total Tasks Registered</span>
          </span>
          <h3 className="text-2xl font-extrabold font-mono text-slate-100">{stats.totalTasks}</h3>
        </div>

        <div className="glass-card p-5 space-y-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-500/5 rounded-full blur-xl pointer-events-none" />
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold flex items-center space-x-1">
            <span>📈</span>
            <span>Platform Completion Rate</span>
          </span>
          <h3 className="text-2xl font-extrabold font-mono text-yellow-400">{stats.completionRate}%</h3>
        </div>
      </div>

      {/* USER MODERATION LIST TABLE */}
      <div className="glass-card p-6 space-y-4">
        
        {/* Table Search bar filter */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0 pb-2 border-b border-white/5 print:hidden">
          <h3 className="text-xs text-gray-400 uppercase tracking-widest font-bold">Player Account Registry</h3>
          
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 text-gray-600" size={14} />
            <input 
              type="text" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by calls, email, lvl..."
              className="w-full pl-9 pr-4 py-2 bg-slate-950/60 border border-white/10 rounded text-xs text-slate-100 placeholder-gray-600 focus:outline-none focus:border-cyber-blue"
            />
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[10px] text-gray-500 font-bold uppercase tracking-widest border-b border-white/5">
                <th className="pb-3 pr-4">Cadet Profile</th>
                <th className="pb-3 pr-4">Role</th>
                <th className="pb-3 pr-4">XP Level</th>
                <th className="pb-3 pr-4">Streaks</th>
                <th className="pb-3 pr-4">Security Status</th>
                <th className="pb-3 text-right print:hidden">Tactical Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-slate-300">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-white/2">
                  <td className="py-4 pr-4 flex items-center space-x-3">
                    <img src={u.profileImage} alt="" className="w-8 h-8 rounded-full border border-cyber-blue bg-slate-800" />
                    <div>
                      <div className="font-bold text-slate-200">{u.name}</div>
                      <div className="text-[10px] text-gray-500">{u.email}</div>
                    </div>
                  </td>
                  <td className="py-4 pr-4">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      u.role === 'ADMIN' ? 'bg-cyber-purple/20 text-cyber-purple' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 pr-4">
                    <div>LVL {u.level}</div>
                    <div className="text-[10px] text-gray-500">{u.xp} XP total</div>
                  </td>
                  <td className="py-4 pr-4 font-mono font-bold text-orange-400">{u.currentStreak} days</td>
                  <td className="py-4 pr-4">
                    {u.isDisabled ? (
                      <span className="text-[9px] bg-red-500/10 text-red-500 border border-red-500/20 px-1.5 py-0.5 rounded uppercase font-bold tracking-wide">De-activated</span>
                    ) : (
                      <span className="text-[9px] bg-cyber-green/10 text-cyber-green border border-cyber-green/20 px-1.5 py-0.5 rounded uppercase font-bold tracking-wide">Approved</span>
                    )}
                  </td>
                  <td className="py-4 text-right print:hidden flex items-center justify-end space-x-2">
                    <button 
                      onClick={() => handleToggleStatus(u.id)}
                      className={`px-2.5 py-1.5 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${
                        u.isDisabled 
                          ? 'bg-cyber-green text-black hover:opacity-90' 
                          : 'bg-slate-950 border border-red-500/30 text-red-400 hover:bg-red-500/10'
                      }`}
                    >
                      {u.isDisabled ? 'Re-Approve' : 'Lockdown'}
                    </button>
                    {u.id !== user.id && (
                      <button 
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1.5 text-gray-500 hover:text-red-500 rounded border border-white/5 hover:border-red-500/20 transition-all cursor-pointer"
                        title="Permanently Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

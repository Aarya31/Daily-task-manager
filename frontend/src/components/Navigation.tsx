'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { 
  LayoutDashboard, 
  CheckSquare, 
  BarChart3, 
  Trophy, 
  MessageSquare, 
  Flame, 
  Coins, 
  ShieldAlert, 
  LogOut, 
  Bell, 
  Menu, 
  X,
  Sparkles
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = [];
  if (user?.role === 'ADMIN') {
    navItems.push(
      { name: 'Command Center', path: '/admin', icon: ShieldAlert },
      { name: 'Analytics', path: '/analytics', icon: BarChart3 }
    );
  } else {
    navItems.push(
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Missions', path: '/tasks', icon: CheckSquare },
      { name: 'Achievements', path: '/achievements', icon: Trophy },
      { name: 'Leaderboard', path: '/leaderboard', icon: Sparkles }
    );
  }

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const data = await api.get('/notifications');
      setNotifications(data.notifications);
      setUnreadCount(data.notifications.filter((n: any) => !n.read).length);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000); // refresh notifications every 10s
    return () => clearInterval(interval);
  }, [user]);

  const handleReadNotifications = async () => {
    setShowNotifications(!showNotifications);
    if (unreadCount > 0) {
      try {
        await api.post('/notifications/read');
        setUnreadCount(0);
        // Mark local as read
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (!user) return null; // do not show navbar on landing page / login / register

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-[rgba(0,240,255,0.1)] px-4 py-3 flex items-center justify-between">
      {/* Brand Logo */}
      <div className="flex items-center space-x-3">
        <Link href="/dashboard" className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded bg-gradient-to-tr from-cyber-blue to-cyber-purple flex items-center justify-center font-bold text-black text-lg shadow-[0_0_10px_rgba(0,240,255,0.5)]">
            TM
          </div>
          <span className="text-xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue to-cyber-purple neon-text-blue uppercase">
            TaskMaster AI
          </span>
        </Link>
      </div>

      {/* Desktop Menu Options */}
      <nav className="hidden md:flex items-center space-x-1 lg:space-x-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link 
              key={item.path} 
              href={item.path}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-sm font-medium tracking-wide uppercase transition-all duration-200 ${
                isActive 
                  ? 'text-cyber-blue border-b-2 border-cyber-blue bg-[rgba(0,240,255,0.05)]' 
                  : 'text-gray-400 hover:text-white hover:bg-[rgba(255,255,255,0.03)]'
              }`}
            >
              <Icon size={16} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Status Panels */}
      <div className="flex items-center space-x-4">
        {/* Streak Counter */}
        <div className="flex items-center space-x-1 bg-[rgba(249,115,22,0.1)] px-2.5 py-1 rounded-full border border-orange-500/20 shadow-[0_0_10px_rgba(249,115,22,0.15)] floating-element">
          <Flame size={16} className="text-orange-500 fill-orange-500 animate-pulse" />
          <span className="text-sm font-bold text-orange-400">{user.currentStreak}d</span>
        </div>

        {/* Coins Counter */}
        <div className="flex items-center space-x-1 bg-[rgba(255,215,0,0.1)] px-2.5 py-1 rounded-full border border-yellow-500/20 shadow-[0_0_10px_rgba(255,215,0,0.15)]">
          <Coins size={16} className="text-yellow-400 fill-yellow-400" />
          <span className="text-sm font-bold text-yellow-400">{user.coins}</span>
        </div>

        {/* Level Indicator */}
        <div className="hidden sm:flex flex-col items-end">
          <div className="text-[10px] text-gray-400 uppercase tracking-widest">LVL {user.level}</div>
          <div className="text-xs font-semibold text-cyber-blue">{user.productivityLevel}</div>
        </div>

        {/* Notifications Bell */}
        <div className="relative">
          <button 
            onClick={handleReadNotifications}
            className="p-2 rounded-full text-gray-400 hover:text-cyber-blue hover:bg-[rgba(0,240,255,0.05)] transition-all cursor-pointer"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 glass-panel border border-[rgba(0,240,255,0.2)] rounded-lg shadow-2xl overflow-hidden z-50">
              <div className="px-4 py-2 border-b border-white/5 bg-[rgba(0,240,255,0.05)] flex justify-between items-center">
                <span className="font-bold text-sm text-cyber-blue uppercase tracking-wider">Mission Notifications</span>
                <button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-white"><X size={14} /></button>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-500">No new tactical advisories.</div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`p-3 border-b border-white/5 text-xs hover:bg-white/5 transition-colors ${notif.read ? 'text-gray-400' : 'text-slate-100 bg-cyber-blue/5'}`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className={`font-semibold px-1 rounded-sm ${notif.type === 'GAMIFICATION' ? 'bg-cyber-purple/20 text-cyber-purple' : 'bg-cyber-blue/20 text-cyber-blue'}`}>
                          {notif.type}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {new Date(notif.notificationTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p>{notif.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar & Logout */}
        <div className="flex items-center space-x-2 border-l border-white/10 pl-3">
          <Link href="/profile" title="View Profile" className="hover:scale-105 transition-transform duration-200">
            <img 
              src={user.profileImage} 
              alt="Profile Avatar" 
              className="w-8 h-8 rounded-full border border-cyber-blue bg-slate-800"
            />
          </Link>
          <button 
            onClick={logout} 
            title="Log Out"
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-all cursor-pointer"
          >
            <LogOut size={18} />
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 text-gray-400 hover:text-white"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="md:hidden absolute top-[100%] left-0 w-full glass-panel border-b border-[rgba(0,240,255,0.15)] flex flex-col p-4 space-y-3 shadow-2xl z-50">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            return (
              <Link 
                key={item.path} 
                href={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center space-x-3 p-3 rounded-lg text-sm font-medium tracking-wide uppercase transition-all ${
                  isActive 
                    ? 'text-cyber-blue bg-[rgba(0,240,255,0.05)] border-l-4 border-cyber-blue' 
                    : 'text-gray-400 hover:text-white hover:bg-[rgba(255,255,255,0.03)]'
                }`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};

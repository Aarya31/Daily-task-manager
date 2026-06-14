'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { Trophy, Calendar, Lock, CheckCircle2 } from 'lucide-react';

interface Achievement {
  id: string;
  badgeName: string;
  earnedDate: string;
}

export default function AchievementsPage() {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  const badgeCatalog = [
    { name: 'First Task Completed', description: 'Crossed the rubicon and completed your first daily mission.', reward: '+50 XP', icon: '🎯' },
    { name: 'Productivity Master', description: 'Completed 10 daily missions precisely on-time with zero delay.', reward: '+150 XP', icon: '⚡' },
    { name: '7-Day Streak', description: 'Maintained consecutive streak combo multiplier for 7 days.', reward: '+300 XP', icon: '🔥' },
    { name: '30-Day Streak', description: 'Maintained streak multiplier for 30 consecutive days.', reward: '+1000 XP', icon: '👑' },
    { name: '100 Tasks Completed', description: 'Successfully cleared 100 tactical objectives from your queue.', reward: '+500 XP', icon: '🛡️' },
    { name: 'Speed Finisher', description: 'Completed a mission in under 50% of its planned duration estimate.', reward: '+100 XP', icon: '🚀' },
    { name: 'Perfect Day', description: 'Fully cleared all scheduled tasks of the day with 100% efficiency.', reward: '+200 XP', icon: '🏆' }
  ];

  const fetchAchievements = async () => {
    try {
      const res = await api.get('/achievements');
      setAchievements(res.achievements);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAchievements();
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <span className="w-8 h-8 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const earnedNames = new Set(achievements.map(a => a.badgeName));

  return (
    <div className="flex-1 py-8 px-4 md:px-12 max-w-7xl w-full mx-auto space-y-8">
      
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold uppercase tracking-wider text-slate-100 flex items-center space-x-2">
          <Trophy className="text-cyber-purple" />
          <span>Hall of Achievements</span>
        </h1>
        <p className="text-xs text-gray-400">Unlock gaming achievements, claim XP boosts, and decorate your character card.</p>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {badgeCatalog.map((badge) => {
          const isEarned = earnedNames.has(badge.name);
          const earnedInfo = achievements.find(a => a.badgeName === badge.name);

          return (
            <div 
              key={badge.name}
              className={`p-6 rounded-xl border flex flex-col justify-between space-y-4 transition-all duration-300 relative ${
                isEarned 
                  ? 'glass-card-purple border-cyber-purple/40 hover:shadow-[0_0_20px_rgba(189,0,255,0.25)]' 
                  : 'bg-slate-950/40 border-white/5 opacity-55 hover:opacity-70'
              }`}
            >
              {/* Earned/Locked badge indicator top right */}
              <div className="absolute top-4 right-4">
                {isEarned ? (
                  <span className="text-[10px] bg-cyber-purple/20 text-cyber-purple font-bold px-1.5 py-0.5 rounded border border-cyber-purple/30 uppercase flex items-center space-x-0.5">
                    <CheckCircle2 size={10} />
                    <span>UNLOCKED</span>
                  </span>
                ) : (
                  <span className="text-[10px] bg-slate-800 text-gray-400 font-bold px-1.5 py-0.5 rounded border border-white/5 uppercase flex items-center space-x-0.5">
                    <Lock size={10} />
                    <span>LOCKED</span>
                  </span>
                )}
              </div>

              {/* Icon & Title */}
              <div className="space-y-2">
                <span className="text-3xl">{badge.icon}</span>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wide pt-1">{badge.name}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{badge.description}</p>
              </div>

              {/* Date / Reward footer */}
              <div className="flex justify-between items-center text-[10px] border-t border-white/5 pt-4 text-gray-500 font-semibold">
                {isEarned && earnedInfo ? (
                  <span className="flex items-center space-x-0.5">
                    <Calendar size={11} />
                    <span>Earned: {new Date(earnedInfo.earnedDate).toLocaleDateString()}</span>
                  </span>
                ) : (
                  <span>Bonus Reward:</span>
                )}
                <span className={isEarned ? 'text-cyber-purple font-bold' : 'text-gray-500'}>
                  {badge.reward}
                </span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

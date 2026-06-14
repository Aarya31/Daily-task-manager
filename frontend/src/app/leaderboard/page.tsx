'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { Sparkles, Trophy, Flame, ShieldAlert, Award } from 'lucide-react';

interface LeaderboardUser {
  id: string;
  name: string;
  email: string;
  profileImage: string;
  xp: number;
  currentStreak: number;
  totalPointsInt: number;
  productivityLevel: string;
  rank: number;
  league: string;
}

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = async () => {
    try {
      const res = await api.get('/leaderboard');
      
      // If leaderboard is empty (which happens if there's only 1 user), let's insert some mock players to make it feel like a competitive gaming environment!
      // This is a beautiful portfolio-level detail to show how competitive systems behave with dummy bots.
      let list = res.leaderboard;
      if (list.length <= 1) {
        const mockPlayers = [
          { id: 'bot-1', name: 'Dominator_99', email: 'dom@taskmaster.ai', profileImage: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=dom', xp: 5500, currentStreak: 12, totalPointsInt: 3200, productivityLevel: 'Warrior', rank: 1, league: 'Gold' },
          { id: 'bot-2', name: 'EliteRanger_X', email: 'range@taskmaster.ai', profileImage: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=range', xp: 3800, currentStreak: 8, totalPointsInt: 2200, productivityLevel: 'Challenger', rank: 2, league: 'Silver' },
          { id: 'bot-3', name: 'ShadowPacer', email: 'shadow@taskmaster.ai', profileImage: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=shadow', xp: 2200, currentStreak: 5, totalPointsInt: 1400, productivityLevel: 'Explorer', rank: 3, league: 'Silver' },
        ];
        
        // Add our active user
        if (user) {
          const userObj = {
            id: user.id,
            name: user.name,
            email: user.email,
            profileImage: user.profileImage,
            xp: user.xp,
            currentStreak: user.currentStreak,
            totalPointsInt: user.totalPoints,
            productivityLevel: user.productivityLevel,
            rank: 4,
            league: 'Bronze'
          };
          list = [...mockPlayers, userObj].sort((a, b) => b.xp - a.xp).map((item, idx) => ({
            ...item,
            rank: idx + 1,
            league: idx === 0 ? 'Gold' : idx <= 2 ? 'Silver' : 'Bronze'
          }));
        } else {
          list = mockPlayers;
        }
      }

      setLeaderboard(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchLeaderboard();
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <span className="w-8 h-8 border-4 border-cyber-blue border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 py-8 px-4 md:px-12 max-w-5xl w-full mx-auto space-y-8">
      
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold uppercase tracking-wider text-slate-100 flex items-center space-x-2">
          <Sparkles className="text-cyber-blue" />
          <span>Global Scoreboard & Leagues</span>
        </h1>
        <p className="text-xs text-gray-400">Compete with productivity warriors worldwide. Secure top ranks to claim elite emblems.</p>
      </div>

      {/* TOP 3 CARDS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 items-end">
        {/* Rank 2 (Silver) */}
        {leaderboard[1] && (
          <div className="glass-card border-slate-500/20 p-5 flex flex-col items-center justify-center text-center space-y-3 order-2 md:order-1 h-fit md:h-[220px]">
            <span className="text-2xl">🥈</span>
            <img src={leaderboard[1].profileImage} alt="Silver" className="w-12 h-12 rounded-full border border-slate-400 bg-slate-800" />
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-200">{leaderboard[1].name}</h4>
              <p className="text-[9px] text-gray-400 uppercase tracking-widest">{leaderboard[1].productivityLevel}</p>
            </div>
            <span className="text-xs text-cyber-blue font-bold">{leaderboard[1].xp} XP</span>
          </div>
        )}

        {/* Rank 1 (Gold) */}
        {leaderboard[0] && (
          <div className="glass-card-purple border-cyber-gold/30 p-6 flex flex-col items-center justify-center text-center space-y-3 order-1 md:order-2 h-fit md:h-[260px] relative shadow-[0_0_25px_rgba(255,215,0,0.15)]">
            <div className="absolute -top-3 bg-cyber-gold text-black font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-md">CHAMPION</div>
            <span className="text-4xl animate-bounce">👑</span>
            <img src={leaderboard[0].profileImage} alt="Gold" className="w-16 h-16 rounded-full border-2 border-yellow-400 bg-slate-800" />
            <div>
              <h4 className="text-sm font-bold uppercase text-yellow-400 tracking-wide">{leaderboard[0].name}</h4>
              <p className="text-[9px] text-gray-400 uppercase tracking-widest">{leaderboard[0].productivityLevel}</p>
            </div>
            <span className="text-sm text-yellow-400 font-extrabold">{leaderboard[0].xp} XP</span>
          </div>
        )}

        {/* Rank 3 (Bronze) */}
        {leaderboard[2] && (
          <div className="glass-card border-orange-500/20 p-5 flex flex-col items-center justify-center text-center space-y-3 order-3 md:order-3 h-fit md:h-[200px]">
            <span className="text-2xl">🥉</span>
            <img src={leaderboard[2].profileImage} alt="Bronze" className="w-12 h-12 rounded-full border border-orange-500/30 bg-slate-800" />
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-200">{leaderboard[2].name}</h4>
              <p className="text-[9px] text-gray-400 uppercase tracking-widest">{leaderboard[2].productivityLevel}</p>
            </div>
            <span className="text-xs text-cyber-blue font-bold">{leaderboard[2].xp} XP</span>
          </div>
        )}
      </div>

      {/* DETAILED LEADERBOARD LIST */}
      <div className="glass-card p-4 space-y-3">
        <div className="grid grid-cols-12 text-[10px] text-gray-500 font-bold uppercase tracking-widest px-4 pb-2 border-b border-white/5">
          <div className="col-span-2">RANK</div>
          <div className="col-span-5">TACTICAL WARRIOR</div>
          <div className="col-span-3">LEVEL NAME</div>
          <div className="col-span-2 text-right">SCORE XP</div>
        </div>

        <div className="flex flex-col space-y-2.5">
          {leaderboard.map((player) => {
            const isSelf = player.id === user?.id;
            return (
              <div 
                key={player.id}
                className={`grid grid-cols-12 items-center px-4 py-3 rounded-lg border transition-all ${
                  isSelf 
                    ? 'bg-cyber-blue/5 border-cyber-blue/30 shadow-[0_0_10px_rgba(0,240,255,0.1)]' 
                    : 'bg-slate-900/40 border-white/5 hover:bg-slate-900/60'
                }`}
              >
                {/* Position */}
                <div className="col-span-2 flex items-center space-x-2 font-mono text-xs">
                  <span className={`w-5 h-5 rounded flex items-center justify-center font-bold ${
                    player.rank === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                    player.rank === 2 ? 'bg-slate-400/20 text-slate-300' :
                    player.rank === 3 ? 'bg-orange-500/20 text-orange-400' :
                    'text-gray-400'
                  }`}>
                    {player.rank}
                  </span>
                </div>

                {/* Profile Callsigns */}
                <div className="col-span-5 flex items-center space-x-3">
                  <img src={player.profileImage} alt="" className="w-7 h-7 rounded-full bg-slate-800 border border-white/5" />
                  <span className={`text-xs font-semibold uppercase ${isSelf ? 'text-cyber-blue font-bold' : 'text-slate-200'}`}>
                    {player.name} {isSelf && '(YOU)'}
                  </span>
                </div>

                {/* Productive zone */}
                <div className="col-span-3 text-xs text-gray-400 uppercase tracking-wide">
                  {player.productivityLevel}
                </div>

                {/* Score */}
                <div className="col-span-2 text-right text-xs font-bold font-mono text-slate-200">
                  {player.xp} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

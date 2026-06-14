'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Trophy, 
  Flame, 
  Sparkles, 
  ArrowRight, 
  ShieldAlert, 
  BrainCircuit, 
  Gamepad2, 
  CheckCircle,
  Play
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function LandingPage() {
  // Demo Dashboard States
  const [demoXp, setDemoXp] = useState(240);
  const [demoLevel, setDemoLevel] = useState(1);
  const [demoCoins, setDemoCoins] = useState(50);
  const [demoStreak, setDemoStreak] = useState(3);
  const [demoTasks, setDemoTasks] = useState([
    { id: 1, title: 'Code tactical dashboard layout', xp: 100, completed: false, priority: 'Critical' },
    { id: 2, title: 'Complete study session on system design', xp: 80, completed: false, priority: 'High' },
    { id: 3, title: 'Drink 3L of water', xp: 40, completed: true, priority: 'Low' }
  ]);

  const triggerConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#00f0ff', '#bd00ff', '#00ff66', '#ffd700']
    });
  };

  const handleDemoComplete = (id: number) => {
    setDemoTasks(prev => prev.map(t => {
      if (t.id === id && !t.completed) {
        triggerConfetti();
        const nextXp = demoXp + t.xp;
        if (nextXp >= 400) {
          setDemoLevel(2);
          setDemoXp(nextXp - 400);
        } else {
          setDemoXp(nextXp);
        }
        setDemoCoins(c => c + Math.round(t.xp / 2));
        return { ...t, completed: true };
      }
      return t;
    }));
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-6 px-4 md:px-12 relative overflow-hidden bg-background">
      {/* Interactive Cyber Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />
      
      {/* Floating Ambient Orbs */}
      <div className="absolute top-10 left-[10%] w-72 h-72 rounded-full bg-cyber-blue/10 blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-10 right-[10%] w-96 h-96 rounded-full bg-cyber-purple/10 blur-[150px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center z-10 py-10">
        
        {/* Left Side: Call to Actions & Features */}
        <div className="lg:col-span-6 flex flex-col space-y-6 text-left">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-cyber-purple/20 to-cyber-blue/20 px-3.5 py-1.5 rounded-full border border-cyber-blue/30 w-fit"
          >
            <Gamepad2 className="text-cyber-blue" size={16} />
            <span className="text-xs font-bold text-cyber-blue uppercase tracking-widest">Version 2.0.6 Reloaded</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-6xl font-extrabold uppercase tracking-tight leading-[1.05]"
          >
            Level Up Your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-blue to-cyber-purple neon-text-blue">
              Productivity
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-gray-300 max-w-lg leading-relaxed"
          >
            Turn your daily grind into epic missions. Earn XP, rank up your character, maintain streak multipliers, unlock chests, and let AI analyze your tactical efficiency.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 pt-2"
          >
            <Link 
              href="/register" 
              className="px-8 py-3.5 cyber-button flex items-center justify-center space-x-2 font-bold group cursor-pointer text-center"
            >
              <span>Begin Tutorial</span>
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link 
              href="/login" 
              className="px-8 py-3.5 glass-card border-white/10 hover:border-cyber-purple flex items-center justify-center space-x-2 text-white font-bold tracking-wide uppercase transition-all duration-200 text-center cursor-pointer"
            >
              <span>Resume Session</span>
            </Link>
          </motion.div>

          {/* Features Grid Icons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="grid grid-cols-2 gap-4 pt-6 max-w-md"
          >
            <div className="flex items-start space-x-2.5">
              <div className="p-2 rounded bg-cyber-blue/10 border border-cyber-blue/20">
                <Flame className="text-orange-500" size={16} />
              </div>
              <div>
                <h3 className="text-sm font-semibold uppercase text-slate-100">Streak Combo</h3>
                <p className="text-xs text-gray-400">Increase score multipliers daily.</p>
              </div>
            </div>
            <div className="flex items-start space-x-2.5">
              <div className="p-2 rounded bg-cyber-purple/10 border border-cyber-purple/20">
                <Trophy className="text-cyber-purple" size={16} />
              </div>
              <div>
                <h3 className="text-sm font-semibold uppercase text-slate-100">Badge Loot</h3>
                <p className="text-xs text-gray-400">Claim achievements & boosters.</p>
              </div>
            </div>
            <div className="flex items-start space-x-2.5">
              <div className="p-2 rounded bg-cyber-green/10 border border-cyber-green/20">
                <BrainCircuit className="text-cyber-green" size={16} />
              </div>
              <div>
                <h3 className="text-sm font-semibold uppercase text-slate-100">Tactical AI</h3>
                <p className="text-xs text-gray-400">Data-driven performance coaching.</p>
              </div>
            </div>
            <div className="flex items-start space-x-2.5">
              <div className="p-2 rounded bg-yellow-500/10 border border-yellow-500/20">
                <Sparkles className="text-yellow-400" size={16} />
              </div>
              <div>
                <h3 className="text-sm font-semibold uppercase text-slate-100">Smart Timers</h3>
                <p className="text-xs text-gray-400">Overtime countdowns & drops.</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Floating Interactive Mockup Demo Dashboard */}
        <div className="lg:col-span-6 flex justify-center items-center w-full">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-md glass-card-purple border-[rgba(189,0,255,0.25)] p-6 flex flex-col space-y-5 select-none"
          >
            {/* Mock Header Profile */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full border border-cyber-purple bg-gradient-to-b from-slate-700 to-slate-900 flex items-center justify-center font-bold text-cyber-purple">
                  DEMO
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider">Recruit_Aarya</h4>
                  <div className="flex items-center space-x-1">
                    <span className="text-[10px] bg-cyber-purple/20 text-cyber-purple font-bold px-1 rounded">LVL {demoLevel}</span>
                    <span className="text-[10px] text-gray-400 uppercase">Productive Ranger</span>
                  </div>
                </div>
              </div>
              
              {/* Stats pill */}
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-0.5 text-xs text-orange-400 font-bold bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
                  <Flame size={12} className="fill-orange-400" />
                  <span>{demoStreak}d</span>
                </div>
                <div className="flex items-center space-x-0.5 text-xs text-yellow-400 font-bold bg-yellow-500/10 px-2 py-0.5 rounded-full border border-yellow-500/20">
                  <span className="text-[10px]">💰</span>
                  <span>{demoCoins}</span>
                </div>
              </div>
            </div>

            {/* XP progress bar */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 uppercase tracking-widest text-[10px]">XP MULTIPLIER</span>
                <span className="text-cyber-purple font-semibold">{demoXp} / 400 XP</span>
              </div>
              <div className="w-full h-2 rounded bg-slate-950 overflow-hidden border border-white/5">
                <motion.div 
                  className="h-full bg-gradient-to-r from-cyber-purple to-cyber-blue"
                  animate={{ width: `${(demoXp / 400) * 100}%` }}
                  transition={{ type: 'spring', stiffness: 60 }}
                />
              </div>
            </div>

            {/* Daily Mission Board */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-gray-300 uppercase tracking-widest">TACTICAL MISSIONS</span>
                <span className="text-[10px] text-gray-500">CLICK TO CLAIM REWARD</span>
              </div>
              
              <div className="flex flex-col space-y-2.5">
                {demoTasks.map((task) => (
                  <div 
                    key={task.id}
                    className={`p-3 rounded-lg border transition-all duration-300 flex items-center justify-between ${
                      task.completed 
                        ? 'bg-slate-950/40 border-cyber-green/20 opacity-60' 
                        : 'bg-slate-900/40 border-white/5 hover:border-cyber-purple/40 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-start space-x-2.5">
                      <button 
                        onClick={() => handleDemoComplete(task.id)}
                        disabled={task.completed}
                        className={`mt-0.5 w-4.5 h-4.5 rounded flex items-center justify-center transition-all ${
                          task.completed 
                            ? 'bg-cyber-green text-black border border-cyber-green' 
                            : 'border border-cyber-purple hover:bg-cyber-purple/10 cursor-pointer'
                        }`}
                      >
                        {task.completed && <CheckCircle size={12} className="stroke-[3]" />}
                      </button>
                      <div>
                        <h5 className={`text-xs font-semibold ${task.completed ? 'line-through text-gray-500' : 'text-slate-200'}`}>
                          {task.title}
                        </h5>
                        <div className="flex items-center space-x-1.5 mt-1">
                          <span className={`text-[9px] font-bold px-1 rounded-sm uppercase ${
                            task.priority === 'Critical' ? 'bg-red-500/20 text-red-400' :
                            task.priority === 'High' ? 'bg-orange-500/20 text-orange-400' :
                            'bg-blue-500/20 text-blue-400'
                          }`}>
                            {task.priority}
                          </span>
                          <span className="text-[9px] text-gray-500">Reward: +{task.xp} XP</span>
                        </div>
                      </div>
                    </div>
                    
                    {!task.completed && (
                      <button 
                        onClick={() => handleDemoComplete(task.id)}
                        className="text-[9px] bg-cyber-purple text-black font-bold px-2 py-1 rounded tracking-wider uppercase hover:bg-cyber-blue transition-all cursor-pointer flex items-center space-x-0.5"
                      >
                        <Play size={8} className="fill-black" />
                        <span>GO</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Motivational message preview */}
            <div className="bg-slate-950/50 p-3 rounded-lg border border-white/5 text-[11px] text-center text-gray-400 italic">
              "Discipline is choosing what you want most over what you want now."
            </div>
          </motion.div>
        </div>

      </div>
    </div>
  );
}

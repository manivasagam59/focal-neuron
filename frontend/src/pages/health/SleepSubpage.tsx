import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Moon, Clock, Award, Star, Compass, Info, Plus, ChevronLeft,
  Calendar, Zap, RefreshCw, BarChart2, ShieldAlert
} from 'lucide-react';
import type { SleepEntry } from '../../types/healthTypes';

interface SleepSubpageProps {
  sleepEntries: SleepEntry[];
  onLogSleep: (hours: number, quality: 'Restless' | 'Good' | 'Deep', bedtime: string, wakeup: string) => void;
  setCurrentTab: (tab: string) => void;
}

export const SleepSubpage: React.FC<SleepSubpageProps> = ({
  sleepEntries,
  onLogSleep,
  setCurrentTab
}) => {
  const [hours, setHours] = useState<number>(7.5);
  const [quality, setQuality] = useState<'Restless' | 'Good' | 'Deep'>('Good');
  const [bedtime, setBedtime] = useState<string>('22:30');
  const [wakeup, setWakeup] = useState<string>('06:00');

  // Math aggregates
  const total = sleepEntries.reduce((sum, e) => sum + e.hours, 0);
  const average = sleepEntries.length > 0 ? Math.round((total / sleepEntries.length) * 10) / 10 : 0;
  const goodRatio = sleepEntries.length > 0 
    ? Math.round((sleepEntries.filter(e => e.quality !== 'Restless').length / sleepEntries.length) * 100)
    : 0;

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    onLogSleep(hours, quality, bedtime, wakeup);
  };

  return (
    <div className="space-y-6">
      
      {/* Sticky top back-nav */}
      <div className="flex items-center justify-between pb-3 border-b border-[#1e1f20]">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setCurrentTab('dashboard')}
            className="p-2 hover:bg-[#18191c] rounded-xl text-gray-400 hover:text-white transition-all cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <div>
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <Moon size={18} className="text-indigo-400 shrink-0" />
              <span>Sleep Stages & Circadian Rhythm</span>
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">Optimize restorative rest and sleep continuity</p>
          </div>
        </div>
        <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-xl">
          Optimal Zone: 7-9 hrs
        </span>
      </div>

      {/* Overview stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Average Sleep</span>
            <p className="text-xl font-bold text-white mt-1.5">{average} hrs/night</p>
            <span className="text-[9px] text-emerald-400 font-bold block mt-1">↑ 12% improvement this week</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
            <Clock size={16} />
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Restorative Ratio</span>
            <p className="text-xl font-bold text-indigo-400 mt-1.5">{goodRatio}% Excellent</p>
            <span className="text-[9px] text-gray-500 font-medium block mt-1">Standard target: &gt;80%</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
            <Award size={16} />
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Sleep Score Grade</span>
            <p className="text-xl font-bold text-emerald-400 mt-1.5">Deep Restoration</p>
            <span className="text-[9px] text-gray-500 font-semibold block mt-1">Average bedtime delayed by 40 mins</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <Star size={16} />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sleep Stages Area Chart (Simulated) */}
        <div className="lg:col-span-2 bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Sleep Stages Analysis (Concentric timeline)</h3>
              <p className="text-[9px] text-gray-500 mt-0.5">Core cycles recorded during last sleep cycle</p>
            </div>
            <div className="flex gap-2 text-[8px] font-black uppercase select-none">
              <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded">Deep (22%)</span>
              <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded">REM (18%)</span>
              <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded">Light (52%)</span>
            </div>
          </div>

          {/* SVG Sleep stages area chart */}
          <div className="relative w-full py-2">
            <svg viewBox="0 0 500 130" className="w-full h-auto overflow-visible select-none">
              <defs>
                <linearGradient id="sleepStagesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Timeline fluctuations */}
              <path d="M 20 110 L 40 80 L 80 100 L 120 40 L 160 90 L 200 30 L 240 100 L 280 80 L 320 20 L 360 90 L 400 60 L 440 100 L 480 110" fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 20 110 L 40 80 L 80 100 L 120 40 L 160 90 L 200 30 L 240 100 L 280 80 L 320 20 L 360 90 L 400 60 L 440 100 L 480 110 L 480 120 L 20 120 Z" fill="url(#sleepStagesGrad)" />
              
              {/* Threshold levels lines */}
              <line x1="20" y1="30" x2="480" y2="30" stroke="#222225" strokeDasharray="3 3" />
              <text x="484" y="32" fill="#6b7280" fontSize="7" fontWeight="bold">REM</text>

              <line x1="20" y1="60" x2="480" y2="60" stroke="#222225" strokeDasharray="3 3" />
              <text x="484" y="62" fill="#6b7280" fontSize="7" fontWeight="bold">Light</text>

              <line x1="20" y1="90" x2="480" y2="90" stroke="#222225" strokeDasharray="3 3" />
              <text x="484" y="92" fill="#6b7280" fontSize="7" fontWeight="bold">Deep</text>

              {/* Bottom markers */}
              <text x="20" y="128" fill="#6b7280" fontSize="8" font-bold="true">22:30</text>
              <text x="140" y="128" fill="#6b7280" fontSize="8" font-bold="true">01:00</text>
              <text x="260" y="128" fill="#6b7280" fontSize="8" font-bold="true">03:30</text>
              <text x="380" y="128" fill="#6b7280" fontSize="8" font-bold="true">05:00</text>
              <text x="480" y="128" fill="#6b7280" fontSize="8" font-bold="true">06:00</text>
            </svg>
          </div>

          <div className="bg-[#18191c] border border-[#222225] rounded-2xl p-4 flex gap-3.5 items-start">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 shrink-0">
              <Info size={16} />
            </div>
            <div className="text-xs leading-relaxed text-gray-400">
              <strong>Circadian Continuity</strong>: Deep sleep occurred predominantly in the first half of your sleep cycle. Sleep efficiency is at <strong>92%</strong>, suggesting high restoration levels.
            </div>
          </div>
        </div>

        {/* Dynamic Logging Widget */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4">
          <div className="pb-2 border-b border-[#1e1f20]">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Plus size={14} className="text-indigo-400" />
              <span>Record Last Night's Logs</span>
            </h3>
            <p className="text-[9px] text-gray-500 mt-0.5">Logs cycle standard calendar days</p>
          </div>

          <form onSubmit={handleLog} className="space-y-4">
            {/* Hours Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-gray-400">Hours Slept</span>
                <span className="text-indigo-400 font-extrabold">{hours} hrs</span>
              </div>
              <input 
                type="range" 
                min="4" 
                max="12" 
                step="0.5"
                value={hours}
                onChange={e => setHours(Number(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-[#222225] rounded-full appearance-none"
              />
            </div>

            {/* Quality selection grid */}
            <div className="space-y-1.5">
              <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Rest Quality</span>
              <div className="grid grid-cols-3 bg-[#121318] p-1 border border-[#2b2c2f] rounded-xl gap-1">
                {(['Restless', 'Good', 'Deep'] as const).map(q => {
                  const isSel = quality === q;
                  return (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuality(q)}
                      className={`py-1.5 text-[9px] font-black rounded-lg cursor-pointer transition-all ${
                        isSel
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-gray-500 hover:text-white'
                      }`}
                    >
                      {q}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bedtime and Wakeup inputs */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-400 uppercase tracking-wider">Bedtime</span>
                <input 
                  type="time" 
                  value={bedtime}
                  onChange={e => setBedtime(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-400 uppercase tracking-wider">Wakeup</span>
                <input 
                  type="time" 
                  value={wakeup}
                  onChange={e => setWakeup(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md active:scale-95 text-center shrink-0"
            >
              Log Sleep Session
            </button>
          </form>
        </div>

      </div>

      {/* Weekly Sleep Consistency Grid heatmap */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Calendar size={14} className="text-indigo-400" />
            <span>Weekly Sleep Heatmap & Quality Matrix</span>
          </h3>
          <p className="text-[9px] text-gray-500 mt-0.5">Circadian alignment indicator dashboard</p>
        </div>

        <div className="grid grid-cols-7 gap-2.5 text-center">
          {sleepEntries.map((entry, index) => {
            const colors = {
              Deep: 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400',
              Good: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
              Restless: 'bg-rose-500/10 border-rose-500/20 text-rose-400'
            };
            return (
              <div key={entry.id} className={`p-3 border rounded-xl flex flex-col justify-between items-center h-24 ${colors[entry.quality] || 'bg-gray-500/10'}`}>
                <span className="text-[9px] font-black uppercase text-gray-500">{entry.day}</span>
                <div className="leading-tight text-center my-auto">
                  <span className="text-sm font-black text-white block">{entry.hours}h</span>
                  <span className="text-[8px] font-bold block mt-0.5 uppercase tracking-wider truncate w-14 text-center">{entry.quality}</span>
                </div>
                <div className="text-[8px] text-gray-500 font-bold leading-none">{entry.wakeup}</div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

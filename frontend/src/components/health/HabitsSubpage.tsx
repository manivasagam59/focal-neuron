import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, Plus, RotateCcw, ChevronLeft, Check, Award,
  Calendar, Clock, Info, ShieldAlert, Sparkles, Star,
  Droplet, Moon, Dumbbell, Brain, Pill
} from 'lucide-react';
import type { HabitDef } from '../../types/healthTypes';

interface HabitsSubpageProps {
  habits: HabitDef[];
  onToggleHabit: (id: string) => void;
  onAddHabit: (name: string, iconName: string) => void;
  setCurrentTab: (tab: string) => void;
}

export const HabitsSubpage: React.FC<HabitsSubpageProps> = ({
  habits,
  onToggleHabit,
  onAddHabit,
  setCurrentTab
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('droplet');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    onAddHabit(name, icon);
    setName('');
    setIsAdding(false);
  };

  // Calculations
  const completedToday = habits.filter(h => h.isCompletedToday).length;
  const pct = habits.length > 0 ? Math.round((completedToday / habits.length) * 100) : 0;

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-6">
      
      {/* Sticky top navigation bar */}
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
              <Flame size={18} className="text-orange-500 shrink-0 animate-pulse" />
              <span>Habit Streaks & Consistency OS</span>
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">Build structural neuro-circuit streaks through daily checkboxes</p>
          </div>
        </div>
        <button 
          onClick={() => setIsAdding(prev => !prev)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all active:scale-95 shadow-lg shrink-0"
        >
          <Plus size={14} />
          <span>Establish Habit</span>
        </button>
      </div>

      {/* Habit streaker cockpit statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Daily Completion</span>
            <p className="text-xl font-bold text-white mt-1.5">{completedToday} / {habits.length} Habits</p>
            <span className="text-[9px] text-orange-400 font-bold block mt-1">{pct}% Compliance achieved today</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 shrink-0">
            <Award size={16} />
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Top Streak</span>
            <p className="text-xl font-bold text-white mt-1.5 flex items-center gap-1.5">18 Days Active <Flame size={14} className="text-orange-500 fill-orange-500/20" /></p>
            <span className="text-[9px] text-gray-500 font-medium block mt-1">Stretching continuity</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
            <Flame size={16} />
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Somatic Consistency</span>
            <p className="text-xl font-bold text-emerald-400 mt-1.5">88% Weekly Ratio</p>
            <span className="text-[9px] text-gray-500 font-semibold block mt-1">Excellent neuro-recovery rate</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <Star size={16} />
          </div>
        </div>

      </div>

      {/* Habit establish form overlay */}
      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-xl space-y-4"
          >
            <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Plus size={14} className="text-orange-500" />
                <span>Establish Habit Checklist</span>
              </h3>
              <button onClick={() => setIsAdding(false)} className="text-xs text-gray-500 hover:text-white cursor-pointer">Close</button>
            </div>

            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="md:col-span-2 space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Habit Description</span>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. 15 mins Stretching Routine"
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-orange-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Select Symbol</span>
                <select 
                  value={icon}
                  onChange={e => setIcon(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-orange-500 rounded-xl px-2 py-2 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="droplet">Water Glass</option>
                  <option value="moon">Bedtime target</option>
                  <option value="dumbbell">Gym Workout</option>
                  <option value="brain">Meditation</option>
                  <option value="pill">Supplements</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow active:scale-95 text-center shrink-0"
              >
                Establish Habit
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Habit card decks with glows and weekly consistency grid checklists */}
      <div className="space-y-4">
        {habits.map(h => {
          const isComp = h.isCompletedToday;
          return (
            <div 
              key={h.id} 
              className={`bg-[#131314] border rounded-3xl p-5 shadow-xl transition-all flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                isComp 
                  ? 'border-orange-500/20 shadow-[0_0_12px_rgba(249,115,22,0.08)] bg-orange-500/[0.01]' 
                  : 'border-[#2b2c2f] hover:border-[#3c4043]'
              }`}
            >
              {/* Left habit descriptions */}
              <div className="flex items-center gap-4 min-w-0 md:w-1/3">
                <div 
                  onClick={() => onToggleHabit(h.id)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border cursor-pointer select-none transition-all ${
                    isComp 
                      ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/20' 
                      : 'bg-[#18191c] border-[#2b2c2f] hover:border-orange-500 text-gray-500 hover:text-white'
                  }`}
                >
                  {isComp ? <Check size={18} className="stroke-[3]" /> : <Star size={16} />}
                </div>

                <div className="min-w-0 leading-tight">
                  <h4 className={`text-sm font-extrabold truncate ${isComp ? 'text-gray-500 line-through' : 'text-white'}`}>
                    {h.name}
                  </h4>
                  <div className="flex items-center gap-2 mt-1.5 text-[9px] text-gray-500 font-bold select-none">
                    <span className="text-orange-400 flex items-center gap-1">
                      <Flame size={10} className="fill-orange-500/20" /> {h.streak} Day streak
                    </span>
                    <span>•</span>
                    <span>100% Consistent</span>
                  </div>
                </div>
              </div>

              {/* Weekly consistency checkbox timeline (7 columns Mon-Sun) */}
              <div className="flex-1 max-w-md flex justify-between items-center bg-[#18191c] border border-[#222225] rounded-2xl p-2 px-3">
                {weekDays.map((day, dIdx) => {
                  const comp = dIdx < 5; // simulated history checkmarks for Mon-Fri
                  return (
                    <div key={day} className="flex flex-col items-center gap-1.5 select-none text-center">
                      <span className="text-[8px] font-bold text-gray-500 uppercase">{day}</span>
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center text-[10px] ${
                        comp 
                          ? 'bg-orange-500/10 border-orange-500/30 text-orange-400 font-bold shadow-inner' 
                          : 'border-[#2b2c2f] text-transparent'
                      }`}>
                        {comp && '✓'}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Status information */}
              <div className="text-right leading-tight select-none font-bold shrink-0 md:w-32 hidden md:block">
                <span className={`text-xs block ${isComp ? 'text-orange-400 animate-pulse' : 'text-gray-500'}`}>
                  {isComp ? 'Logged Today' : 'Pending Log'}
                </span>
                <span className="text-[8px] text-gray-500 block mt-1 uppercase tracking-widest font-black">Streak target: 30d</span>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};

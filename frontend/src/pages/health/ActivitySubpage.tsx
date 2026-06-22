import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Dumbbell, Plus, RotateCcw, Target, ChevronLeft, Flame,
  Clock, Footprints, Info, Calendar, Award, Trash2
} from 'lucide-react';
import type { ActivityLog } from '../../types/healthTypes';

interface ActivitySubpageProps {
  activityLogs: ActivityLog[];
  onLogActivity: (name: string, type: 'Cardio' | 'Strength' | 'Flexibility' | 'Other', dur: number, cal: number, steps?: number) => void;
  setCurrentTab: (tab: string) => void;
}

export const ActivitySubpage: React.FC<ActivitySubpageProps> = ({
  activityLogs,
  onLogActivity,
  setCurrentTab
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<'Cardio' | 'Strength' | 'Flexibility' | 'Other'>('Cardio');
  const [duration, setDuration] = useState<number>(30);
  const [calories, setCalories] = useState<number>(200);
  const [steps, setSteps] = useState<string>('5000');

  // Daily Targets
  const targetCalories = 600;
  const targetSteps = 10000;
  const targetMinutes = 60;

  // Daily Aggregations
  const totals = useMemo(() => {
    return activityLogs.reduce(
      (acc, log) => {
        acc.calories += log.caloriesBurned;
        acc.minutes += log.duration;
        acc.steps += log.steps || 0;
        return acc;
      },
      { calories: 0, minutes: 0, steps: 0 }
    );
  }, [activityLogs]);

  // Rings calculations percentages
  const pctCal = Math.min(100, Math.round((totals.calories / targetCalories) * 100));
  const pctSteps = Math.min(100, Math.round((totals.steps / targetSteps) * 100));
  const pctMin = Math.min(100, Math.round((totals.minutes / targetMinutes) * 100));

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    onLogActivity(name, type, duration, calories, steps ? Number(steps) : undefined);
    setName('');
    setIsAdding(false);
  };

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
              <Dumbbell size={18} className="text-emerald-400 shrink-0" />
              <span>Somatic Activity Rings & Tracker</span>
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">Quantify training density and step outputs</p>
          </div>
        </div>
        <button 
          onClick={() => setIsAdding(prev => !prev)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all active:scale-95 shadow-lg shrink-0"
        >
          <Plus size={14} />
          <span>Log Workout</span>
        </button>
      </div>

      {/* Grid: Activity Rings & Progression */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Concentric Activity Rings SVG Widget */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl flex flex-col items-center justify-between h-80">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 w-full text-left">Activity Rings (Wearable HUD)</span>
          
          <div className="w-36 h-36 relative flex items-center justify-center my-2">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Outer Ring: Calories (Red/Orange) */}
              <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1c1d21" strokeWidth="6.5" />
              <motion.circle 
                cx="50" cy="50" r="40" fill="transparent" stroke="#f43f5e" strokeWidth="6.5" 
                strokeDasharray="251.2"
                initial={{ strokeDashoffset: 251.2 }}
                animate={{ strokeDashoffset: 251.2 - (251.2 * pctCal) / 100 }}
                transition={{ duration: 1.0 }}
                strokeLinecap="round"
              />

              {/* Middle Ring: Steps (Blue/Cyan) */}
              <circle cx="50" cy="50" r="32" fill="transparent" stroke="#1c1d21" strokeWidth="6.5" />
              <motion.circle 
                cx="50" cy="50" r="32" fill="transparent" stroke="#06b6d4" strokeWidth="6.5" 
                strokeDasharray="201.1"
                initial={{ strokeDashoffset: 201.1 }}
                animate={{ strokeDashoffset: 201.1 - (201.1 * pctSteps) / 100 }}
                transition={{ duration: 1.0, delay: 0.15 }}
                strokeLinecap="round"
              />

              {/* Inner Ring: Active Minutes (Green/Emerald) */}
              <circle cx="50" cy="50" r="24" fill="transparent" stroke="#1c1d21" strokeWidth="6.5" />
              <motion.circle 
                cx="50" cy="50" r="24" fill="transparent" stroke="#10b981" strokeWidth="6.5" 
                strokeDasharray="150.8"
                initial={{ strokeDashoffset: 150.8 }}
                animate={{ strokeDashoffset: 150.8 - (150.8 * pctMin) / 100 }}
                transition={{ duration: 1.0, delay: 0.3 }}
                strokeLinecap="round"
              />
            </svg>

            <div className="absolute inset-0 flex items-center justify-center leading-none">
              <Dumbbell size={18} className="text-emerald-400 shrink-0" />
            </div>
          </div>

          <div className="w-full flex justify-between items-center text-[8px] font-black uppercase text-center border-t border-[#1e1f20] pt-1.5 select-none">
            <span className="text-rose-400">Burned: {pctCal}%</span>
            <span className="text-cyan-400">Steps: {pctSteps}%</span>
            <span className="text-emerald-400">Minutes: {pctMin}%</span>
          </div>
        </div>

        {/* Detailed logs progress indicators cards */}
        <div className="lg:col-span-2 bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 shadow-xl space-y-4 flex flex-col justify-between h-80">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Activity KPI progression</span>
          
          <div className="space-y-4">
            {/* Calories Burned card */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-rose-400 font-bold">
                  <Flame size={12} />
                  <span>Calories Burned</span>
                </div>
                <span className="text-white font-black">{totals.calories} kcal <span className="text-gray-500">/ {targetCalories} kcal</span></span>
              </div>
              <div className="h-2 bg-[#222225] rounded-full overflow-hidden">
                <div className="h-full bg-rose-500" style={{ width: `${pctCal}%` }} />
              </div>
            </div>

            {/* Steps card */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
                  <Footprints size={12} />
                  <span>Steps Taken</span>
                </div>
                <span className="text-white font-black">{totals.steps} <span className="text-gray-500">/ {targetSteps}</span></span>
              </div>
              <div className="h-2 bg-[#222225] rounded-full overflow-hidden">
                <div className="h-full bg-cyan-500" style={{ width: `${pctSteps}%` }} />
              </div>
            </div>

            {/* Active minutes card */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <Clock size={12} />
                  <span>Active Minutes</span>
                </div>
                <span className="text-white font-black">{totals.minutes} mins <span className="text-gray-500">/ {targetMinutes} mins</span></span>
              </div>
              <div className="h-2 bg-[#222225] rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${pctMin}%` }} />
              </div>
            </div>
          </div>

          <div className="bg-[#18191c] p-2.5 rounded-xl border border-[#222225] flex gap-2 items-start select-none">
            <Info size={14} className="text-emerald-400 shrink-0 mt-0.5" />
            <span className="text-[9px] text-gray-500 leading-relaxed font-semibold">
              Aerobic exercise improves cardiac elasticity and micro-capillary density. Aim for 30 minutes of elevated heart rates daily.
            </span>
          </div>
        </div>

      </div>

      {/* Interactive Workout logging form overlay */}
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
                <Plus size={14} className="text-emerald-400" />
                <span>Record Somatic Exercise Logs</span>
              </h3>
              <button onClick={() => setIsAdding(false)} className="text-xs text-gray-500 hover:text-white cursor-pointer">Close</button>
            </div>

            <form onSubmit={handleLog} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
              <div className="md:col-span-2 space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Exercise Name</span>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Strength Pull Workout"
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Exercise Type</span>
                <select 
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-2 py-2 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="Cardio">Cardio</option>
                  <option value="Strength">Strength Training</option>
                  <option value="Flexibility">Flexibility / Yoga</option>
                  <option value="Other">Other Category</option>
                </select>
              </div>

              <div className="grid grid-cols-3 md:col-span-2 gap-2">
                <div className="space-y-1.5">
                  <span className="block text-[8px] font-bold text-gray-500 uppercase text-center">Mins</span>
                  <input type="number" value={duration} onChange={e => setDuration(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg text-center text-xs font-bold text-white py-1.5" />
                </div>
                <div className="space-y-1.5">
                  <span className="block text-[8px] font-bold text-gray-500 uppercase text-center">Calories</span>
                  <input type="number" value={calories} onChange={e => setCalories(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg text-center text-xs font-bold text-white py-1.5" />
                </div>
                <div className="space-y-1.5">
                  <span className="block text-[8px] font-bold text-gray-500 uppercase text-center">Steps</span>
                  <input type="text" value={steps} onChange={e => setSteps(e.target.value)} className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg text-center text-xs font-bold text-white py-1.5" />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow active:scale-95 text-center shrink-0"
              >
                Log Workout
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chronological timelines workout list */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Chronological Somatic Exercise Timeline</h3>
        
        <div className="space-y-2">
          {activityLogs.length === 0 ? (
            <p className="text-center py-8 text-xs text-gray-500">No somatic exercises logged today.</p>
          ) : (
            activityLogs.map(a => {
              const typesColors = {
                Cardio: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
                Strength: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
                Flexibility: 'bg-teal-500/10 border-teal-500/20 text-teal-400',
                Other: 'bg-blue-500/10 border-blue-500/20 text-blue-400'
              };

              return (
                <div key={a.id} className="p-3.5 bg-[#18191c]/80 border border-[#222225] rounded-2xl flex items-center justify-between gap-4 text-xs">
                  
                  {/* Category icon and title */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${typesColors[a.type] || 'bg-gray-500/10'}`}>
                      <Dumbbell size={14} />
                    </div>
                    <div className="min-w-0 leading-tight">
                      <p className="font-bold text-white truncate">{a.name}</p>
                      <div className="flex items-center gap-2 mt-1 font-bold text-[9px] text-gray-500 uppercase tracking-widest flex-wrap">
                        <span>{a.type}</span>
                        <span>•</span>
                        <span>{a.date}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right stats indicators */}
                  <div className="text-right leading-tight select-none font-bold shrink-0">
                    <span className="text-white text-sm block">-{a.caloriesBurned} kcal</span>
                    <span className="text-[9px] text-gray-500 block mt-0.5">{a.duration} mins {a.steps ? `• ${a.steps} steps` : ''}</span>
                  </div>

                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
};

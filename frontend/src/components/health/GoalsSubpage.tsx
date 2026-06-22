import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, Plus, RotateCcw, ChevronLeft, Award, Calendar,
  Clock, Info, ChevronRight, CheckCircle2, TrendingUp, Sparkles
} from 'lucide-react';
import type { HealthGoal } from '../../types/healthTypes';

interface GoalsSubpageProps {
  goals: HealthGoal[];
  onAddGoal: (type: any, target: number, current: number, deadline: string, unit: string) => void;
  setCurrentTab: (tab: string) => void;
}

export const GoalsSubpage: React.FC<GoalsSubpageProps> = ({
  goals,
  onAddGoal,
  setCurrentTab
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [type, setType] = useState<any>('Weight loss');
  const [target, setTarget] = useState<number>(70);
  const [current, setCurrent] = useState<number>(72.5);
  const [deadline, setDeadline] = useState<string>('2026-06-30');
  const [unit, setUnit] = useState<string>('kg');

  const handleTypeChange = (t: string) => {
    setType(t as any);
    if (t === 'Weight loss' || t === 'Muscle gain') {
      setUnit('kg');
      setTarget(70);
      setCurrent(72.5);
    } else if (t === 'Hydration') {
      setUnit('ml');
      setTarget(2500);
      setCurrent(2000);
    } else if (t === 'Sleep') {
      setUnit('hrs');
      setTarget(8);
      setCurrent(7.2);
    } else if (t === 'Calories') {
      setUnit('kcal');
      setTarget(2200);
      setCurrent(1800);
    } else {
      setUnit('days/week');
      setTarget(5);
      setCurrent(3);
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    onAddGoal(type, target, current, deadline, unit);
    setIsAdding(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Back sticky top bar */}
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
              <Target size={18} className="text-rose-400 shrink-0" />
              <span>Wellness Goals Center</span>
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">Define milestones and estimate target completion cycles</p>
          </div>
        </div>
        <button 
          onClick={() => setIsAdding(prev => !prev)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all active:scale-95 shadow-lg shrink-0"
        >
          <Plus size={14} />
          <span>New Target Goal</span>
        </button>
      </div>

      {/* Grid: Goals Circles Progress */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {goals.slice(0, 3).map(g => {
          const pct = Math.min(100, Math.round((g.current / g.target) * 100)) || 50;
          return (
            <div key={g.id} className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-xl flex flex-col items-center justify-between h-64 text-center">
              <div className="flex justify-between items-center w-full pb-1.5 border-b border-[#1e1f20]/60">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-rose-400">{g.type}</span>
                <Award size={14} className="text-gray-500" />
              </div>

              <div className="w-24 h-24 relative flex items-center justify-center my-3">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1c1d21" strokeWidth="5.5" />
                  <motion.circle 
                    cx="50" cy="50" r="40" fill="transparent" stroke="#f43f5e" strokeWidth="6.5" 
                    strokeDasharray="251.2"
                    initial={{ strokeDashoffset: 251.2 }}
                    animate={{ strokeDashoffset: 251.2 - (251.2 * pct) / 100 }}
                    transition={{ duration: 0.8 }}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                  <span className="text-lg font-black text-white">{pct}%</span>
                  <span className="text-[7px] text-gray-500 font-bold uppercase tracking-wider mt-1">target</span>
                </div>
              </div>

              <div className="w-full text-xs font-bold select-none leading-tight border-t border-[#1e1f20]/60 pt-2 flex justify-between">
                <div className="text-left">
                  <span className="text-[8px] text-gray-500 block uppercase">Current</span>
                  <span className="text-white block mt-0.5">{g.current} {g.unit}</span>
                </div>
                <div className="text-right">
                  <span className="text-[8px] text-gray-500 block uppercase">Deadline</span>
                  <span className="text-gray-400 block mt-0.5">{g.deadline}</span>
                </div>
              </div>
            </div>
          );
        })}

      </div>

      {/* Goal Logger form overlay */}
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
                <Plus size={14} className="text-rose-400" />
                <span>Establish Performance Goal</span>
              </h3>
              <button onClick={() => setIsAdding(false)} className="text-xs text-gray-500 hover:text-white cursor-pointer">Close</button>
            </div>

            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Goal Category</span>
                <select 
                  value={type}
                  onChange={e => handleTypeChange(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-rose-500 rounded-xl px-2 py-2 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="Weight loss">Weight Loss</option>
                  <option value="Muscle gain">Muscle Gain</option>
                  <option value="Hydration">Daily Hydration</option>
                  <option value="Sleep">Sleep Target</option>
                  <option value="Calories">Calorie Intake</option>
                  <option value="Workout consistency">Workout Continuity</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Current Value ({unit})</span>
                <input type="number" step="0.1" value={current} onChange={e => setCurrent(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none" />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Target Value ({unit})</span>
                <input type="number" step="0.1" value={target} onChange={e => setTarget(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none" />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Deadline</span>
                <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none" required />
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow active:scale-95 text-center shrink-0"
              >
                Log Target Goal
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Target checklists and milestones */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Active Goals Checklist & Timelines</h3>
        
        <div className="space-y-3">
          {goals.map(g => {
            const isCompleted = g.current >= g.target;
            const diff = Math.round(Math.abs(g.target - g.current) * 10) / 10;
            return (
              <div key={g.id} className="p-4 bg-[#18191c]/80 border border-[#222225] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                
                {/* Information */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${isCompleted ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                    <Target size={14} />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <p className="font-bold text-white text-sm uppercase tracking-wide">{g.type}</p>
                    <p className="text-[9px] text-gray-500 mt-1 uppercase font-extrabold tracking-wider">Target: {g.target} {g.unit} • Deadline: {g.deadline}</p>
                  </div>
                </div>

                {/* Progress bar timeline */}
                <div className="flex items-center gap-4 flex-1 max-w-sm">
                  <div className="flex-1 h-2 bg-[#222225] rounded-full overflow-hidden">
                    <div className="h-full bg-rose-500" style={{ width: `${Math.min(100, (g.current / g.target) * 100)}%` }} />
                  </div>
                  <span className="font-black text-white shrink-0">{g.current} / {g.target} {g.unit}</span>
                </div>

                {/* Calculated estimation */}
                <div className="text-right leading-tight select-none shrink-0">
                  <span className={`text-xs font-black block ${isCompleted ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {isCompleted ? 'Target Achieved! 🎉' : `${diff} ${g.unit} to target`}
                  </span>
                  <span className="text-[9px] text-gray-500 block mt-0.5 font-bold">Estimated Completion: {deadline}</span>
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

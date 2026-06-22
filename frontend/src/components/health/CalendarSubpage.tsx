import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, ChevronLeft, ChevronRight, Clock, Award,
  Sparkles, Info, Star, Droplet, Moon, Utensils, Heart
} from 'lucide-react';
import type { SleepEntry } from '../../types/healthTypes';

interface CalendarSubpageProps {
  sleepEntries: SleepEntry[];
  waterLogsQuantity: number; // total logged today
  mealLogsQuantity: number;  // total logged today
  setCurrentTab: (tab: string) => void;
}

export const CalendarSubpage: React.FC<CalendarSubpageProps> = ({
  sleepEntries,
  waterLogsQuantity,
  mealLogsQuantity,
  setCurrentTab
}) => {
  const [activeDate, setActiveDate] = useState(new Date());
  const [hoverDay, setHoverDay] = useState<number | null>(null);

  const currentYear = activeDate.getFullYear();
  const currentMonth = activeDate.getMonth();

  const handlePrevMonth = () => {
    setActiveDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setActiveDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const monthName = activeDate.toLocaleString('default', { month: 'long' });

  // Generate calendar days
  const calendarCells = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    let startOffset = firstDay.getDay() - 1; // Monday as start day (0: Mon, 6: Sun)
    if (startOffset < 0) startOffset = 6;

    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    const cells: (number | null)[] = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      cells.push(d);
    }
    return cells;
  }, [currentYear, currentMonth]);

  // Daily Score Generator Simulator
  const dailyHealthScore = (day: number) => {
    // Generate organic pseudo-random but consistent scores for the days of the month
    const primeVal = (day * 7) % 100;
    if (primeVal > 75) return { score: 92, label: 'Excellent', color: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400', bullet: 'bg-emerald-500' };
    if (primeVal > 45) return { score: 78, label: 'Improving', color: 'bg-blue-500/10 border-blue-500/20 text-blue-400', bullet: 'bg-blue-500' };
    if (primeVal > 25) return { score: 58, label: 'Warning', color: 'bg-amber-500/10 border-amber-500/20 text-amber-400', bullet: 'bg-amber-500' };
    return { score: 42, label: 'Behind Goal', color: 'bg-rose-500/10 border-rose-500/20 text-rose-400', bullet: 'bg-rose-500' };
  };

  return (
    <div className="space-y-6">
      
      {/* Top sticky bar navigation */}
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
              <Calendar size={18} className="text-purple-400 shrink-0" />
              <span>Biometric Heatmap Calendar</span>
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">Heatmap visualization of somatic habits and daily compliance</p>
          </div>
        </div>
      </div>

      {/* Monthly calendar cockpit widgets */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl">
        
        {/* Date controllers selector */}
        <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#1e1f20] select-none">
          <div className="flex items-center gap-1.5">
            <button 
              onClick={handlePrevMonth}
              className="p-1.5 bg-[#18191c] hover:bg-[#222225] border border-[#2b2c2f] hover:border-[#3c4043] rounded-lg text-gray-400 hover:text-white transition-all cursor-pointer shrink-0 active:scale-95"
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              onClick={handleNextMonth}
              className="p-1.5 bg-[#18191c] hover:bg-[#222225] border border-[#2b2c2f] hover:border-[#3c4043] rounded-lg text-gray-400 hover:text-white transition-all cursor-pointer shrink-0 active:scale-95"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <span className="text-base font-extrabold text-white tracking-wide">
            {monthName} {currentYear}
          </span>

          <span className="text-[9px] font-bold text-purple-400 bg-purple-500/10 px-2.5 py-1 rounded-xl border border-purple-500/20 uppercase tracking-wider">
            Heatmap active
          </span>
        </div>

        {/* Day headings grids Mon-Sun */}
        <div className="grid grid-cols-7 text-center text-[9px] font-extrabold uppercase tracking-widest text-gray-500 mb-3 select-none">
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
          <span>Sun</span>
        </div>

        {/* Dynamic Days Grid */}
        <div className="grid grid-cols-7 gap-2.5">
          {calendarCells.map((dayNum, index) => {
            if (!dayNum) {
              return <div key={`empty-${index}`} className="aspect-square bg-transparent border border-transparent rounded-2xl select-none" />;
            }

            const dayScore = dailyHealthScore(dayNum);
            const isToday = new Date().getDate() === dayNum && new Date().getMonth() === currentMonth;

            return (
              <div 
                key={dayNum} 
                onMouseEnter={() => setHoverDay(dayNum)}
                onMouseLeave={() => setHoverDay(null)}
                className={`aspect-square border rounded-2xl p-2 flex flex-col justify-between cursor-pointer transition-all duration-200 relative ${dayScore.color} ${
                  isToday ? 'ring-2 ring-purple-500/60 shadow-[0_0_12px_rgba(168,85,247,0.15)]' : ''
                }`}
              >
                {/* Cell content */}
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-extrabold leading-none ${isToday ? 'text-purple-400' : 'text-gray-400'}`}>{dayNum}</span>
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dayScore.bullet} animate-pulse`} />
                </div>

                <div className="mt-auto select-none leading-none">
                  <span className="text-sm font-black text-white tracking-tight">{dayScore.score}%</span>
                </div>

                {/* Hover detailed tooltip */}
                {hoverDay === dayNum && (
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 bg-[#18191c] border border-[#2b2c2f] rounded-2xl p-3 shadow-2xl z-20 text-[10px] font-semibold text-gray-400 w-44 leading-relaxed flex flex-col gap-1 text-left select-none pointer-events-none">
                    <span className="text-[9px] font-extrabold text-white block uppercase tracking-wide border-b border-[#222225] pb-1">Day {dayNum} compliance</span>
                    <div className="flex items-center justify-between mt-1 text-emerald-400"><span>Daily Score:</span><span className="font-bold">{dayScore.score}% ({dayScore.label})</span></div>
                    <div className="flex items-center justify-between text-indigo-400"><span>Sleep duration:</span><span>7.4 hrs (Good)</span></div>
                    <div className="flex items-center justify-between text-blue-400"><span>Water intake:</span><span>1,750 ml logged</span></div>
                    <div className="flex items-center justify-between text-rose-400"><span>Calories eaten:</span><span>1,900 kcal limit</span></div>
                    <div className="flex items-center justify-between text-orange-400"><span>Habits completed:</span><span>4 / 5 completed</span></div>
                  </div>
                )}

              </div>
            );
          })}
        </div>

      </div>

      {/* Average compliance index */}
      <div className="bg-[#18191c] border border-[#222225] rounded-3xl p-5 flex gap-4 items-start select-none">
        <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 shrink-0 mt-0.5">
          <Heart size={20} />
        </div>
        <div className="text-xs leading-relaxed text-gray-400 space-y-1.5">
          <h4 className="font-extrabold text-white">Heatmap Compliance & Habit Audit Index</h4>
          <p>
            The Monthly Compliance Matrix charts daily biochemical levels against goals. Current month average compliance index stands at <strong className="text-white">82.5%</strong>.
          </p>
          <p className="text-gray-500 font-semibold">Weekly consistency remains robust, with no critical sleep deficits logged.</p>
        </div>
      </div>

    </div>
  );
};

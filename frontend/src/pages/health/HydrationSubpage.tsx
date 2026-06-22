import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Droplet, Plus, RotateCcw, Target, ChevronLeft, Bell,
  Calendar, Info, Volume2, Sparkles, Clock, AlertTriangle
} from 'lucide-react';
import type { WaterLog } from '../../types/healthTypes';

interface HydrationSubpageProps {
  waterLogs: WaterLog[];
  onAddWater: (amount: number) => void;
  onResetWater: () => void;
  setCurrentTab: (tab: string) => void;
}

export const HydrationSubpage: React.FC<HydrationSubpageProps> = ({
  waterLogs,
  onAddWater,
  onResetWater,
  setCurrentTab
}) => {
  const [customVal, setCustomVal] = useState<string>('300');
  const [remindersEnabled, setRemindersEnabled] = useState(true);

  // Calculations
  const dailyTarget = 2000;
  const currentTotal = waterLogs.reduce((sum, log) => sum + log.amount, 0);
  const percent = Math.min(100, Math.round((currentTotal / dailyTarget) * 100));

  const handleCustomAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(customVal);
    if (val > 0) {
      onAddWater(val);
    }
  };

  // Simulated hourly groupings for history chart
  const chartData = useMemo(() => {
    const hourlyData = [
      { hour: '08:00', amount: 350 },
      { hour: '10:00', amount: 250 },
      { hour: '12:00', amount: 500 },
      { hour: '14:00', amount: 250 },
      { hour: '16:00', amount: 0 },
      { hour: '18:00', amount: 0 },
      { hour: '20:00', amount: 0 }
    ];

    // Overlay actual water log amounts if available (distribute chronologically)
    waterLogs.forEach((log, index) => {
      const targetSlot = index % hourlyData.length;
      hourlyData[targetSlot].amount += log.amount;
    });

    return hourlyData;
  }, [waterLogs]);

  return (
    <div className="space-y-6">
      
      {/* Back sticky bar */}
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
              <Droplet size={18} className="text-blue-400 shrink-0" />
              <span>Fluid Hydration Chamber</span>
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">Optimize biochemical fluid levels and cellular hydration</p>
          </div>
        </div>
        <button 
          onClick={onResetWater}
          className="p-2 bg-[#1c1d21] border border-[#2b2c2f] hover:border-rose-500/40 rounded-xl text-gray-500 hover:text-rose-400 transition-colors cursor-pointer"
          title="Reset today's water"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* Grid: Animated Wave Cylinder & Adders */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Animated wave cylinder bottle visualization */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl flex flex-col items-center justify-between h-80">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 w-full text-left">Chamber Liquid Level</span>
          
          {/* Undulating liquid wave container */}
          <div className="w-28 h-44 rounded-3xl border-4 border-[#2b2c2f] relative overflow-hidden flex items-center justify-center bg-[#0d0e11] shadow-inner mt-2">
            
            {/* Undulating Wave height */}
            <motion.div 
              className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-600/90 to-blue-400/80"
              style={{ height: `${percent}%` }}
              layout
              transition={{ type: 'spring', stiffness: 40, damping: 12 }}
            >
              {/* Undulating liquid overlay glow */}
              <div className="absolute top-0 inset-x-0 h-3 bg-blue-300/40 blur-[1px] animate-pulse" />
            </motion.div>

            {/* In-cylinder text percentage */}
            <div className="z-10 text-center leading-none select-none">
              <span className="text-3xl font-black text-white drop-shadow-md">{percent}%</span>
              <span className="text-[8px] text-gray-400 font-extrabold uppercase tracking-widest block mt-1.5">capacity</span>
            </div>

          </div>

          <div className="w-full flex justify-between items-center text-xs font-semibold px-4 pt-1.5 border-t border-[#1e1f20] select-none">
            <span className="text-white">{currentTotal} ml</span>
            <span className="text-gray-500">Target: {dailyTarget} ml</span>
          </div>
        </div>

        {/* Preset quick addition panels */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl space-y-5 flex flex-col justify-between h-80">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Quick Hydrate Presets</h3>
            <p className="text-[9px] text-gray-500 mt-0.5">Click glass templates to log intake instantly</p>
          </div>

          <div className="grid grid-cols-2 gap-3.5 my-auto">
            <button 
              onClick={() => onAddWater(250)}
              className="p-3 bg-[#18191c] hover:bg-blue-600/10 border border-[#2b2c2f] hover:border-blue-500/30 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-sm text-gray-300 hover:text-blue-400"
            >
              <Droplet size={14} className="text-blue-300" />
              <span className="text-xs font-black">250 ml</span>
              <span className="text-[8px] text-gray-500 font-bold uppercase">Standard glass</span>
            </button>

            <button 
              onClick={() => onAddWater(500)}
              className="p-3 bg-[#18191c] hover:bg-blue-600/10 border border-[#2b2c2f] hover:border-blue-500/30 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-sm text-gray-300 hover:text-blue-400"
            >
              <Droplet size={16} className="text-blue-400 fill-blue-450/10" />
              <span className="text-xs font-black">500 ml</span>
              <span className="text-[8px] text-gray-500 font-bold uppercase">Sports shaker</span>
            </button>

            <button 
              onClick={() => onAddWater(750)}
              className="p-3 bg-[#18191c] hover:bg-blue-600/10 border border-[#2b2c2f] hover:border-blue-500/30 rounded-2xl flex flex-col items-center justify-center text-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-sm text-gray-300 hover:text-blue-400"
            >
              <Droplet size={18} className="text-blue-500 fill-blue-500/30 animate-pulse" />
              <span className="text-xs font-black">750 ml</span>
              <span className="text-[8px] text-gray-500 font-bold uppercase">Hydration flask</span>
            </button>

            <form onSubmit={handleCustomAdd} className="flex flex-col gap-1.5">
              <input 
                type="number" 
                value={customVal}
                onChange={e => setCustomVal(e.target.value)}
                placeholder="Custom (ml)"
                className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-blue-500 rounded-xl px-2.5 py-1.5 text-center text-xs font-bold text-white focus:outline-none"
              />
              <button 
                type="submit"
                className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-[10px] rounded-xl cursor-pointer transition-all active:scale-95 shadow shrink-0"
              >
                Log custom
              </button>
            </form>
          </div>

          <span className="text-[8px] text-gray-500 font-bold text-center block leading-none">
            Proper hydration supports cellular recovery and cognitive efficiency.
          </span>
        </div>

        {/* Reminders & Alerts controller */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl space-y-4.5 flex flex-col justify-between h-80">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Bell size={14} className="text-blue-400" />
              <span>Chamber Controls & Alerts</span>
            </h3>
            <p className="text-[9px] text-gray-500 mt-0.5">Control automatic hydration notification intervals</p>
          </div>

          <div className="space-y-4 my-auto">
            
            <div className="flex justify-between items-center text-xs">
              <div className="leading-tight">
                <span className="font-bold text-white block">Intake Reminders</span>
                <span className="text-[9px] text-gray-500 mt-0.5 block">Ping every 60 minutes</span>
              </div>
              <button 
                type="button" 
                onClick={() => setRemindersEnabled(prev => !prev)}
                className={`w-10 h-5.5 rounded-full p-1 cursor-pointer transition-all ${remindersEnabled ? 'bg-blue-500 flex justify-end' : 'bg-[#222225] flex justify-start'}`}
              >
                <div className="w-3.5 h-3.5 bg-white rounded-full" />
              </button>
            </div>

            <div className="h-px bg-[#222225]" />

            <div className="flex justify-between items-center text-xs leading-tight">
              <div>
                <span className="text-gray-500 block font-medium">Daily consistency</span>
                <span className="text-emerald-400 font-bold text-sm mt-1 block">94% (High)</span>
              </div>
              <div className="text-right">
                <span className="text-gray-500 block font-medium">Weekly Average</span>
                <span className="text-white font-bold text-sm mt-1 block">2,150 ml/day</span>
              </div>
            </div>

          </div>

          <div className="bg-[#18191c] border border-[#222225] rounded-2xl p-3 flex gap-2.5 items-start">
            <Info size={14} className="text-blue-400 shrink-0 mt-0.5" />
            <span className="text-[9px] text-gray-400 leading-relaxed">
              <strong>Tip</strong>: Active training days require an additional 500ml-750ml during workout intervals.
            </span>
          </div>
        </div>

      </div>

      {/* Hourly history bar chart */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Clock size={14} className="text-blue-400" />
            <span>Hourly Hydration History Ledger</span>
          </h3>
          <p className="text-[9px] text-gray-500 mt-0.5">Track fluid distribution across daylight hours</p>
        </div>

        <div className="w-full relative mt-2">
          <svg viewBox="0 0 500 110" className="w-full h-auto overflow-visible select-none">
            {/* Guides lines */}
            <line x1="20" y1="10" x2="480" y2="10" stroke="#1f2023" strokeDasharray="3 3" />
            <line x1="20" y1="50" x2="480" y2="50" stroke="#1f2023" strokeDasharray="3 3" />
            <line x1="20" y1="90" x2="480" y2="90" stroke="#222225" strokeWidth="1" />

            {/* Custom columns */}
            {chartData.map((d, index) => {
              const maxVal = Math.max(...chartData.map(v => v.amount)) * 1.1 || 500;
              const barWidth = 24;
              const colWidth = (500 - 40) / (chartData.length - 1 || 1);
              const x = 20 + index * colWidth - barWidth / 2;
              
              const barHeight = (d.amount / maxVal) * 80;
              const y = 90 - barHeight;

              return (
                <g key={d.hour} className="group/bar cursor-pointer">
                  <rect x={x - 4} y="10" width={barWidth + 8} height="80" fill="transparent" />
                  
                  <rect 
                    x={x} 
                    y={y} 
                    width={barWidth} 
                    height={barHeight} 
                    fill={d.amount > 0 ? '#3b82f6' : '#222225'} 
                    className="transition-all group-hover/bar:brightness-110"
                    rx="4"
                    ry="4"
                  />

                  <text 
                    x={x + barWidth / 2} 
                    y={y - 5} 
                    fill="#ffffff" 
                    fontSize="8" 
                    fontWeight="black" 
                    textAnchor="middle"
                    className="opacity-0 group-hover/bar:opacity-100 transition-opacity"
                  >
                    {d.amount}ml
                  </text>

                  <text 
                    x={x + barWidth / 2} 
                    y="104" 
                    fill={d.amount > 0 ? '#e3e3e3' : '#6b7280'} 
                    fontSize="8" 
                    fontWeight="bold" 
                    textAnchor="middle"
                  >
                    {d.hour}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

    </div>
  );
};

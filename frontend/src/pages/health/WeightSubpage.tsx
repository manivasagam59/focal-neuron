import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Scale, Plus, RotateCcw, Target, ChevronLeft, TrendingDown,
  Info, BarChart2, ShieldCheck, Heart, Sparkles, Zap
} from 'lucide-react';
import type { BiometricsData } from '../../types/healthTypes';

interface WeightSubpageProps {
  biometrics: BiometricsData;
  onUpdateWeight: (weight: number, target: number) => void;
  setCurrentTab: (tab: string) => void;
}

export const WeightSubpage: React.FC<WeightSubpageProps> = ({
  biometrics,
  onUpdateWeight,
  setCurrentTab
}) => {
  const [weightVal, setWeightVal] = useState<string>(biometrics.weight.toString());
  const [targetVal, setTargetVal] = useState<string>(biometrics.targetWeight.toString());

  // Calculations
  const bmi = useMemo(() => {
    const heightM = biometrics.height / 100;
    if (heightM <= 0) return 0;
    return Math.round((biometrics.weight / (heightM * heightM)) * 10) / 10;
  }, [biometrics]);

  // BMI compliance details
  const bmiMeta = useMemo(() => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-cyan-400', theme: '#06b6d4', tip: 'Achieving a healthy calorie surplus is key.' };
    if (bmi < 25) return { label: 'Healthy Weight', color: 'text-emerald-400', theme: '#10b981', tip: 'Maintain physical activity and balanced diet.' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-amber-400', theme: '#f59e0b', tip: 'Incorporate consistent training and calorie deficits.' };
    return { label: 'Obese', color: 'text-rose-400', theme: '#f43f5e', tip: 'Focus on progressive cardiovascular schedules.' };
  }, [bmi]);

  // BMR & TDEE Calculations
  const metrics = useMemo(() => {
    // Harris-Benedict formula estimates
    // Assume male baseline or moderate mix for unified calculations
    const bmrVal = Math.round(10 * biometrics.weight + 6.25 * biometrics.height - 5 * 28 + 5);
    const tdeeVal = Math.round(bmrVal * 1.375); // moderate active scale
    const bodyFatVal = biometrics.bodyFat || 18.5;
    const muscleVal = biometrics.muscleMass || Math.round(biometrics.weight * 0.76);
    return { bmr: bmrVal, tdee: tdeeVal, fat: bodyFatVal, muscle: muscleVal };
  }, [biometrics]);

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(weightVal);
    const t = Number(targetVal);
    if (w > 0 && t > 0) {
      onUpdateWeight(w, t);
    }
  };

  // SVG weight history simulation
  const weightTrend = [
    { m: 'Dec', w: 75.8 },
    { m: 'Jan', w: 74.5 },
    { m: 'Feb', w: 73.8 },
    { m: 'Mar', w: 72.8 },
    { m: 'Apr', w: 72.2 },
    { m: 'May', w: biometrics.weight }
  ];

  return (
    <div className="space-y-6">
      
      {/* Top sticky bar */}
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
              <Scale size={18} className="text-teal-400 shrink-0" />
              <span>Weight & Body Composition Journey</span>
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">Analyze skeletal mass indices and fat percentages</p>
          </div>
        </div>
        <span className="text-[10px] font-bold text-teal-400 bg-teal-500/10 border border-teal-500/20 px-3 py-1 rounded-xl">
          BMI Index: {bmi}
        </span>
      </div>

      {/* Overview composition grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex flex-col justify-between shadow-md h-28">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Current Weight</span>
          <div>
            <span className="text-2xl font-black text-white">{biometrics.weight} kg</span>
            <span className="text-[9px] text-emerald-400 font-bold block mt-1">Goal: {biometrics.targetWeight} kg</span>
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex flex-col justify-between shadow-md h-28">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Body Fat %</span>
          <div>
            <span className="text-2xl font-black text-teal-400">{metrics.fat}%</span>
            <span className="text-[9px] text-gray-500 font-semibold block mt-1">Recommended: 14% - 20%</span>
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex flex-col justify-between shadow-md h-28">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Skeletal Muscle Mass</span>
          <div>
            <span className="text-2xl font-black text-white">{metrics.muscle} kg</span>
            <span className="text-[9px] text-emerald-400 font-bold block mt-1">Skeletal ratio: 76% (High)</span>
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex flex-col justify-between shadow-md h-28">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">BMR / TDEE Limits</span>
          <div>
            <span className="text-2xl font-black text-amber-500">{metrics.tdee} kcal</span>
            <span className="text-[9px] text-gray-500 font-semibold block mt-1">Daily BMR: {metrics.bmr} kcal</span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weight journey SVG chart */}
        <div className="lg:col-span-2 bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Weight Progression Trend</h3>
              <p className="text-[9px] text-gray-500 mt-0.5">Skeletal mass reduction curve</p>
            </div>
            <span className="text-[9px] font-bold text-emerald-400 flex items-center gap-1 select-none">
              <TrendingDown size={12} /> -3.6 kg total loss
            </span>
          </div>

          {/* SVG Journey */}
          <div className="relative w-full py-2">
            <svg viewBox="0 0 500 130" className="w-full h-auto overflow-visible select-none">
              <defs>
                <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <line x1="30" y1="20" x2="470" y2="20" stroke="#1f2023" strokeDasharray="3 3" />
              <line x1="30" y1="65" x2="470" y2="65" stroke="#1f2023" strokeDasharray="3 3" />
              <line x1="30" y1="110" x2="470" y2="110" stroke="#222225" strokeWidth="1" />

              {/* Area fill */}
              <path d="M 30 20 L 118 45 L 206 58 L 294 72 L 382 85 L 470 95 L 470 110 L 30 110 Z" fill="url(#weightGrad)" />
              
              {/* Path line */}
              <path d="M 30 20 L 118 45 L 206 58 L 294 72 L 382 85 L 470 95" fill="none" stroke="#14b8a6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

              {/* Bullet highlights */}
              <circle cx="470" cy="95" r="4.5" fill="#14b8a6" stroke="#fff" strokeWidth="1.5" />

              {/* Text values */}
              {weightTrend.map((d, index) => {
                const x = 30 + index * 88;
                return (
                  <g key={d.m}>
                    <text x={x} y="122" fill="#6b7280" fontSize="8" fontWeight="bold" textAnchor="middle">{d.m}</text>
                    <text x={x} y={index === 5 ? 88 : 12} fill="#e3e3e3" fontSize="8" fontWeight="black" textAnchor="middle">{d.w}kg</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Weight Logger panel */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4 flex flex-col justify-between">
          <div className="pb-2 border-b border-[#1e1f20]">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Plus size={14} className="text-teal-400" />
              <span>Record Today's Weight</span>
            </h3>
            <p className="text-[9px] text-gray-500 mt-0.5">Logs automatically calculate BMI</p>
          </div>

          <form onSubmit={handleLog} className="space-y-4 my-auto">
            <div className="space-y-1.5">
              <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Current Weight (kg)</span>
              <input 
                type="number" 
                step="0.1"
                value={weightVal}
                onChange={e => setWeightVal(e.target.value)}
                placeholder="e.g. 72.5"
                className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-teal-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Target Weight Goal (kg)</span>
              <input 
                type="number" 
                step="0.1"
                value={targetVal}
                onChange={e => setTargetVal(e.target.value)}
                placeholder="e.g. 70.0"
                className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-teal-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                required
              />
            </div>

            <button 
              type="submit"
              className="w-full py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow active:scale-95 text-center shrink-0"
            >
              Update Journey Stats
            </button>
          </form>
        </div>

      </div>

      {/* Target recommended checks BMR analysis advice box */}
      <div className="bg-[#18191c] border border-[#222225] rounded-3xl p-5 flex gap-4 items-start select-none">
        <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400 shrink-0 mt-0.5">
          <Heart size={20} />
        </div>
        <div className="text-xs leading-relaxed text-gray-400 space-y-1.5">
          <h4 className="font-extrabold text-white">Skeletal Mass & BMI Index Advice</h4>
          <p>
            Your current BMI of <strong className="text-white">{bmi}</strong> places you in the <strong className={`${bmiMeta.color} uppercase`}>{bmiMeta.label}</strong> classification. 
            Based on a height of <strong>{biometrics.height} cm</strong>, the standard recommended skeletal weight is between <strong>{Math.round(18.5 * (biometrics.height/100)**2)} kg</strong> and <strong>{Math.round(24.9 * (biometrics.height/100)**2)} kg</strong>.
          </p>
          <p className="text-gray-500 font-semibold">{bmiMeta.tip} Daily estimated TDEE is <strong>{metrics.tdee} calories</strong>.</p>
        </div>
      </div>

    </div>
  );
};

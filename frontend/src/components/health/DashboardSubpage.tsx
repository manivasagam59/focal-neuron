import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, Droplet, Moon, Flame, Target, Utensils, 
  Award, TrendingUp, Sparkles, Brain, Plus, Calendar,
  Bell, ChevronRight, Scale, ShieldCheck, Dumbbell,
  Check, ShieldAlert, Info, Pill
} from 'lucide-react';
import type { 
  BiometricsData, SleepEntry, WaterLog, MealLog, 
  ActivityLog, HabitDef, HealthGoal, HealthInsight, 
  HealthNotification 
} from '../../types/healthTypes';

interface DashboardSubpageProps {
  biometrics: BiometricsData;
  sleepEntries: SleepEntry[];
  waterLogs: WaterLog[];
  mealLogs: MealLog[];
  activityLogs: ActivityLog[];
  habits: HabitDef[];
  goals: HealthGoal[];
  insights: HealthInsight[];
  notifications: HealthNotification[];
  setCurrentTab: (tab: string) => void;
  onQuickLogWater: (amount: number) => void;
  onQuickToggleHabit: (id: string) => void;
}

export const DashboardSubpage: React.FC<DashboardSubpageProps> = ({
  biometrics,
  sleepEntries,
  waterLogs,
  mealLogs,
  activityLogs,
  habits,
  goals,
  insights,
  notifications,
  setCurrentTab,
  onQuickLogWater,
  onQuickToggleHabit
}) => {
  const sym = 'kg'; // Standard unit

  // Helper to render habit icons instead of raw emojis
  const renderHabitIcon = (iconName: string) => {
    switch (iconName) {
      case 'droplet': return <Droplet size={14} className="text-blue-400" />;
      case 'moon': return <Moon size={14} className="text-indigo-400" />;
      case 'dumbbell': return <Dumbbell size={14} className="text-emerald-400" />;
      case 'brain': return <Brain size={14} className="text-purple-400" />;
      default: return <Pill size={14} className="text-amber-400" />;
    }
  };
  // ── Core Calculations ──
  const todayWater = waterLogs.reduce((sum, log) => sum + log.amount, 0);
  
  const todayCalories = mealLogs.filter(m => m.completed).reduce((sum, m) => sum + m.calories, 0);
  const todayProtein = mealLogs.filter(m => m.completed).reduce((sum, m) => sum + m.protein, 0);
  const targetCalories = 2200; // static standard target
  const targetProtein = 140;   // standard bulk phase target

  const lastNightSleep = sleepEntries.length > 0 ? sleepEntries[sleepEntries.length - 1].hours : 7.2;

  const todaySteps = activityLogs
    .filter(a => a.steps)
    .reduce((sum, a) => sum + (a.steps || 0), 0);
  const todayActiveMinutes = activityLogs.reduce((sum, a) => sum + a.duration, 0);

  // ── Health Score Math (0-100 dynamic algorithm) ──
  const healthMetrics = useMemo(() => {
    // 1. Sleep: 20 pts (optimal if last night >= 7.5h)
    const sleepPts = Math.min(20, (lastNightSleep / 7.5) * 20);

    // 2. Hydration: 20 pts (optimal if todayWater >= 2000ml)
    const waterPts = Math.min(20, (todayWater / 2000) * 20);

    // 3. Calorie balance: 20 pts (optimal if calories <= 2200 and >= 1500)
    let caloriePts = 0;
    if (todayCalories >= 1500 && todayCalories <= 2300) {
      caloriePts = 20;
    } else if (todayCalories > 0) {
      caloriePts = Math.max(5, 20 - Math.abs(2000 - todayCalories) / 100);
    }

    // 4. Protein: 20 pts (optimal if protein >= 120g)
    const proteinPts = Math.min(20, (todayProtein / 120) * 20);

    // 5. Habits: 10 pts (percent of habits completed today)
    const completedHabits = habits.filter(h => h.isCompletedToday).length;
    const habitPts = habits.length > 0 ? (completedHabits / habits.length) * 10 : 7;

    // 6. Weight target slope: 10 pts
    const weightDiff = Math.abs(biometrics.weight - biometrics.targetWeight);
    const weightPts = Math.max(5, 10 - weightDiff);

    const score = Math.round(sleepPts + waterPts + caloriePts + proteinPts + habitPts + weightPts);
    
    // Status text & colors
    let status = 'Behind Goal';
    let statusColor = 'text-rose-400';
    let bgGlow = 'from-rose-500/20 to-orange-500/0';
    if (score >= 85) {
      status = 'Excellent';
      statusColor = 'text-emerald-400';
      bgGlow = 'from-emerald-500/20 to-teal-500/0';
    } else if (score >= 70) {
      status = 'Improving';
      statusColor = 'text-blue-400';
      bgGlow = 'from-blue-500/20 to-cyan-500/0';
    } else if (score >= 50) {
      status = 'Warning';
      statusColor = 'text-amber-400';
      bgGlow = 'from-amber-500/20 to-yellow-500/0';
    }

    return { score, status, statusColor, bgGlow };
  }, [lastNightSleep, todayWater, todayCalories, todayProtein, habits, biometrics]);

  // Grid OS navigation items list
  const gridModules = [
    { id: 'dashboard', label: 'Overview', desc: 'Futuristic index HUD', icon: <Brain size={16} />, color: 'emerald' },
    { id: 'sleep', label: 'Sleep Tracker', desc: 'Sleep stages & heatmaps', icon: <Moon size={16} />, color: 'purple' },
    { id: 'nutrition', label: 'Nutrition Logs', desc: 'Recipe macros manager', icon: <Utensils size={16} />, color: 'amber' },
    { id: 'hydration', label: 'Hydration Wave', desc: 'Animated wave presets', icon: <Droplet size={16} />, color: 'blue' },
    { id: 'weight', label: 'Body Stats', desc: 'BMR composition curves', icon: <Scale size={16} />, color: 'teal' },
    { id: 'activity', label: 'Activity Logs', desc: 'Workout rings & steps', icon: <Dumbbell size={16} />, color: 'emerald' },
    { id: 'goals', label: 'Goals Center', desc: 'Milestone checkpoints', icon: <Target size={16} />, color: 'rose' },
    { id: 'habits', label: 'Habit Streaks', desc: 'Completion flame logs', icon: <Flame size={16} />, color: 'orange' },
    { id: 'reports', label: 'Analytics Vault', desc: 'PDF & CSV Export tools', icon: <TrendingUp size={16} />, color: 'blue' },
    { id: 'calendar', label: 'Health Calendar', desc: 'Heatmap calendar grids', icon: <Calendar size={16} />, color: 'purple' },
    { id: 'profile', label: 'Health Profile', desc: 'Target & biometrics inputs', icon: <ShieldCheck size={16} />, color: 'slate' }
  ];

  return (
    <div className="space-y-8">
      
      {/* ── Today Overview Section (Score Widget & Circular Gauges) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Unified Health Score Core Widget */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl flex flex-col justify-between h-80 group">
          <div className="flex items-center justify-between z-10">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-500">Daily Health Score</span>
            <Sparkles size={16} className="text-amber-400 animate-pulse shrink-0" />
          </div>

          {/* Animated Gauge Ring */}
          <div className="flex flex-col items-center justify-center my-auto z-10 relative">
            <div className="w-36 h-36 relative flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="transparent" stroke="#1f2023" strokeWidth="6" />
                <motion.circle 
                  cx="50" 
                  cy="50" 
                  r="42" 
                  fill="transparent" 
                  stroke="url(#healthScoreGrad)" 
                  strokeWidth="7.5" 
                  strokeDasharray="263.89"
                  initial={{ strokeDashoffset: 263.89 }}
                  animate={{ strokeDashoffset: 263.89 - (263.89 * healthMetrics.score) / 100 }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="healthScoreGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="50%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                <motion.span 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-4xl font-black text-white tracking-tighter"
                >
                  {healthMetrics.score}
                </motion.span>
                <span className="text-[9px] text-gray-500 font-extrabold uppercase tracking-widest mt-1">out of 100</span>
              </div>
            </div>

            <div className="mt-3 text-center">
              <span className={`text-sm font-extrabold tracking-wide uppercase ${healthMetrics.statusColor}`}>
                {healthMetrics.status}
              </span>
              <p className="text-[9px] text-gray-500 font-medium mt-0.5">Weekly Trend: +4.2% (Improving)</p>
            </div>
          </div>

          <div className="absolute bottom-0 inset-x-0 h-2 bg-gradient-to-r from-emerald-500 via-blue-500 to-purple-500" />
          <div className={`absolute -right-16 -bottom-16 w-48 h-48 bg-gradient-to-tr ${healthMetrics.bgGlow} blur-3xl pointer-events-none rounded-full`} />
        </div>

        {/* Today's Metrics Progression Dashboard */}
        <div className="lg:col-span-2 bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl space-y-5">
          <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Today's Quick Health Dashboard</h3>
              <p className="text-[9px] text-gray-500 mt-0.5">Summary of biometric targets</p>
            </div>
            <Award size={16} className="text-emerald-400 shrink-0" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Calories Card */}
            <div className="p-3 bg-[#18191c] rounded-2xl border border-[#222225] flex justify-between items-center">
              <div className="space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500">Calories Balance</span>
                <p className="text-base font-bold text-white">{targetCalories - todayCalories} kcal left</p>
                <div className="w-28 h-1 bg-[#222225] rounded-full overflow-hidden mt-1.5">
                  <div className="h-full bg-amber-500" style={{ width: `${Math.min(100, (todayCalories / targetCalories) * 100)}%` }} />
                </div>
              </div>
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                <Utensils size={14} />
              </div>
            </div>

            {/* Protein Card */}
            <div className="p-3 bg-[#18191c] rounded-2xl border border-[#222225] flex justify-between items-center">
              <div className="space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500">Protein Target</span>
                <p className="text-base font-bold text-white">{todayProtein}g / {targetProtein}g</p>
                <div className="w-28 h-1 bg-[#222225] rounded-full overflow-hidden mt-1.5">
                  <div className="h-full bg-rose-500" style={{ width: `${Math.min(100, (todayProtein / targetProtein) * 100)}%` }} />
                </div>
              </div>
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                <Flame size={14} />
              </div>
            </div>

            {/* Hydration Card */}
            <div className="p-3 bg-[#18191c] rounded-2xl border border-[#222225] flex justify-between items-center">
              <div className="space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500">Water Logged</span>
                <p className="text-base font-bold text-white">{todayWater} ml logged</p>
                <div className="w-28 h-1 bg-[#222225] rounded-full overflow-hidden mt-1.5">
                  <div className="h-full bg-blue-500" style={{ width: `${Math.min(100, (todayWater / 2000) * 100)}%` }} />
                </div>
              </div>
              <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
                <Droplet size={14} />
              </div>
            </div>

            {/* Sleep Card */}
            <div className="p-3 bg-[#18191c] rounded-2xl border border-[#222225] flex justify-between items-center">
              <div className="space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500">Sleep Duration</span>
                <p className="text-base font-bold text-white">{lastNightSleep} hrs (Optimal)</p>
                <div className="w-28 h-1 bg-[#222225] rounded-full overflow-hidden mt-1.5">
                  <div className="h-full bg-indigo-500" style={{ width: `${Math.min(100, (lastNightSleep / 8) * 100)}%` }} />
                </div>
              </div>
              <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                <Moon size={14} />
              </div>
            </div>

          </div>

          {/* Quick presets for hydration bar */}
          <div className="bg-[#18191c] p-2.5 rounded-xl border border-[#222225] flex flex-wrap gap-2 items-center justify-between text-xs">
            <span className="font-bold text-gray-400 text-[10px] uppercase">Quick add water:</span>
            <div className="flex gap-2">
              <button 
                onClick={() => onQuickLogWater(250)}
                className="px-2.5 py-1 bg-blue-600/10 hover:bg-blue-600 border border-blue-500/20 hover:border-blue-500 text-blue-400 hover:text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
              >
                +250ml
              </button>
              <button 
                onClick={() => onQuickLogWater(500)}
                className="px-2.5 py-1 bg-blue-600/10 hover:bg-blue-600 border border-blue-500/20 hover:border-blue-500 text-blue-400 hover:text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
              >
                +500ml
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* ── Visual Operating System Control Grid ── */}
      <div className="space-y-3 pt-2 select-none">
        <span className="text-[9px] font-black uppercase tracking-widest text-gray-500 block mb-1">Health Operating System Control Panel</span>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {gridModules.map(m => {
            const colors: Record<string, string> = {
              emerald: 'hover:border-emerald-500 text-emerald-400 bg-emerald-500/5',
              rose: 'hover:border-rose-500 text-rose-400 bg-rose-500/5',
              amber: 'hover:border-amber-500 text-amber-400 bg-amber-500/5',
              blue: 'hover:border-blue-500 text-blue-400 bg-blue-500/5',
              purple: 'hover:border-purple-500 text-purple-400 bg-purple-500/5',
              teal: 'hover:border-teal-500 text-teal-400 bg-teal-500/5',
              orange: 'hover:border-orange-500 text-orange-400 bg-orange-500/5',
              slate: 'hover:border-gray-500 text-gray-400 bg-gray-500/5'
            };

            return (
              <button
                key={m.id}
                onClick={() => setCurrentTab(m.id)}
                className={`p-4 bg-[#131314] border border-[#2b2c2f] rounded-2xl flex flex-col items-center text-center justify-between h-28 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 shadow hover:shadow-lg ${colors[m.color] || 'hover:border-emerald-500'}`}
              >
                <div className="w-8 h-8 rounded-xl flex items-center justify-center border border-current bg-current/5">
                  {m.icon}
                </div>
                <div className="leading-tight">
                  <span className="text-xs font-black text-white block truncate w-full">{m.label}</span>
                  <span className="text-[8px] text-gray-500 block mt-0.5 line-clamp-1">{m.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Insights & Active Habits Split widgets ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Habit Widget */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Daily Habit Progress</h3>
            <button 
              onClick={() => setCurrentTab('habits')}
              className="text-[10px] font-bold text-orange-400 hover:text-orange-300 hover:underline flex items-center gap-0.5 cursor-pointer"
            >
              See Habits <ChevronRight size={12} />
            </button>
          </div>

          <div className="space-y-2">
            {habits.slice(0, 4).map(h => (
              <div 
                key={h.id} 
                onClick={() => onQuickToggleHabit(h.id)}
                className={`flex justify-between items-center p-3 rounded-xl border transition-all cursor-pointer select-none text-xs ${
                  h.isCompletedToday 
                    ? 'bg-orange-500/5 border-orange-500/20 text-orange-400' 
                    : 'bg-[#18191c]/50 border-[#222225] hover:border-[#3c4043] text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="shrink-0 flex items-center justify-center select-none w-5 h-5 rounded-lg bg-orange-500/10 border border-orange-500/20">
                    {renderHabitIcon(h.iconName)}
                  </span>
                  <div className="leading-tight">
                    <p className="font-bold">{h.name}</p>
                    <p className="text-[9px] text-gray-500 mt-0.5 font-bold flex items-center gap-1">
                      Streak: {h.streak} days <Flame size={10} className="text-orange-500 fill-orange-500/20" />
                    </p>
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                  h.isCompletedToday ? 'bg-orange-500 border-orange-500 text-white' : 'border-[#3c4043]'
                }`}>
                  {h.isCompletedToday && <Check size={11} className="stroke-[3]" />}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Insights & Notification Drawer */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Dynamic Insights Feed</h3>
            <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">3 Active Warnings</span>
          </div>

          <div className="space-y-3">
            {/* Dynamic Rule-Based Insights */}
            {insights.slice(0, 3).map(ins => {
              const bg = ins.type === 'success' ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-400' : ins.type === 'warning' ? 'bg-rose-500/5 border-rose-500/10 text-rose-400' : 'bg-blue-500/5 border-blue-500/10 text-blue-400';
              return (
                <div key={ins.id} className={`p-3 border rounded-xl flex gap-3 text-xs leading-relaxed ${bg}`}>
                  <span className="shrink-0 mt-0.5">
                    {ins.type === 'success' ? (
                      <ShieldCheck size={14} className="text-emerald-400" />
                    ) : ins.type === 'warning' ? (
                      <ShieldAlert size={14} className="text-rose-400" />
                    ) : (
                      <Info size={14} className="text-blue-400" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-white">
                      {ins.type === 'success' ? 'Wellness Achievement' : ins.type === 'warning' ? 'Priority Alert' : 'Bio-Insight'}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">{ins.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
};

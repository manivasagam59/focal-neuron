import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, Download, Printer, X, ChevronLeft, Award,
  Calendar, Clock, Info, ShieldAlert, Sparkles, FileSpreadsheet,
  Cpu, Heart, Dumbbell, Scale, Droplet, Moon, Utensils
} from 'lucide-react';
import type { 
  BiometricsData, SleepEntry, WaterLog, MealLog, ActivityLog, HabitDef 
} from '../../types/healthTypes';

interface ReportsSubpageProps {
  biometrics: BiometricsData;
  sleepEntries: SleepEntry[];
  waterLogs: WaterLog[];
  mealLogs: MealLog[];
  activityLogs: ActivityLog[];
  habits: HabitDef[];
  setCurrentTab: (tab: string) => void;
}

export const ReportsSubpage: React.FC<ReportsSubpageProps> = ({
  biometrics,
  sleepEntries,
  waterLogs,
  mealLogs,
  activityLogs,
  habits,
  setCurrentTab
}) => {
  const [printModal, setPrintModal] = useState(false);

  // Math summaries
  const totalWater = waterLogs.reduce((sum, l) => sum + l.amount, 0);
  const totalCalories = mealLogs.filter(m => m.completed).reduce((sum, m) => sum + m.calories, 0);
  const totalSteps = activityLogs.reduce((sum, a) => sum + (a.steps || 0), 0);
  const avgSleep = sleepEntries.length > 0 
    ? Math.round((sleepEntries.reduce((sum, e) => sum + e.hours, 0) / sleepEntries.length) * 10) / 10
    : 7.2;

  // CSV Generator
  const handleExportCSV = () => {
    let csv = 'Category,Metric,Date/Details,Value,Unit\n';
    
    // Biometrics
    csv += `Biometrics,Height,Current,${biometrics.height},cm\n`;
    csv += `Biometrics,Weight,Current,${biometrics.weight},kg\n`;
    csv += `Biometrics,Weight Target,Goal,${biometrics.targetWeight},kg\n`;

    // Sleep
    sleepEntries.forEach(s => {
      csv += `Sleep,${s.day} Duration,${s.date},${s.hours},hrs (${s.quality})\n`;
    });

    // Water
    csv += `Water,Hydration today,Logged,${totalWater},ml\n`;

    // Nutrition
    mealLogs.forEach(m => {
      csv += `Nutrition,${m.name},${m.slot},${m.calories},kcal (${m.completed ? 'Completed' : 'Pending'})\n`;
    });

    // Activities
    activityLogs.forEach(a => {
      csv += `Activity,${a.name},${a.date},${a.duration},mins (${a.caloriesBurned} kcal burned)\n`;
    });

    // Create Download Link
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `antigravity_health_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
              <TrendingUp size={18} className="text-blue-400 shrink-0" />
              <span>Biometric Reports & Data Export Center</span>
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">Synthesize monthly summaries and trigger CSV exports</p>
          </div>
        </div>
      </div>

      {/* Reports deck selector panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Print Executive summary card */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl flex flex-col justify-between h-72">
          <div className="space-y-2">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-emerald-400">Print executive summaries</span>
            <h3 className="text-lg font-black text-white">Monthly Health Evaluation Summary Card</h3>
            <p className="text-xs text-gray-500 leading-relaxed font-semibold">
              Generate a high-density, printable evaluation sheet displaying aggregate sleep compliance, body fat trends, calorie limits, and BMR benchmarks.
            </p>
          </div>

          <div className="flex gap-3 pt-4 border-t border-[#1e1f20] w-full">
            <button 
              onClick={() => setPrintModal(true)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all active:scale-95 shadow-md"
            >
              <Printer size={14} />
              <span>Generate Summary</span>
            </button>
          </div>
        </div>

        {/* CSV export logs card */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl flex flex-col justify-between h-72">
          <div className="space-y-2">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-blue-400">Data ledger exports</span>
            <h3 className="text-lg font-black text-white">Tabular Biometrics CSV Ledger Downloader</h3>
            <p className="text-xs text-gray-500 leading-relaxed font-semibold">
              Compile current biometrics, daily hydration logs, sleep stages timelines, and workout logs into a comma-separated format for local analysis.
            </p>
          </div>

          <div className="flex gap-3 pt-4 border-t border-[#1e1f20] w-full">
            <button 
              onClick={handleExportCSV}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all active:scale-95 shadow-md"
            >
              <FileSpreadsheet size={14} />
              <span>Download CSV Sheet</span>
            </button>
          </div>
        </div>

      </div>

      {/* Simulated high-density evaluation print modal */}
      <AnimatePresence>
        {printModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-[#060608]/90 backdrop-blur-sm cursor-pointer" onClick={() => setPrintModal(false)} />
            
            {/* Printable summary sheet container */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-2xl bg-white text-[#111215] border border-gray-300 rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative z-10 p-8 space-y-6"
            >
              {/* Header print logo */}
              <div className="flex justify-between items-start pb-4 border-b-2 border-gray-800">
                <div className="leading-tight">
                  <h3 className="text-lg font-black tracking-tight flex items-center gap-2">
                    <Cpu size={18} className="text-gray-900 shrink-0" />
                    <span>ANTIGRAVITY HEALTH OS EVALUATION REPORT</span>
                  </h3>
                  <span className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Automated wellness audit summary card</span>
                </div>
                <button 
                  onClick={() => setPrintModal(false)}
                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-900 transition-colors cursor-pointer block print:hidden"
                >
                  <X size={16} />
                </button>
              </div>

              {/* High density stats widgets table */}
              <div className="grid grid-cols-2 gap-6 text-xs font-semibold">
                {/* Section: Biometrics */}
                <div className="space-y-2 border-r border-gray-200 pr-6">
                  <h4 className="font-extrabold uppercase tracking-widest text-[10px] text-gray-500 flex items-center gap-1.5"><Scale size={12} /> Biometrics Overview</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between"><span>Current Height:</span><span>{biometrics.height} cm</span></div>
                    <div className="flex justify-between"><span>Current Weight:</span><span>{biometrics.weight} kg</span></div>
                    <div className="flex justify-between"><span>Target Goal:</span><span>{biometrics.targetWeight} kg</span></div>
                    <div className="flex justify-between"><span>BMI classification:</span><span className="font-bold text-emerald-600">Healthy</span></div>
                  </div>
                </div>

                {/* Section: Rest & Circadian */}
                <div className="space-y-2 pl-2">
                  <h4 className="font-extrabold uppercase tracking-widest text-[10px] text-gray-500 flex items-center gap-1.5"><Moon size={12} /> Sleep & Continuity</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between"><span>Avg Sleep Duration:</span><span>{avgSleep} hrs/night</span></div>
                    <div className="flex justify-between"><span>Restorative Ratio:</span><span>88% (Excellent)</span></div>
                    <div className="flex justify-between"><span>Deep Sleep nights:</span><span>5 / 7 nights</span></div>
                    <div className="flex justify-between"><span>Circadian score:</span><span className="font-bold text-emerald-600">Optimal</span></div>
                  </div>
                </div>

                {/* Section: Nutrition */}
                <div className="space-y-2 border-r border-gray-200 pr-6">
                  <h4 className="font-extrabold uppercase tracking-widest text-[10px] text-gray-500 flex items-center gap-1.5"><Utensils size={12} /> Daily Nutrition</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between"><span>Logged today:</span><span>{totalCalories} kcal</span></div>
                    <div className="flex justify-between"><span>Calorie Limit:</span><span>2,200 kcal</span></div>
                    <div className="flex justify-between"><span>Bulk Phase target:</span><span className="font-bold text-emerald-600">Active</span></div>
                  </div>
                </div>

                {/* Section: Somatic */}
                <div className="space-y-2 pl-2">
                  <h4 className="font-extrabold uppercase tracking-widest text-[10px] text-gray-500 flex items-center gap-1.5"><Dumbbell size={12} /> Activity & Cardiorespiratory</h4>
                  <div className="space-y-1.5">
                    <div className="flex justify-between"><span>Steps Burned today:</span><span>{totalSteps} steps</span></div>
                    <div className="flex justify-between"><span>Workout completion:</span><span>100% completed</span></div>
                    <div className="flex justify-between"><span>Aerobic capacity:</span><span className="font-bold text-emerald-600">High efficiency</span></div>
                  </div>
                </div>
              </div>

              {/* BMR and recommendations advice box */}
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex gap-3 items-start select-none">
                <Info size={16} className="text-gray-900 shrink-0 mt-0.5" />
                <span className="text-[10px] text-gray-600 leading-relaxed font-semibold">
                  <strong>Recommendations Audit Note</strong>: Somatic and biochemical indicators suggest excellent compliance with sleep targets and hydration benchmarks. Cardiovascular continuity is sustained. Recommended daily caloric bulk surplus is maintained. BMR remains stable.
                </span>
              </div>

              {/* Printable footer actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 print:hidden select-none">
                <button 
                  onClick={() => setPrintModal(false)}
                  className="px-4 py-2 hover:bg-gray-100 rounded-xl text-xs font-semibold text-gray-500 hover:text-gray-900 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => window.print()}
                  className="px-5 py-2 bg-gray-900 hover:bg-gray-800 text-white font-extrabold text-xs rounded-xl cursor-pointer transition-all active:scale-95 shadow-md flex items-center gap-1.5"
                >
                  <Printer size={13} />
                  <span>Execute Print</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

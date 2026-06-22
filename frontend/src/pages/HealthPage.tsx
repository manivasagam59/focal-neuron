import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  Edit3, 
  Info, 
  Droplet, 
  Plus, 
  RotateCcw,
  TrendingUp,
  X,
  Scale,
  Moon,
  Clock,
  Target,
  Utensils,
  Check
} from 'lucide-react';
import { useNotebookContext } from '../context/NotebookContext';
import { useNavigate } from 'react-router-dom';

// Interfaces for our state
interface BiometricsData {
  height: number; // in cm
  weight: number; // in kg
  dob: string;    // date of birth (YYYY-MM-DD)
  gender: string;
  targetWeight: number; // target weight in kg
}



interface SleepEntry {
  id: string;
  day: string;
  hours: number;
  quality: 'Restless' | 'Good' | 'Deep';
}

export const HealthPage: React.FC = () => {
  const { setPageTitle } = useNotebookContext();
  const navigate = useNavigate();

  useEffect(() => {
    setPageTitle("Personal Health Hub");
  }, [setPageTitle]);

  // Load initial biometrics from localStorage or fallbacks
  const [biometrics, setBiometrics] = useState<BiometricsData>(() => {
    const saved = localStorage.getItem('fn_biometrics');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          height: parsed.height ?? 175,
          weight: parsed.weight ?? 72,
          dob: parsed.dob ?? '1998-05-27',
          gender: parsed.gender ?? 'Male',
          targetWeight: parsed.targetWeight ?? 70
        };
      } catch (e) {
        console.error("Failed to parse biometrics", e);
      }
    }
    return {
      height: 175,
      weight: 72,
      dob: '1998-05-27',
      gender: 'Male',
      targetWeight: 70
    };
  });

  // Calculate age dynamically based on DOB YYYY-MM-DD
  const calculatedAge = useMemo(() => {
    if (!biometrics.dob) return 28;
    const today = new Date();
    const birthDate = new Date(biometrics.dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }, [biometrics.dob]);

  // Hydration state
  const [water, setWater] = useState<number>(() => {
    const saved = localStorage.getItem('fn_water_hydration');
    return saved ? Number(saved) : 1000; // in ml
  });

  // Sleep log state
  const [sleepEntries, setSleepEntries] = useState<SleepEntry[]>(() => {
    const saved = localStorage.getItem('fn_sleep_entries');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse sleep entries", e);
      }
    }
    return [
      { id: 'sl_1', day: 'Mon', hours: 7.2, quality: 'Good' },
      { id: 'sl_2', day: 'Tue', hours: 6.8, quality: 'Restless' },
      { id: 'sl_3', day: 'Wed', hours: 7.8, quality: 'Good' },
      { id: 'sl_4', day: 'Thu', hours: 8.2, quality: 'Deep' },
      { id: 'sl_5', day: 'Fri', hours: 6.5, quality: 'Restless' },
      { id: 'sl_6', day: 'Sat', hours: 8.5, quality: 'Deep' },
      { id: 'sl_7', day: 'Sun', hours: 7.5, quality: 'Good' }
    ];
  });

  // Log Sleep Form states
  const [logHours, setLogHours] = useState<number>(7.5);
  const [logQuality, setLogQuality] = useState<'Restless' | 'Good' | 'Deep'>('Good');

  // Persist sleep logs to localStorage
  useEffect(() => {
    localStorage.setItem('fn_sleep_entries', JSON.stringify(sleepEntries));
  }, [sleepEntries]);

  // Dynamically calculate sleep metrics
  const sleepMetrics = useMemo(() => {
    const total = sleepEntries.reduce((sum, e) => sum + e.hours, 0);
    const avg = total / (sleepEntries.length || 1);
    const deepNights = sleepEntries.filter(e => e.quality === 'Deep').length;
    const goodPercent = Math.round((sleepEntries.filter(e => e.quality !== 'Restless').length / (sleepEntries.length || 1)) * 100);
    return {
      average: Math.round(avg * 10) / 10,
      deepNights,
      goodPercent
    };
  }, [sleepEntries]);

  // Handler to add a sleep log dynamically (cycles weekdays)
  const handleAddSleep = () => {
    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const lastDay = sleepEntries.length > 0 ? sleepEntries[sleepEntries.length - 1].day : 'Sun';
    const lastIdx = weekDays.indexOf(lastDay);
    const nextDay = weekDays[(lastIdx + 1) % 7];

    const newEntry: SleepEntry = {
      id: 'sl_' + Date.now(),
      day: nextDay,
      hours: logHours,
      quality: logQuality
    };

    setSleepEntries(prev => {
      const updated = [...prev, newEntry];
      // Keep only last 7 days for plotting
      if (updated.length > 7) {
        return updated.slice(updated.length - 7);
      }
      return updated;
    });
  };

  const handleResetSleep = () => {
    setSleepEntries([
      { id: 'sl_1', day: 'Mon', hours: 7.0, quality: 'Good' }
    ]);
  };

  // Modal open/close state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Form states for modal
  const [editHeight, setEditHeight] = useState(biometrics.height);
  const [editWeight, setEditWeight] = useState(biometrics.weight);
  const [editDob, setEditDob] = useState(biometrics.dob);
  const [editGender, setEditGender] = useState(biometrics.gender);
  const [editTargetWeight, setEditTargetWeight] = useState(biometrics.targetWeight);

  // Sync edits when modal opens
  useEffect(() => {
    if (isEditModalOpen) {
      setEditHeight(biometrics.height);
      setEditWeight(biometrics.weight);
      setEditDob(biometrics.dob);
      setEditGender(biometrics.gender);
      setEditTargetWeight(biometrics.targetWeight);
    }
  }, [isEditModalOpen, biometrics]);

  // Calculate dynamic age from editDob in real-time inside modal
  const calculatedEditAge = useMemo(() => {
    if (!editDob) return 0;
    const today = new Date();
    const birthDate = new Date(editDob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }, [editDob]);

  // Persist biometrics to localStorage
  useEffect(() => {
    localStorage.setItem('fn_biometrics', JSON.stringify(biometrics));
  }, [biometrics]);

  // Persist water hydration to localStorage
  useEffect(() => {
    localStorage.setItem('fn_water_hydration', water.toString());
  }, [water]);



  // Checked meals tracker state loaded from/saved to localStorage
  const [checkedMeals, setCheckedMeals] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem('fn_checked_meals');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse checked meals", e);
      }
    }
    return {
      breakfast: true,
      lunch: false,
      dinner: false,
      snack: false
    };
  });

  useEffect(() => {
    localStorage.setItem('fn_checked_meals', JSON.stringify(checkedMeals));
  }, [checkedMeals]);

  const toggleMeal = (mealId: string) => {
    setCheckedMeals(prev => ({
      ...prev,
      [mealId]: !prev[mealId]
    }));
  };

  // Meal completion progress trackers
  const eatenMealsCount = useMemo(() => {
    return Object.values(checkedMeals).filter(Boolean).length;
  }, [checkedMeals]);

  const eatenPercent = useMemo(() => {
    return Math.round((eatenMealsCount / 4) * 100);
  }, [eatenMealsCount]);

  // Dynamic calculations
  const bmi = useMemo(() => {
    const heightInMeters = biometrics.height / 100;
    if (heightInMeters <= 0) return 0;
    const value = biometrics.weight / (heightInMeters * heightInMeters);
    return Math.round(value * 10) / 10; // round to 1 decimal place
  }, [biometrics]);

  // Determine BMI category parameters
  const bmiMeta = useMemo(() => {
    if (bmi < 18.5) {
      return {
        label: 'UNDERWEIGHT',
        badgeColor: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20',
        textColor: 'text-cyan-400',
        themeColor: '#06b6d4', // Cyan
        tip: 'Consider consulting a healthcare provider to discuss dietary adjustments to achieve a healthy weight.'
      };
    } else if (bmi >= 18.5 && bmi < 25) {
      return {
        label: 'HEALTHY',
        badgeColor: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
        textColor: 'text-emerald-400',
        themeColor: '#10b981', // Emerald
        tip: 'Maintain your current activity level and balanced diet to stay in this zone.'
      };
    } else if (bmi >= 25 && bmi < 30) {
      return {
        label: 'OVERWEIGHT',
        badgeColor: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
        textColor: 'text-amber-400',
        themeColor: '#f59e0b', // Amber
        tip: 'Incorporate regular cardiovascular exercise and mindful eating to achieve a balanced weight.'
      };
    } else {
      return {
        label: 'OBESE',
        badgeColor: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
        textColor: 'text-rose-400',
        themeColor: '#f43f5e', // Rose/Red
        tip: 'Consider consulting a health professional to create a personalized lifestyle and wellness plan.'
      };
    }
  }, [bmi]);

  // Compute healthy weight range
  const healthyRange = useMemo(() => {
    const heightInMeters = biometrics.height / 100;
    const factor = heightInMeters * heightInMeters;
    return {
      min: Math.round(18.5 * factor),
      max: Math.round(24.9 * factor)
    };
  }, [biometrics.height]);

  // Position percentage mapping for gradient progress indicator (clamps from 15 to 40 BMI units)
  const sliderPercentage = useMemo(() => {
    const minBMI = 15;
    const maxBMI = 40;
    const percentage = ((bmi - minBMI) / (maxBMI - minBMI)) * 100;
    return Math.min(100, Math.max(0, percentage)); // Clamp between 0 and 100
  }, [bmi]);

  // Graph Data: Weight trend (dynamically incorporates the user's weight for May)
  const weightTrendData = useMemo(() => {
    const baseData = [
      { month: 'Dec', weight: 75.8 },
      { month: 'Jan', weight: 74.5 },
      { month: 'Feb', weight: 73.8 },
      { month: 'Mar', weight: 72.8 },
      { month: 'Apr', weight: 72.2 },
      { month: 'May', weight: biometrics.weight },
    ];
    return baseData;
  }, [biometrics.weight]);

  // SVG dimensions for weight trend chart
  const chartWidth = 500;
  const chartHeight = 150;
  const paddingX = 40;
  const paddingY = 20;

  // Calculate coordinates for graph points
  const points = useMemo(() => {
    const weights = weightTrendData.map(d => d.weight);
    const maxW = Math.max(...weights) + 2;
    const minW = Math.min(...weights) - 2;
    const diffW = maxW - minW || 1;

    return weightTrendData.map((d, index) => {
      const x = paddingX + (index * (chartWidth - paddingX * 2)) / (weightTrendData.length - 1);
      const y = chartHeight - paddingY - ((d.weight - minW) / diffW) * (chartHeight - paddingY * 2);
      return { x, y, month: d.month, weight: d.weight };
    });
  }, [weightTrendData]);

  // Path string for SVG line
  const pathD = useMemo(() => {
    if (points.length === 0) return '';
    return points.reduce((acc, p, i) => {
      return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
    }, '');
  }, [points]);

  // Area path string under the line for linear gradient fill
  const areaD = useMemo(() => {
    if (points.length === 0) return '';
    const first = points[0];
    const last = points[points.length - 1];
    const bottomY = chartHeight - paddingY + 5;
    return `${pathD} L ${last.x} ${bottomY} L ${first.x} ${bottomY} Z`;
  }, [points, pathD]);

  // Log water handler
  const handleAddWater = (amount: number) => {
    setWater(prev => Math.min(3000, prev + amount));
  };

  const handleResetWater = () => {
    setWater(0);
  };

  // Submit profile edits
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setBiometrics({
      height: editHeight,
      weight: editWeight,
      dob: editDob,
      gender: editGender,
      targetWeight: editTargetWeight
    });
    setIsEditModalOpen(false);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar">
      <div className="max-w-6xl mx-auto px-4 md:px-10 py-8 w-full">
        
        {/* ── Main Two-Column Cockpit Grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* ──── Left/Center Main Column ──── */}
          <div className="lg:col-span-2 space-y-6">

            {/* ──── Goal View Cards Grid ──── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Weight Goal Card */}
              <div className="p-4 bg-[#131314] border border-[#2b2c2f] rounded-2xl hover:border-[#3c4043] transition-all duration-300 shadow-md flex flex-col justify-between h-28">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Weight Goal</span>
                  <Target size={15} className="text-emerald-400 shrink-0" />
                </div>
                <div className="mt-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl font-bold text-white">{biometrics.weight}</span>
                    <span className="text-[10px] text-gray-500 font-semibold">/ {biometrics.targetWeight} kg</span>
                  </div>
                  {/* Progress Bar */}
                  <div className="h-1 bg-[#222225] rounded-full overflow-hidden mt-1.5">
                    <motion.div 
                      className="h-full bg-emerald-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${biometrics.weight <= biometrics.targetWeight ? 100 : Math.min(100, Math.max(10, Math.round(((75.8 - biometrics.weight) / (75.8 - biometrics.targetWeight || 1)) * 100)))}%` }}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                  <span className="text-[9px] font-bold text-emerald-400 block mt-1">
                    {biometrics.weight <= biometrics.targetWeight ? 'Goal Achieved! 🎉' : `${(biometrics.weight - biometrics.targetWeight).toFixed(1)} kg to go`}
                  </span>
                </div>
              </div>

              {/* Sleep Goal Card */}
              <div className="p-4 bg-[#131314] border border-[#2b2c2f] rounded-2xl hover:border-[#3c4043] transition-all duration-300 shadow-md flex flex-col justify-between h-28">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Sleep Goal</span>
                  <Moon size={15} className="text-indigo-400 shrink-0" />
                </div>
                <div className="mt-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl font-bold text-white">{sleepMetrics.average}</span>
                    <span className="text-[10px] text-gray-500 font-semibold">/ 7.5 hrs</span>
                  </div>
                  {/* Progress Bar */}
                  <div className="h-1 bg-[#222225] rounded-full overflow-hidden mt-1.5">
                    <motion.div 
                      className="h-full bg-indigo-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.round((sleepMetrics.average / 7.5) * 100))}%` }}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                  <span className="text-[9px] font-bold text-indigo-400 block mt-1">
                    {sleepMetrics.average >= 7.5 ? 'Ideal Rest Achieved! 🛌' : `${(7.5 - sleepMetrics.average).toFixed(1)} hrs to target`}
                  </span>
                </div>
              </div>

              {/* Hydration Goal Card */}
              <div className="p-4 bg-[#131314] border border-[#2b2c2f] rounded-2xl hover:border-[#3c4043] transition-all duration-300 shadow-md flex flex-col justify-between h-28">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Hydration Goal</span>
                  <Droplet size={15} className="text-blue-400 shrink-0" />
                </div>
                <div className="mt-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl font-bold text-white">{water}</span>
                    <span className="text-[10px] text-gray-500 font-semibold">/ 2,000 ml</span>
                  </div>
                  {/* Progress Bar */}
                  <div className="h-1 bg-[#222225] rounded-full overflow-hidden mt-1.5">
                    <motion.div 
                      className="h-full bg-blue-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.round((water / 2000) * 100))}%` }}
                      transition={{ duration: 0.8 }}
                    />
                  </div>
                  <span className="text-[9px] font-bold text-blue-400 block mt-1">
                    {water >= 2000 ? 'Hydrated! 💧' : `${2000 - water} ml remaining`}
                  </span>
                </div>
              </div>

            </div>

            {/* ──── Today's Meal Plans Card ──── */}
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl transition-all duration-300 hover:border-[#3c4043]">
              
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#1e1f20]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <Utensils size={20} className="text-emerald-400 shrink-0" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white tracking-tight">Today's Meal Plans</h2>
                    <p className="text-[10px] text-gray-500 mt-0.5">Fueled for performance & health</p>
                  </div>
                </div>

                {/* Dynamic Meal Planner Link */}
                <span 
                  onClick={() => navigate('/meal-planner')}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-all cursor-pointer flex items-center gap-1 group/link select-none shrink-0"
                >
                  Meal Planner 
                  <span className="inline-block transition-transform duration-200 group-hover/link:translate-x-1">
                    →
                  </span>
                </span>
              </div>

              {/* Meals Grid Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Breakfast */}
                <div 
                  onClick={() => toggleMeal('breakfast')}
                  className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex items-start gap-3 select-none ${
                    checkedMeals.breakfast
                      ? 'bg-emerald-500/5 border-emerald-500/30 hover:border-emerald-500/40'
                      : 'bg-[#18191c] border-[#222225] hover:border-[#3c4043]'
                  }`}
                >
                  <button 
                    type="button"
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 ${
                      checkedMeals.breakfast
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-[#3c4043] hover:border-emerald-500 text-transparent hover:text-emerald-500/30'
                    }`}
                  >
                    <Check size={11} className="stroke-[3]" />
                  </button>
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-emerald-400">Breakfast</span>
                      <span className="text-[10px] text-gray-500 font-bold">8:00 AM</span>
                    </div>
                    <h3 className={`text-xs font-bold mt-1.5 truncate ${
                      checkedMeals.breakfast ? 'text-gray-500 line-through' : 'text-white'
                    }`}>
                      Avocado Toast & Egg scramble
                    </h3>
                    <div className="flex items-center gap-1.5 mt-2 text-[9px] text-gray-500 font-semibold select-none">
                      <span className="text-white font-bold">420 kcal</span>
                      <span>•</span>
                      <span>22g P</span>
                      <span>•</span>
                      <span>30g C</span>
                      <span>•</span>
                      <span>18g F</span>
                    </div>
                  </div>
                </div>

                {/* Lunch */}
                <div 
                  onClick={() => toggleMeal('lunch')}
                  className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex items-start gap-3 select-none ${
                    checkedMeals.lunch
                      ? 'bg-emerald-500/5 border-emerald-500/30 hover:border-emerald-500/40'
                      : 'bg-[#18191c] border-[#222225] hover:border-[#3c4043]'
                  }`}
                >
                  <button 
                    type="button"
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 ${
                      checkedMeals.lunch
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-[#3c4043] hover:border-emerald-500 text-transparent hover:text-emerald-500/30'
                    }`}
                  >
                    <Check size={11} className="stroke-[3]" />
                  </button>
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-emerald-400">Lunch</span>
                      <span className="text-[10px] text-gray-500 font-bold">1:00 PM</span>
                    </div>
                    <h3 className={`text-xs font-bold mt-1.5 truncate ${
                      checkedMeals.lunch ? 'text-gray-500 line-through' : 'text-white'
                    }`}>
                      Grilled Herb Chicken Bowl
                    </h3>
                    <div className="flex items-center gap-1.5 mt-2 text-[9px] text-gray-500 font-semibold select-none">
                      <span className="text-white font-bold">580 kcal</span>
                      <span>•</span>
                      <span>48g P</span>
                      <span>•</span>
                      <span>45g C</span>
                      <span>•</span>
                      <span>15g F</span>
                    </div>
                  </div>
                </div>

                {/* Dinner */}
                <div 
                  onClick={() => toggleMeal('dinner')}
                  className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex items-start gap-3 select-none ${
                    checkedMeals.dinner
                      ? 'bg-emerald-500/5 border-emerald-500/30 hover:border-emerald-500/40'
                      : 'bg-[#18191c] border-[#222225] hover:border-[#3c4043]'
                  }`}
                >
                  <button 
                    type="button"
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 ${
                      checkedMeals.dinner
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-[#3c4043] hover:border-emerald-500 text-transparent hover:text-emerald-500/30'
                    }`}
                  >
                    <Check size={11} className="stroke-[3]" />
                  </button>
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-emerald-400">Dinner</span>
                      <span className="text-[10px] text-gray-500 font-bold">7:30 PM</span>
                    </div>
                    <h3 className={`text-xs font-bold mt-1.5 truncate ${
                      checkedMeals.dinner ? 'text-gray-500 line-through' : 'text-white'
                    }`}>
                      Pan-Seared Salmon & Greens
                    </h3>
                    <div className="flex items-center gap-1.5 mt-2 text-[9px] text-gray-500 font-semibold select-none">
                      <span className="text-white font-bold">520 kcal</span>
                      <span>•</span>
                      <span>42g P</span>
                      <span>•</span>
                      <span>10g C</span>
                      <span>•</span>
                      <span>24g F</span>
                    </div>
                  </div>
                </div>

                {/* Snack */}
                <div 
                  onClick={() => toggleMeal('snack')}
                  className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex items-start gap-3 select-none ${
                    checkedMeals.snack
                      ? 'bg-emerald-500/5 border-emerald-500/30 hover:border-emerald-500/40'
                      : 'bg-[#18191c] border-[#222225] hover:border-[#3c4043]'
                  }`}
                >
                  <button 
                    type="button"
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 ${
                      checkedMeals.snack
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-[#3c4043] hover:border-emerald-500 text-transparent hover:text-emerald-500/30'
                    }`}
                  >
                    <Check size={11} className="stroke-[3]" />
                  </button>
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-emerald-400">Snack</span>
                      <span className="text-[10px] text-gray-500 font-bold">4:30 PM</span>
                    </div>
                    <h3 className={`text-xs font-bold mt-1.5 truncate ${
                      checkedMeals.snack ? 'text-gray-500 line-through' : 'text-white'
                    }`}>
                      Greek Yogurt & Honey Parfait
                    </h3>
                    <div className="flex items-center gap-1.5 mt-2 text-[9px] text-gray-500 font-semibold select-none">
                      <span className="text-white font-bold">180 kcal</span>
                      <span>•</span>
                      <span>15g P</span>
                      <span>•</span>
                      <span>20g C</span>
                      <span>•</span>
                      <span>2g F</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Progress Summary Bottom Footer */}
              <div className="mt-6 pt-5 border-t border-[#1e1f20] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 font-medium">Daily Nutrition Target Logged:</span>
                  <span className="text-xs font-bold text-white bg-[#18191c] px-3 py-1 rounded-xl border border-[#222225] shadow-inner">
                    {eatenMealsCount} / 4 Meals Tracked
                  </span>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-48">
                  <div className="flex-1 h-2 bg-[#222225] rounded-full overflow-hidden relative">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-[#10b981] rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${eatenPercent}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                    />
                  </div>
                  <span className="text-xs font-extrabold text-emerald-400 w-10 text-right">{eatenPercent}%</span>
                </div>
              </div>

            </div>

            {/* ──── Smart BMI Analysis Card ──── */}
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl transition-all duration-300 hover:border-[#3c4043]">
              
              {/* Card Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                    <Activity size={20} className="text-purple-400 shrink-0" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white tracking-tight">Smart BMI Analysis</h2>
                    <p className="text-[10px] text-gray-500 mt-0.5">Last updated just now</p>
                  </div>
                </div>
                
                {/* Dynamically Styled Range Badge */}
                <span className={`px-3 py-1 text-[10px] font-bold rounded-full ${bmiMeta.badgeColor}`}>
                  {bmiMeta.label}
                </span>
              </div>

              {/* BMI Value Display */}
              <div className="flex items-baseline gap-4 mb-6">
                <span className="text-5xl font-black text-white tracking-tighter">{bmi}</span>
                <span className="text-xs text-gray-400 font-semibold flex items-center gap-1">
                  <Scale size={14} className="text-gray-500" /> kg/m²
                </span>
              </div>

              {/* Gradient Progress Indicator Slider Bar */}
              <div className="space-y-4 py-2">
                {/* Visual gradient track */}
                <div className="h-2.5 bg-gradient-to-r from-cyan-400 via-emerald-400 via-amber-400 to-rose-500 rounded-full relative">
                  
                  {/* Sliding Indicator Knob Node */}
                  <motion.div 
                    className="w-5 h-5 bg-white rounded-full shadow-lg absolute -top-1.25 flex items-center justify-center transition-shadow hover:shadow-xl cursor-grab active:cursor-grabbing shrink-0"
                    style={{ 
                      left: `${sliderPercentage}%`, 
                      border: `3.5px solid ${bmiMeta.themeColor}` 
                    }}
                    layout
                    transition={{ type: 'spring', stiffness: 80, damping: 15 }}
                  >
                    <div className="w-1 h-1 rounded-full bg-gray-500" />
                  </motion.div>
                </div>

                {/* Range Labels */}
                <div className="grid grid-cols-4 text-center text-[9px] font-extrabold tracking-widest text-gray-500 uppercase select-none">
                  <span className={bmi < 18.5 ? 'text-cyan-400 font-bold transition-colors' : ''}>Underweight</span>
                  <span className={bmi >= 18.5 && bmi < 25 ? 'text-emerald-400 font-bold transition-colors' : ''}>Healthy</span>
                  <span className={bmi >= 25 && bmi < 30 ? 'text-amber-400 font-bold transition-colors' : ''}>Overweight</span>
                  <span className={bmi >= 30 ? 'text-rose-400 font-bold transition-colors' : ''}>Obese</span>
                </div>
              </div>

              {/* Information Alert Advice Box */}
              <div className="bg-[#18191c] border border-[#222225] rounded-2xl p-4 flex gap-3.5 items-start mt-8">
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5" style={{ color: bmiMeta.themeColor, backgroundColor: bmiMeta.themeColor + '15' }}>
                  <Info size={16} />
                </div>
                <div className="text-xs leading-relaxed text-gray-400">
                  Your BMI is in the <strong className="text-white font-bold uppercase">{bmiMeta.label.toLowerCase()}</strong> range. 
                  For your height of <strong className="text-white">{biometrics.height}cm</strong>, a healthy weight is between <strong className="text-emerald-400">{healthyRange.min}kg</strong> and <strong className="text-emerald-400">{healthyRange.max}kg</strong>. 
                  <span className="block mt-1 text-gray-500 font-medium">{bmiMeta.tip}</span>
                </div>
              </div>

            </div>

            {/* ──── Weight History SVG Chart Card ──── */}
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl transition-all duration-300 hover:border-[#3c4043]">
              
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
                    <TrendingUp size={20} className="text-blue-400 shrink-0" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white tracking-tight">Weight Journey</h2>
                    <p className="text-[10px] text-gray-500 mt-0.5">Historical trend (Last 6 Months)</p>
                  </div>
                </div>
                
                {/* Advanced View Link to WeightSubpage */}
                <span 
                  onClick={() => navigate('/health/weight')}
                  className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-all cursor-pointer flex items-center gap-1 group/link select-none shrink-0"
                >
                  Body Composition
                  <span className="inline-block transition-transform duration-200 group-hover/link:translate-x-1">
                    →
                  </span>
                </span>
              </div>

              {/* Dynamic Responsive SVG Trendline Graph */}
              <div className="w-full relative mt-2">
                <svg 
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
                  className="w-full h-auto overflow-visible select-none"
                >
                  <defs>
                    {/* Glow and fill gradients */}
                    <linearGradient id="chartFillGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                    </linearGradient>
                    <filter id="shadowGlow" x="-10%" y="-10%" width="120%" height="120%">
                      <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#3b82f6" floodOpacity="0.3" />
                    </filter>
                  </defs>

                  {/* Horizontal grid guide lines */}
                  <line x1={paddingX} y1={paddingY} x2={chartWidth - paddingX} y2={paddingY} stroke="#1e1f20" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1={paddingX} y1={chartHeight / 2} x2={chartWidth - paddingX} y2={chartHeight / 2} stroke="#1e1f20" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1={paddingX} y1={chartHeight - paddingY} x2={chartWidth - paddingX} y2={chartHeight - paddingY} stroke="#222225" strokeWidth="1" />

                  {/* Shaded Area Fill Under Line */}
                  <path d={areaD} fill="url(#chartFillGradient)" />

                  {/* Primary Glow Path Line */}
                  <path 
                    d={pathD} 
                    fill="none" 
                    stroke="#3b82f6" 
                    strokeWidth="3.5" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                    filter="url(#shadowGlow)"
                  />

                  {/* Nodes for data values */}
                  {points.map((p, i) => {
                    const isLast = i === points.length - 1;
                    return (
                      <g key={i} className="group/node cursor-pointer">
                        {/* Interactive trigger zone */}
                        <circle cx={p.x} cy={p.y} r="10" fill="transparent" />
                        
                        {/* Dot indicator */}
                        <circle 
                          cx={p.x} 
                          cy={p.y} 
                          r={isLast ? "5" : "4"} 
                          fill={isLast ? "#60a5fa" : "#1e1f20"} 
                          stroke={isLast ? "#ffffff" : "#3b82f6"} 
                          strokeWidth="2" 
                          className="transition-all duration-300 group-hover/node:r-6"
                        />

                        {/* Weight value tag hover tooltip */}
                        <text 
                          x={p.x} 
                          y={p.y - 12} 
                          fill="#ffffff" 
                          fontSize="9" 
                          fontWeight="bold"
                          textAnchor="middle"
                          className="opacity-0 group-hover/node:opacity-100 transition-opacity bg-black duration-200 pointer-events-none"
                        >
                          {p.weight} kg
                        </text>

                        {/* Bottom Month labels */}
                        <text 
                          x={p.x} 
                          y={chartHeight - 4} 
                          fill={isLast ? "#e3e3e3" : "#6b7280"} 
                          fontSize="9" 
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          {p.month}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

            </div>

            {/* ──── Sleep Tracker & Daily Logs Card ──── */}
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl transition-all duration-300 hover:border-[#3c4043]">
              
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                    <Moon size={20} className="text-indigo-400 shrink-0" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white tracking-tight">Sleep Log & Quality</h2>
                    <p className="text-[10px] text-gray-500 mt-0.5">Historical duration (Last 7 Days)</p>
                  </div>
                </div>
                
                {/* Advanced View Link to SleepSubpage */}
                <span 
                  onClick={() => navigate('/health/sleep')}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-all cursor-pointer flex items-center gap-1 group/link select-none shrink-0"
                >
                  Sleep Analysis
                  <span className="inline-block transition-transform duration-200 group-hover/link:translate-x-1">
                    →
                  </span>
                </span>
              </div>

              {/* Sleep Summary Quick Stats */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="p-3 bg-[#18191c] rounded-xl border border-[#222225] text-center">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500 block">Avg. Sleep</span>
                  <span className="text-lg font-extrabold text-white mt-1 block">{sleepMetrics.average} hrs</span>
                </div>
                <div className="p-3 bg-[#18191c] rounded-xl border border-[#222225] text-center">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500 block">Rested Ratio</span>
                  <span className="text-lg font-extrabold text-indigo-400 mt-1 block">{sleepMetrics.goodPercent}%</span>
                </div>
                <div className="p-3 bg-[#18191c] rounded-xl border border-[#222225] text-center">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500 block">Deep Sleep</span>
                  <span className="text-lg font-extrabold text-purple-400 mt-1 block">{sleepMetrics.deepNights} nights</span>
                </div>
              </div>

              {/* Dynamic SVG Sleep Bar Chart */}
              <div className="w-full relative py-2">
                <svg 
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
                  className="w-full h-auto overflow-visible select-none"
                >
                  <defs>
                    <linearGradient id="sleepPerfectGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.6" />
                    </linearGradient>
                    <linearGradient id="sleepLowGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#a78bfa" />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.6" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Guideline target at 7.5 hours */}
                  {(() => {
                    const targetY = chartHeight - paddingY - (7.5 / 12) * (chartHeight - paddingY * 2);
                    return (
                      <g>
                        <line x1={paddingX} y1={targetY} x2={chartWidth - paddingX} y2={targetY} stroke="#3f3f46" strokeDasharray="3 3" strokeWidth="1" />
                        <text x={chartWidth - paddingX + 5} y={targetY + 3} fill="#6b7280" fontSize="8" fontWeight="bold">7.5h Goal</text>
                      </g>
                    );
                  })()}

                  <line x1={paddingX} y1={chartHeight - paddingY} x2={chartWidth - paddingX} y2={chartHeight - paddingY} stroke="#222225" strokeWidth="1" />

                  {/* Dynamic Sleep bars */}
                  {sleepEntries.map((s, index) => {
                    const barWidth = 26;
                    const colWidth = (chartWidth - paddingX * 2) / (Math.max(2, sleepEntries.length) - 1 || 1);
                    const x = paddingX + index * colWidth - barWidth / 2;
                    
                    const barHeight = (s.hours / 12) * (chartHeight - paddingY * 2);
                    const y = chartHeight - paddingY - barHeight;
                    const isOptimal = s.hours >= 7.0;

                    return (
                      <g key={s.id} className="group/bar cursor-pointer">
                        {/* Interactive trigger boundary */}
                        <rect x={x - 6} y={paddingY} width={barWidth + 12} height={chartHeight - paddingY * 2} fill="transparent" />

                        {/* Visual Bar column */}
                        <motion.rect 
                          x={x} 
                          y={y} 
                          width={barWidth} 
                          height={barHeight} 
                          fill={isOptimal ? "url(#sleepPerfectGrad)" : "url(#sleepLowGrad)"}
                          rx="5"
                          ry="5"
                          initial={{ scaleY: 0, originY: 1 }}
                          animate={{ scaleY: 1 }}
                          transition={{ duration: 0.5, delay: index * 0.05 }}
                          className="transition-all duration-300 group-hover/bar:brightness-110"
                        />

                        {/* Quality indicator label inside bar top */}
                        <text 
                          x={x + barWidth / 2} 
                          y={y - 8} 
                          fill="#ffffff" 
                          fontSize="9" 
                          fontWeight="extrabold"
                          textAnchor="middle"
                          className="opacity-0 group-hover/bar:opacity-100 transition-opacity duration-200 pointer-events-none"
                        >
                          {s.hours}h ({s.quality})
                        </text>

                        {/* Week Day labels */}
                        <text 
                          x={x + barWidth / 2} 
                          y={chartHeight - 4} 
                          fill={index === sleepEntries.length - 1 ? "#e3e3e3" : "#6b7280"} 
                          fontSize="9" 
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          {s.day}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Inline Quick Logging Form Widget */}
              <div className="bg-[#18191c] border border-[#222225] rounded-2xl p-4 mt-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                  <Clock size={14} className="text-indigo-400" />
                  <span>Log Last Night's Sleep</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  
                  {/* Hours selector */}
                  <div className="space-y-1.5 md:col-span-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-400">Hours Slept</span>
                      <span className="text-indigo-400 font-bold">{logHours} hrs</span>
                    </div>
                    <input 
                      type="range" 
                      min="4" 
                      max="12" 
                      step="0.5"
                      value={logHours}
                      onChange={e => setLogHours(Number(e.target.value))}
                      className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-[#222225] rounded-full appearance-none"
                    />
                  </div>

                  {/* Quality select */}
                  <div className="space-y-1.5">
                    <span className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Sleep Quality</span>
                    <div className="flex bg-[#121318] p-1 border border-[#2b2c2f] rounded-xl gap-1">
                      {(['Restless', 'Good', 'Deep'] as const).map(q => {
                        const isSelected = logQuality === q;
                        return (
                          <button
                            key={q}
                            type="button"
                            onClick={() => setLogQuality(q)}
                            className={`flex-1 py-1 text-[9px] font-bold rounded-lg cursor-pointer transition-all ${
                              isSelected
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

                </div>

                {/* Log button */}
                <button 
                  onClick={handleAddSleep}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md active:scale-95 shrink-0"
                >
                  <Plus size={14} />
                  <span>Log Sleep Entry</span>
                </button>
              </div>

            </div>

          </div>
          
          {/* ──── Right Health Sidebar Column ──── */}
          <div className="space-y-6">
            
            {/* ──── Biometrics Card (Reference Image 2) ──── */}
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl transition-all duration-300 hover:border-[#3c4043]">
              
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#1e1f20]">
                <h2 className="text-base font-bold text-white tracking-tight">Biometrics</h2>
                
                <button 
                  onClick={() => setIsEditModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#34d399] hover:text-[#55f0b6] hover:bg-[#1a2d24] rounded-xl border border-transparent transition-all cursor-pointer"
                >
                  <Edit3 size={13} />
                  <span>Edit Profile</span>
                </button>
              </div>

              {/* Biometrics List Rows */}
              <div className="space-y-5 text-sm font-semibold">
                
                {/* Height */}
                <div className="flex items-center justify-between py-1">
                  <span className="text-gray-400 font-medium">Height</span>
                  <span className="text-white font-bold">{biometrics.height} cm</span>
                </div>

                {/* Weight */}
                <div className="flex items-center justify-between py-1">
                  <span className="text-gray-400 font-medium">Current Weight</span>
                  <span className="text-white font-bold">{biometrics.weight} kg</span>
                </div>

                {/* Age & DOB */}
                <div className="flex items-center justify-between py-1">
                  <span className="text-gray-400 font-medium">Age (DOB)</span>
                  <span className="text-white font-bold">{calculatedAge} yrs ({biometrics.dob})</span>
                </div>

                {/* Target Weight */}
                <div className="flex items-center justify-between py-1">
                  <span className="text-gray-400 font-medium">Target Weight</span>
                  <span className="text-emerald-400 font-bold">{biometrics.targetWeight} kg</span>
                </div>

                {/* Gender */}
                <div className="flex items-center justify-between py-1">
                  <span className="text-gray-400 font-medium">Gender</span>
                  <span className="text-white font-bold">{biometrics.gender}</span>
                </div>

              </div>

            </div>

            {/* ──── Daily Macronutrient Targets Card ──── */}
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl transition-all duration-300 hover:border-[#3c4043]">
              
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-base font-bold text-white tracking-tight">Daily Macronutrient Targets</h2>
                  <p className="text-[10px] text-gray-500 mt-0.5">Calculated nutritional balance</p>
                </div>
              
              </div>

              <div className="space-y-6">
                
                {/* Radial circular progress ring for calories */}
                <div className="flex flex-col items-center justify-center p-4 bg-[#18191c] rounded-2xl border border-[#222225] text-center">
                  <div className="w-24 h-24 relative flex items-center justify-center mb-3">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="transparent" stroke="#222225" strokeWidth="8" />
                      <motion.circle 
                        cx="50" 
                        cy="50" 
                        r="40" 
                        fill="transparent" 
                        stroke="#f59e0b" 
                        strokeWidth="8" 
                        strokeDasharray="251.2"
                        initial={{ strokeDashoffset: 251.2 }}
                        animate={{ strokeDashoffset: 251.2 - (251.2 * 1450) / 2200 }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                      <span className="text-lg font-black text-white">1,450</span>
                      <span className="text-[9px] text-gray-500 font-bold uppercase mt-1">kcal left</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-gray-400">Target: 2,200 kcal</span>
                </div>

                {/* Macro percentages bars list */}
                <div className="space-y-4">
                  {/* Protein */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-gray-400">Protein</span>
                      <span className="text-white font-bold">85g <span className="text-gray-500">/ 140g</span></span>
                    </div>
                    <div className="h-2 bg-[#222225] rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-rose-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${(85 / 140) * 100}%` }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                      />
                    </div>
                  </div>

                  {/* Carbs */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-gray-400">Carbohydrates</span>
                      <span className="text-white font-bold">190g <span className="text-gray-500">/ 240g</span></span>
                    </div>
                    <div className="h-2 bg-[#222225] rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-blue-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${(190 / 240) * 100}%` }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                      />
                    </div>
                  </div>

                  {/* Fats */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-gray-400">Healthy Fats</span>
                      <span className="text-white font-bold">45g <span className="text-gray-500">/ 75g</span></span>
                    </div>
                    <div className="h-2 bg-[#222225] rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-emerald-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${(45 / 75) * 100}%` }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                      />
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* ──── Dynamic Water Hydration Tracker Card ──── */}
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl transition-all duration-300 hover:border-[#3c4043]">
              
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Droplet size={18} className="text-blue-400 shrink-0" />
                  <h2 className="text-base font-bold text-white tracking-tight">Hydration Log</h2>
                </div>
                
                {/* Advanced View Link to HydrationSubpage */}
                <span 
                  onClick={() => navigate('/health/hydration')}
                  className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-all cursor-pointer flex items-center gap-1 group/link select-none shrink-0"
                >
                  Hydration Analysis
                  <span className="inline-block transition-transform duration-200 group-hover/link:translate-x-1">
                    →
                  </span>
                </span>
              </div>

              {/* Hydration Interactive cockpit section */}
              <div className="flex flex-col items-center justify-center py-4 space-y-5">
                
                {/* Wave circle progress indicator */}
                <div className="w-28 h-28 rounded-full border-4 border-[#2b2c2f] relative overflow-hidden flex items-center justify-center shadow-lg bg-[#0e0e11]">
                  
                  {/* Fluid Wave shape */}
                  <motion.div 
                    className="absolute bottom-0 left-0 right-0 bg-blue-500/70"
                    style={{ height: `${Math.min(100, (water / 2000) * 100)}%` }}
                    layout
                    transition={{ type: 'spring', stiffness: 35, damping: 10 }}
                  >
                    {/* Glowing secondary undulating overlay */}
                    <div className="absolute top-0 left-0 right-0 h-3 bg-blue-400/50 blur-[1px] animate-pulse" />
                  </motion.div>

                  {/* Percentage label in middle */}
                  <div className="z-10 flex flex-col items-center justify-center leading-none">
                    <span className="text-2xl font-black text-white drop-shadow-md">
                      {Math.round((water / 2000) * 100)}%
                    </span>
                    <span className="text-[8px] text-gray-400 font-bold uppercase tracking-widest mt-1">
                      Hydrated
                    </span>
                  </div>

                </div>

                {/* Hydrated fraction display */}
                <div className="text-center leading-tight">
                  <p className="text-sm font-bold text-white">{water} ml</p>
                  <p className="text-[10px] text-gray-500 mt-1">Daily Target: 2,000 ml</p>
                </div>

                {/* Addition Buttons */}
                <div className="grid grid-cols-2 gap-2 w-full pt-1.5">
                  <button 
                    onClick={() => handleAddWater(250)}
                    className="flex items-center justify-center gap-1 py-2 bg-[#18191c] hover:bg-blue-500/10 border border-[#2b2c2f] hover:border-blue-500/30 text-gray-300 hover:text-blue-400 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
                  >
                    <Plus size={14} />
                    <span>250 ml</span>
                  </button>

                  <button 
                    onClick={() => handleAddWater(500)}
                    className="flex items-center justify-center gap-1 py-2 bg-[#18191c] hover:bg-blue-500/10 border border-[#2b2c2f] hover:border-blue-500/30 text-gray-300 hover:text-blue-400 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
                  >
                    <Plus size={14} />
                    <span>500 ml</span>
                  </button>
                </div>

              </div>

            </div>

            {/* ──── Health Reports Generation Card ──── */}
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl transition-all duration-300 hover:border-[#3c4043]">
              
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <TrendingUp size={18} className="text-emerald-400 shrink-0" />
                  <h2 className="text-base font-bold text-white tracking-tight">Health Reports</h2>
                </div>
                
                {/* Advanced View Link to ReportsSubpage */}
                <span 
                  onClick={() => navigate('/health/reports')}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-all cursor-pointer flex items-center gap-1 group/link select-none shrink-0"
                >
                  View Reports
                  <span className="inline-block transition-transform duration-200 group-hover/link:translate-x-1">
                    →
                  </span>
                </span>
              </div>

              {/* Card content */}
              <div className="text-xs leading-relaxed text-gray-400">
                <p className="mb-4">
                  Access comprehensive biometric reports, export your sleep, hydration, and nutrition data to CSV, or generate printable executive summaries.
                </p>
                <div className="bg-[#18191c] border border-[#222225] rounded-xl p-4 flex gap-3 items-start select-none">
                  <Info size={16} className="text-gray-500 shrink-0 mt-0.5" />
                  <span className="text-[10px] text-gray-400 leading-relaxed font-semibold">
                    Synthesize monthly summaries and trigger data exports for deeper analysis.
                  </span>
                </div>
              </div>

            </div>

            {/* ──── Somatic Activity & Strain Card ──── */}
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl transition-all duration-300 hover:border-[#3c4043]">
              
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Activity size={18} className="text-rose-400 shrink-0" />
                  <h2 className="text-base font-bold text-white tracking-tight">Somatic Activity</h2>
                </div>
                
                {/* Advanced View Link to ActivitySubpage */}
                <span 
                  onClick={() => navigate('/health/activity')}
                  className="text-xs font-bold text-rose-400 hover:text-rose-300 transition-all cursor-pointer flex items-center gap-1 group/link select-none shrink-0"
                >
                  Activity Log
                  <span className="inline-block transition-transform duration-200 group-hover/link:translate-x-1">
                    →
                  </span>
                </span>
              </div>

              {/* Card content */}
              <div className="text-xs leading-relaxed text-gray-400">
                <p className="mb-4">
                  Track cardiovascular strain, weight lifting routines, and mindful flexibility. Record your daily workouts and calorie burn.
                </p>
                <div className="bg-[#18191c] border border-[#222225] rounded-xl p-4 flex gap-3 items-start select-none">
                  <Info size={16} className="text-gray-500 shrink-0 mt-0.5" />
                  <span className="text-[10px] text-gray-400 leading-relaxed font-semibold">
                    Monitor your weekly physiological strain and recovery cycles.
                  </span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ── Glassmorphic Edit Biometrics Profile Modal ── */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer"
              onClick={() => setIsEditModalOpen(false)}
            />

            {/* Modal Dialog Box */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: 'spring', duration: 0.32 }}
              className="w-full max-w-md bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative z-10"
            >
              
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
                <h3 className="text-sm sm:text-base font-bold text-white">Edit Health Profile</h3>
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-1 hover:bg-[#28292a] rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSaveProfile} className="flex-1 overflow-y-auto px-6 py-6 space-y-5 custom-scrollbar">
                
                {/* Height */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <label className="text-gray-400 uppercase tracking-wider text-[10px] font-bold">Height</label>
                    <span className="text-white font-bold">{editHeight} cm</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" 
                      min="120" 
                      max="220" 
                      value={editHeight}
                      onChange={e => setEditHeight(Number(e.target.value))}
                      className="flex-1 accent-emerald-500 cursor-pointer h-1.5 bg-[#222225] rounded-full appearance-none"
                    />
                    <input 
                      type="number" 
                      min="120" 
                      max="220" 
                      value={editHeight}
                      onChange={e => setEditHeight(Number(e.target.value))}
                      className="w-16 bg-[#18191c] border border-[#2b2c2f] rounded-xl text-center text-xs font-bold text-white py-1 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Weight */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <label className="text-gray-400 uppercase tracking-wider text-[10px] font-bold">Weight</label>
                    <span className="text-white font-bold">{editWeight} kg</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" 
                      min="40" 
                      max="160" 
                      value={editWeight}
                      onChange={e => setEditWeight(Number(e.target.value))}
                      className="flex-1 accent-emerald-500 cursor-pointer h-1.5 bg-[#222225] rounded-full appearance-none"
                    />
                    <input 
                      type="number" 
                      min="40" 
                      max="160" 
                      value={editWeight}
                      onChange={e => setEditWeight(Number(e.target.value))}
                      className="w-16 bg-[#18191c] border border-[#2b2c2f] rounded-xl text-center text-xs font-bold text-white py-1 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Target Weight */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <label className="text-gray-400 uppercase tracking-wider text-[10px] font-bold">Target Weight</label>
                    <span className="text-emerald-400 font-bold">{editTargetWeight} kg</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" 
                      min="40" 
                      max="160" 
                      value={editTargetWeight}
                      onChange={e => setEditTargetWeight(Number(e.target.value))}
                      className="flex-1 accent-emerald-500 cursor-pointer h-1.5 bg-[#222225] rounded-full appearance-none"
                    />
                    <input 
                      type="number" 
                      min="40" 
                      max="160" 
                      value={editTargetWeight}
                      onChange={e => setEditTargetWeight(Number(e.target.value))}
                      className="w-16 bg-[#18191c] border border-[#2b2c2f] rounded-xl text-center text-xs font-bold text-white py-1 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Date of Birth (DOB) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <label className="text-gray-400 uppercase tracking-wider text-[10px] font-bold">Date of Birth</label>
                    <span className="text-white font-bold">
                      {calculatedEditAge > 0 ? `${calculatedEditAge} yrs` : 'Invalid Date'}
                    </span>
                  </div>
                  <input 
                    type="date" 
                    value={editDob} 
                    onChange={e => setEditDob(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                    required
                  />
                </div>

                {/* Gender */}
                <div className="space-y-2">
                  <label className="block text-gray-400 uppercase tracking-wider text-[10px] font-bold mb-1.5">Gender</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Male', 'Female', 'Other'].map(g => {
                      const isSelected = editGender === g;
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setEditGender(g)}
                          className={`py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all select-none text-center ${
                            isSelected
                              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold'
                              : 'bg-[#18191c] border-[#2b2c2f] text-gray-400 hover:text-white hover:border-[#3c4043]'
                          }`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>

              </form>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-3 px-6 py-4.5 border-t border-[#1e1f20] shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-400 hover:text-white hover:bg-[#1a1b1e] rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={handleSaveProfile}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg active:scale-95"
                >
                  Save Changes
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

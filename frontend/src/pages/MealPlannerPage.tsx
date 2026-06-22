import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  X, 
  Calendar, 
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';

interface MealTemplate {
  id: string;
  name: string;
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
}

interface ScheduledMeal {
  id: string;
  date: string; // YYYY-MM-DD
  slot: string;
  templateId: string;
  time: string;
}

interface MealSlot {
  id: string;
  name: string;
  color: string;
}

const AVAILABLE_COLORS = [
  { name: 'Amber', bullet: 'bg-amber-400', badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20', colorCode: '#fbbf24' },
  { name: 'Blue', bullet: 'bg-blue-400', badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20', colorCode: '#60a5fa' },
  { name: 'Purple', bullet: 'bg-purple-400', badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20', colorCode: '#c084fc' },
  { name: 'Rose', bullet: 'bg-rose-400', badge: 'bg-rose-500/10 text-rose-400 border-rose-500/20', colorCode: '#f43f5e' },
  { name: 'Emerald', bullet: 'bg-emerald-400', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', colorCode: '#34d399' },
  { name: 'Cyan', bullet: 'bg-cyan-400', badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20', colorCode: '#22d3ee' },
  { name: 'Orange', bullet: 'bg-orange-400', badge: 'bg-orange-500/10 text-orange-400 border-orange-500/20', colorCode: '#fb923c' },
];

export const MealPlannerPage: React.FC = () => {
  const navigate = useNavigate();
  const { setPageTitle } = useNotebookContext();

  useEffect(() => {
    setPageTitle("Meal Planner & Scheduler");
  }, [setPageTitle]);

  // ── States ──
  
  // Custom Meal templates
  const [mealTemplates] = useState<MealTemplate[]>(() => {
    const saved = localStorage.getItem('fn_defined_meal_types');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse meal templates", e);
      }
    }
    return [
      { id: 'mt_1', name: 'Avocado Toast & Egg scramble', protein: 22, carbs: 30, fat: 18, calories: 420 },
      { id: 'mt_2', name: 'Grilled Herb Chicken Bowl', protein: 48, carbs: 45, fat: 15, calories: 580 },
      { id: 'mt_3', name: 'Pan-Seared Salmon & Greens', protein: 42, carbs: 10, fat: 24, calories: 520 },
      { id: 'mt_4', name: 'Greek Yogurt & Honey Parfait', protein: 15, carbs: 20, fat: 2, calories: 180 }
    ];
  });

  // Scheduled Meals
  const [scheduledMeals, setScheduledMeals] = useState<ScheduledMeal[]>(() => {
    const saved = localStorage.getItem('fn_scheduled_meals');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse scheduled meals", e);
      }
    }
    const todayDay = String(new Date().getDate());
    return [
      { id: 'sm_1', date: todayDay, slot: 'Breakfast', templateId: 'mt_1', time: '08:00' },
      { id: 'sm_2', date: todayDay, slot: 'Lunch', templateId: 'mt_2', time: '13:00' }
    ];
  });

  // Persistence

  useEffect(() => {
    localStorage.setItem('fn_scheduled_meals', JSON.stringify(scheduledMeals));
  }, [scheduledMeals]);


  // Active Month calendar tracker
  const [activeDate, setActiveDate] = useState(new Date());
  
  // Modal scheduler states
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);
  const selectedDayKey = selectedCalendarDate ? String(Number(selectedCalendarDate.split('-')[2])) : '';
  
  // Dynamic meal slots state
  const [mealSlots] = useState<MealSlot[]>(() => {
    const saved = localStorage.getItem('fn_meal_slots');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      { id: 'slot_breakfast', name: 'Breakfast', color: 'Amber' },
      { id: 'slot_lunch', name: 'Lunch', color: 'Blue' },
      { id: 'slot_dinner', name: 'Dinner', color: 'Purple' },
      { id: 'slot_snack', name: 'Snack', color: 'Rose' }
    ];
  });

  const [scheduleSlot, setScheduleSlot] = useState<string>('Breakfast');

  useEffect(() => {
    if (mealSlots.length > 0) {
      setScheduleSlot(mealSlots[0].name);
    }
  }, [mealSlots]);

  const [scheduleTemplateId, setScheduleTemplateId] = useState('');
  const [scheduleTime, setScheduleTime] = useState('08:00');

  // Sync modal select template to first available on open
  useEffect(() => {
    if (selectedCalendarDate && mealTemplates.length > 0) {
      setScheduleTemplateId(mealTemplates[0].id);
    }
  }, [selectedCalendarDate, mealTemplates]);

  // ── Operations ──

  const handleScheduleMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCalendarDate || !scheduleTemplateId) return;

    const dayKey = String(Number(selectedCalendarDate.split('-')[2]));

    const newScheduled: ScheduledMeal = {
      id: 'sm_' + Date.now(),
      date: dayKey,
      slot: scheduleSlot,
      templateId: scheduleTemplateId,
      time: scheduleTime
    };

    setScheduledMeals(prev => [...prev, newScheduled]);
  };

  const handleUnscheduleMeal = (id: string) => {
    setScheduledMeals(prev => prev.filter(sm => sm.id !== id));
  };

  // ── Month Offsets Calculation ──
  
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
    let startOffset = firstDay.getDay() - 1; // Adjust Monday as start day (0: Mon, 6: Sun)
    if (startOffset < 0) startOffset = 6;

    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    const cells: (string | null)[] = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push(dateStr);
    }
    return cells;
  }, [currentYear, currentMonth]);

  // Group scheduled meals by date for fast O(1) lookups
  const scheduledMealsByDate = useMemo(() => {
    const map: Record<string, ScheduledMeal[]> = {};
    scheduledMeals.forEach(sm => {
      if (!map[sm.date]) map[sm.date] = [];
      map[sm.date].push(sm);
    });
    return map;
  }, [scheduledMeals]);

  // Aggregate daily stats for calendar dates
  const dailyNutritionAggregates = useMemo(() => {
    const map: Record<string, { calories: number; protein: number; carbs: number; fat: number }> = {};
    
    Object.entries(scheduledMealsByDate).forEach(([date, meals]) => {
      let cal = 0, p = 0, c = 0, f = 0;
      meals.forEach(m => {
        const temp = mealTemplates.find(mt => mt.id === m.templateId);
        if (temp) {
          cal += temp.calories;
          p += temp.protein;
          c += temp.carbs;
          f += temp.fat;
        }
      });
      map[date] = { calories: cal, protein: p, carbs: c, fat: f };
    });
    
    return map;
  }, [scheduledMealsByDate, mealTemplates]);

  // Slot color mappings
  const slotTheme = (slotName: string) => {
    const slotObj = mealSlots.find(s => s.name.toLowerCase() === slotName.toLowerCase());
    const colorName = slotObj ? slotObj.color : 'Rose';
    const colorObj = AVAILABLE_COLORS.find(c => c.name === colorName) || AVAILABLE_COLORS[3];
    return { bullet: colorObj.bullet, badge: colorObj.badge };
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar">
      <div className="max-w-6xl mx-auto px-4 md:px-10 py-8 w-full space-y-6">

        {/* ── Sub-Header Navigation ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-[#1e1f20]">
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2 select-none">
              <Calendar size={22} className="text-emerald-400 shrink-0" />
              <span>Monthly Meal Planner</span>
            </h1>
            <p className="text-xs text-gray-500 mt-1 select-none">
              Map macros, schedule custom nutrition grids, and hit daily calorie thresholds.
            </p>
          </div>
          
          <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
            <button
              onClick={() => navigate('/health')}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#131314] hover:bg-[#1a1b1e] border border-[#2b2c2f] hover:border-[#3c4043] rounded-xl text-xs font-bold text-gray-300 hover:text-white transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
            >
              <ChevronLeft size={14} />
              <span>Back to Health Hub</span>
            </button>

            <button
              onClick={() => navigate('/nutrition-database')}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 border border-transparent rounded-xl text-xs font-bold text-white transition-all cursor-pointer shadow-lg active:scale-95 shrink-0"
            >
              <span>Manage Recipes & Slots</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* ── Grid Cockpit ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* ──── Full Width Column: Monthly Calendar View ──── */}
          <div className="lg:col-span-3 space-y-6">
            
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 relative overflow-hidden shadow-xl">
              
              {/* Calendar Month Header Selector */}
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

                <button
                  onClick={() => setActiveDate(new Date())}
                  className="flex items-center gap-1.5 text-[10px] font-extrabold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-3 py-1.5 rounded-xl cursor-pointer transition-all active:scale-95 shadow-sm"
                >
                  <Clock size={12} className="text-emerald-400" />
                  <span>This Month</span>
                </button>
              </div>

              {/* Day Headings Grid */}
              <div className="grid grid-cols-7 text-center text-[9px] font-extrabold uppercase tracking-widest text-gray-500 mb-2 select-none">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>

              {/* Monthly Days Calendar Cells Grid */}
              <div className="grid grid-cols-7 gap-2">
                {calendarCells.map((dateStr, index) => {
                  if (!dateStr) {
                    return <div key={`empty-${index}`} className="aspect-square bg-transparent border border-transparent rounded-2xl select-none" />;
                  }

                  const dayNum = Number(dateStr.split('-')[2]);
                  const dayKey = String(dayNum);
                  const meals = scheduledMealsByDate[dayKey] || [];
                  const dailyAgg = dailyNutritionAggregates[dayKey];
                  const hasMeals = meals.length > 0;

                  // Check if today
                  const isToday = new Date().toISOString().split('T')[0] === dateStr;

                  return (
                    <motion.div
                      key={dateStr}
                      whileHover={{ scale: 1.015 }}
                      onClick={() => setSelectedCalendarDate(dateStr)}
                      className={`aspect-square border rounded-2xl p-2 cursor-pointer flex flex-col justify-between transition-all duration-300 relative ${
                        isToday 
                          ? 'bg-[#14231b] border-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.15)]' 
                          : hasMeals
                            ? 'bg-[#18191c] border-[#2b2c2f] hover:border-[#3c4043]'
                            : 'bg-[#111214]/40 border-[#222225] hover:border-[#2b2c2f]'
                      }`}
                    >
                      {/* Top Label */}
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-extrabold leading-none ${isToday ? 'text-emerald-400' : 'text-gray-400'}`}>
                          {dayNum}
                        </span>
                        
                        {/* Dot indicator if has meals */}
                        {hasMeals && (
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                        )}
                      </div>

                      {/* Middle Badge / Badges List */}
                      {hasMeals && dailyAgg && (
                        <div className="my-1 shrink-0 select-none leading-none">
                          <span className="text-[9px] font-black text-emerald-400 block tracking-tight">
                            {dailyAgg.calories} kcal
                          </span>
                          <span className="text-[7px] text-gray-500 font-bold block mt-0.5 tracking-tight truncate">
                            {dailyAgg.protein}g P | {dailyAgg.carbs}g C
                          </span>
                        </div>
                      )}

                      {/* Small visual Scheduled slots bullets */}
                      <div className="flex gap-1 overflow-x-hidden mt-auto pt-0.5 shrink-0 select-none">
                        {meals.map(m => {
                          const theme = slotTheme(m.slot);
                          return (
                            <span 
                              key={m.id}
                              title={`${m.slot} scheduled`}
                              className={`w-1.5 h-1.5 rounded-full ${theme.bullet} shrink-0`} 
                            />
                          );
                        })}
                      </div>

                    </motion.div>
                  );
                })}
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* ── Glassmorphic Date Scheduler Modal ── */}
      <AnimatePresence>
        {selectedCalendarDate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer"
              onClick={() => setSelectedCalendarDate(null)}
            />

            {/* Modal Dialog */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: 'spring', duration: 0.32 }}
              className="w-full max-w-md bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative z-10"
            >
              
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
                <div className="leading-tight">
                  <h3 className="text-sm sm:text-base font-bold text-white">Schedule Nutrition</h3>
                  <p className="text-[10px] text-gray-500 mt-1 select-none font-semibold">
                    Planning for: {new Date(selectedCalendarDate).toLocaleDateString('default', { dateStyle: 'long' })}
                  </p>
                </div>
                <button 
                  onClick={() => setSelectedCalendarDate(null)}
                  className="p-1 hover:bg-[#28292a] rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body forms & lists */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 custom-scrollbar">
                
                {/* Schedule New Form */}
                <form onSubmit={handleScheduleMeal} className="space-y-4 bg-[#18191c] border border-[#222225] rounded-2xl p-4">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 mb-2 flex items-center gap-1.5">
                    <Plus size={11} className="text-emerald-400" />
                    <span>Attach Nutrition Slot</span>
                  </h4>

                  {/* Slot selector */}
                  <div className="space-y-1">
                    <label className="block text-gray-500 text-[9px] font-bold uppercase mb-1">Time Slot</label>
                    <div className="grid grid-cols-4 gap-1">
                      {mealSlots.map(s => {
                        const isSelected = scheduleSlot === s.name;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setScheduleSlot(s.name)}
                            className={`py-1.5 rounded-lg border text-[9px] font-bold cursor-pointer transition-all select-none text-center ${
                              isSelected
                                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-extrabold shadow-sm'
                                : 'bg-[#121315] border-[#222225] text-gray-500 hover:text-white hover:border-[#2b2c2f]'
                            }`}
                          >
                            {s.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Select Recipe Template */}
                  <div className="space-y-1">
                    <label className="block text-gray-500 text-[9px] font-bold uppercase">Nutrition Template</label>
                    {mealTemplates.length === 0 ? (
                      <p className="text-[9px] text-rose-400 font-semibold leading-none pt-1">
                        Please define a template in the recipe database first.
                      </p>
                    ) : (
                      <select
                        value={scheduleTemplateId}
                        onChange={e => setScheduleTemplateId(e.target.value)}
                        className="w-full bg-[#121315] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none cursor-pointer"
                        required
                      >
                        {mealTemplates.map(t => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.calories} kcal)
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Scheduled Time and Button */}
                  <div className="grid grid-cols-2 gap-3 items-end">
                    <div className="space-y-1">
                      <label className="block text-gray-500 text-[9px] font-bold uppercase">Time Slot</label>
                      <input 
                        type="time" 
                        value={scheduleTime}
                        onChange={e => setScheduleTime(e.target.value)}
                        className="w-full bg-[#121315] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={mealTemplates.length === 0}
                      className="py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-800 disabled:text-gray-600 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow active:scale-95 h-9"
                    >
                      Schedule Meal
                    </button>
                  </div>

                </form>

                {/* Scheduled list feed for this date */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-500 mb-2">Scheduled List</h4>
                  
                  <div className="space-y-2">
                    {(scheduledMealsByDate[selectedDayKey] || []).map(m => {
                      const temp = mealTemplates.find(mt => mt.id === m.templateId);
                      const theme = slotTheme(m.slot);

                      return (
                        <div 
                          key={m.id}
                          className="p-3 bg-[#18191c]/80 border border-[#222225] rounded-xl flex items-center justify-between gap-3 leading-tight"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-widest rounded-md border ${theme.badge}`}>
                                {m.slot}
                              </span>
                              <span className="text-[10px] text-gray-500 font-semibold flex items-center gap-1">
                                <Clock size={10} />
                                {m.time}
                              </span>
                            </div>
                            
                            <h5 className="text-xs font-bold text-white mt-2 truncate">
                              {temp ? temp.name : 'Unknown Recipe'}
                            </h5>
                            
                            {temp && (
                              <div className="flex items-center gap-1.5 mt-1 text-[9px] text-gray-500 font-bold select-none">
                                <span className="text-emerald-400">{temp.calories} kcal</span>
                                <span>•</span>
                                <span>{temp.protein}g P | {temp.carbs}g C | {temp.fat}g F</span>
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleUnscheduleMeal(m.id)}
                            className="p-1 hover:bg-[#28292a] rounded-lg text-gray-600 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                            title="Unschedule meal"
                          >
                            <Trash2 size={13} />
                          </button>

                        </div>
                      );
                    })}

                    {(scheduledMealsByDate[selectedDayKey] || []).length === 0 && (
                      <div className="text-center py-8 border border-dashed border-[#222225] rounded-2xl select-none">
                        <p className="text-xs font-semibold text-gray-500">No nutrition slots planned for this day.</p>
                      </div>
                    )}
                  </div>

                </div>

              </div>

              {/* Footer actions */}
              <div className="px-6 py-4.5 border-t border-[#1e1f20] shrink-0 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedCalendarDate(null)}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg active:scale-95"
                >
                  Done Planning
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

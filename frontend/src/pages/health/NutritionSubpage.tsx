import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Utensils, Plus, Check, RotateCcw, Target, ChevronLeft, 
  Search, ShieldAlert, Sparkles, ChevronDown, ChevronUp, RefreshCw
} from 'lucide-react';
import type { MealLog } from '../../types/healthTypes';

interface NutritionSubpageProps {
  mealLogs: MealLog[];
  onToggleMeal: (id: string) => void;
  onAddCustomMeal: (name: string, slot: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack', cal: number, prot: number, carb: number, fat: number) => void;
  onSwapMeal: (id: string, newMeal: Partial<MealLog>) => void;
  setCurrentTab: (tab: string) => void;
}

const RECIPE_TEMPLATES = [
  { name: 'Oatmeal Berry Medley', calories: 380, protein: 14, carbs: 60, fat: 8, ingredients: ['1 cup rolled oats', '1/2 cup organic blueberries', '1 tbsp almond butter', '1 scoop vegan protein'] },
  { name: 'Avocado Toast & Egg scramble', calories: 420, protein: 22, carbs: 30, fat: 18, ingredients: ['2 slices sourdough bread', '1/2 mashed Haas avocado', '2 pasture-raised scrambled eggs', 'Microgreens'] },
  { name: 'Grilled Herb Chicken Bowl', calories: 580, protein: 48, carbs: 45, fat: 15, ingredients: ['150g grilled chicken breast', '1/2 cup brown quinoa', 'Roasted broccoli florets', 'Olive oil drizzle'] },
  { name: 'Tofu Buddha Bowl with Greens', calories: 490, protein: 26, carbs: 50, fat: 14, ingredients: ['150g organic baked tofu', 'Steamed baby kale', '1/2 cup jasmine rice', 'Sesame ginger sauce'] },
  { name: 'Pan-Seared Salmon & Greens', calories: 520, protein: 42, carbs: 10, fat: 24, ingredients: ['160g wild-caught salmon fillet', 'Steamed organic asparagus', '1/2 avocado', 'Lemon squeeze'] },
  { name: 'Greek Yogurt & Honey Parfait', calories: 180, protein: 15, carbs: 20, fat: 2, ingredients: ['1 cup non-fat Greek yogurt', '1 tbsp organic raw honey', '1/4 cup mixed nut granola'] }
];

export const NutritionSubpage: React.FC<NutritionSubpageProps> = ({
  mealLogs,
  onToggleMeal,
  onAddCustomMeal,
  onSwapMeal,
  setCurrentTab
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [expandedMealId, setExpandedMealId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [slot, setSlot] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'>('Breakfast');
  const [calories, setCalories] = useState<number>(450);
  const [protein, setProtein] = useState<number>(25);
  const [carbs, setCarbs] = useState<number>(40);
  const [fat, setFat] = useState<number>(10);

  // Calculations
  const targetCalories = 2200;
  const targetProtein = 140;
  const targetCarbs = 240;
  const targetFat = 75;

  const loggedStats = useMemo(() => {
    return mealLogs.filter(m => m.completed).reduce(
      (acc, m) => {
        acc.calories += m.calories;
        acc.protein += m.protein;
        acc.carbs += m.carbs;
        acc.fat += m.fat;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [mealLogs]);

  const caloriesLeft = Math.max(0, targetCalories - loggedStats.calories);
  const percentCalories = Math.round((loggedStats.calories / targetCalories) * 100);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    onAddCustomMeal(name, slot, calories, protein, carbs, fat);
    setName('');
    setIsAdding(false);
  };

  const handleSwap = (mealId: string, currentSlot: string) => {
    const filters = RECIPE_TEMPLATES.filter(r => r.name !== mealLogs.find(m => m.id === mealId)?.name);
    const randomRecipe = filters[Math.floor(Math.random() * filters.length)];
    onSwapMeal(mealId, {
      name: randomRecipe.name,
      calories: randomRecipe.calories,
      protein: randomRecipe.protein,
      carbs: randomRecipe.carbs,
      fat: randomRecipe.fat
    });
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
              <Utensils size={18} className="text-amber-400 shrink-0" />
              <span>Smart Nutrition Planner</span>
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5">Control macros and schedule performance nutrition</p>
          </div>
        </div>
        <button 
          onClick={() => setIsAdding(prev => !prev)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl cursor-pointer transition-all active:scale-95 shadow-lg shrink-0"
        >
          <Plus size={14} />
          <span>Quick Log Meal</span>
        </button>
      </div>

      {/* Macro circular indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Calorie target rings widget */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg flex flex-col items-center text-center justify-between h-72">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500 w-full text-left">Calorie Balance OS</span>
          
          <div className="w-32 h-32 relative flex items-center justify-center my-2">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="41" fill="transparent" stroke="#1f2023" strokeWidth="6" />
              <motion.circle 
                cx="50" 
                cy="50" 
                r="41" 
                fill="transparent" 
                stroke="#f59e0b" 
                strokeWidth="7" 
                strokeDasharray="257.6"
                initial={{ strokeDashoffset: 257.6 }}
                animate={{ strokeDashoffset: 257.6 - (257.6 * loggedStats.calories) / targetCalories }}
                transition={{ duration: 0.8 }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
              <span className="text-xl font-black text-white">{caloriesLeft}</span>
              <span className="text-[9px] text-gray-500 font-extrabold uppercase tracking-widest mt-1">kcal left</span>
            </div>
          </div>

          <div className="w-full flex justify-between items-center text-xs font-semibold px-4 pt-1.5 border-t border-[#1e1f20]">
            <div className="text-left">
              <span className="text-[9px] text-gray-500 block">Logged</span>
              <span className="text-white font-bold">{loggedStats.calories} kcal</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-gray-500 block">Target Limit</span>
              <span className="text-white font-bold">{targetCalories} kcal</span>
            </div>
          </div>
        </div>

        {/* Portions macro progress sliders */}
        <div className="lg:col-span-2 bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4.5 flex flex-col justify-between">
          <span className="text-[9px] font-extrabold uppercase tracking-widest text-gray-500">Macronutrients Gauge</span>
          
          <div className="space-y-4">
            
            {/* Protein slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-rose-400 font-bold">
                  <span className="w-2 h-2 rounded bg-rose-500" />
                  <span>Protein</span>
                </div>
                <span className="text-white font-black">{loggedStats.protein}g <span className="text-gray-500">/ {targetProtein}g</span></span>
              </div>
              <div className="h-2.5 bg-[#222225] rounded-full overflow-hidden relative">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${Math.min(100, (loggedStats.protein / targetProtein) * 100)}%` }} />
              </div>
            </div>

            {/* Carbs slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-blue-400 font-bold">
                  <span className="w-2 h-2 rounded bg-blue-500" />
                  <span>Carbohydrates</span>
                </div>
                <span className="text-white font-black">{loggedStats.carbs}g <span className="text-gray-500">/ {targetCarbs}g</span></span>
              </div>
              <div className="h-2.5 bg-[#222225] rounded-full overflow-hidden relative">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, (loggedStats.carbs / targetCarbs) * 100)}%` }} />
              </div>
            </div>

            {/* Fats slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <span className="w-2 h-2 rounded bg-emerald-500" />
                  <span>Healthy Fats</span>
                </div>
                <span className="text-white font-black">{loggedStats.fat}g <span className="text-gray-500">/ {targetFat}g</span></span>
              </div>
              <div className="h-2.5 bg-[#222225] rounded-full overflow-hidden relative">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, (loggedStats.fat / targetFat) * 100)}%` }} />
              </div>
            </div>

          </div>

          <div className="text-[10px] text-gray-500 font-semibold bg-[#18191c] p-2 rounded-xl border border-[#222225] text-center select-none mt-1">
            Bulk targets: 40% Carbs | 30% Protein | 30% Fats
          </div>
        </div>

      </div>

      {/* Adding custom meal form drawer overlay */}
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
                <Plus size={14} className="text-amber-400" />
                <span>Log Custom Performance Nutrition</span>
              </h3>
              <button onClick={() => setIsAdding(false)} className="text-xs text-gray-500 hover:text-white cursor-pointer">Close</button>
            </div>

            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end">
              <div className="md:col-span-2 space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Meal Description</span>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Whey Shake + Banana"
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-amber-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Schedule Slot</span>
                <select 
                  value={slot}
                  onChange={e => setSlot(e.target.value as any)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-amber-500 rounded-xl px-2 py-2 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Dinner">Dinner</option>
                  <option value="Snack">Snack</option>
                </select>
              </div>

              <div className="grid grid-cols-4 md:col-span-2 gap-2">
                <div className="space-y-1.5">
                  <span className="block text-[8px] font-bold text-gray-500 uppercase text-center">Calories</span>
                  <input type="number" value={calories} onChange={e => setCalories(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg text-center text-xs font-bold text-white py-1.5" />
                </div>
                <div className="space-y-1.5">
                  <span className="block text-[8px] font-bold text-gray-500 uppercase text-center">Prot (g)</span>
                  <input type="number" value={protein} onChange={e => setProtein(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg text-center text-xs font-bold text-white py-1.5" />
                </div>
                <div className="space-y-1.5">
                  <span className="block text-[8px] font-bold text-gray-500 uppercase text-center">Carbs</span>
                  <input type="number" value={carbs} onChange={e => setCarbs(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg text-center text-xs font-bold text-white py-1.5" />
                </div>
                <div className="space-y-1.5">
                  <span className="block text-[8px] font-bold text-gray-500 uppercase text-center">Fat (g)</span>
                  <input type="number" value={fat} onChange={e => setFat(Number(e.target.value))} className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg text-center text-xs font-bold text-white py-1.5" />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow active:scale-95 text-center shrink-0"
              >
                Log Meal
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Core meal timeline checker */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 shadow-lg space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Scheduled Meal checklist</h3>
        
        <div className="space-y-3">
          {mealLogs.map(m => {
            const isExp = expandedMealId === m.id;
            // find recipe templates matching this name to display ingredients
            const recipeInfo = RECIPE_TEMPLATES.find(r => r.name === m.name);
            return (
              <div 
                key={m.id} 
                className={`border rounded-2xl transition-all ${
                  m.completed 
                    ? 'bg-amber-500/5 border-amber-500/20' 
                    : 'bg-[#18191c]/50 border-[#222225]'
                }`}
              >
                <div className="p-4 flex items-center justify-between gap-4 text-xs">
                  
                  {/* Checkbox and Description */}
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <button 
                      onClick={() => onToggleMeal(m.id)}
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        m.completed 
                          ? 'bg-amber-500 border-amber-500 text-white' 
                          : 'border-[#3c4043] hover:border-amber-500 text-transparent hover:text-amber-500/30'
                      }`}
                    >
                      <Check size={11} className="stroke-[3]" />
                    </button>

                    <div className="min-w-0" onClick={() => setExpandedMealId(isExp ? null : m.id)}>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[9px] font-extrabold uppercase tracking-widest text-amber-400">{m.slot}</span>
                        <span className="text-[8px] text-gray-500">• Expand ingredients</span>
                      </div>
                      <h4 className={`font-bold text-sm mt-1 truncate cursor-pointer ${m.completed ? 'text-gray-500 line-through' : 'text-white'}`}>
                        {m.name}
                      </h4>
                    </div>
                  </div>

                  {/* Actions & Macros */}
                  <div className="flex items-center gap-4 shrink-0 font-bold">
                    <div className="text-right leading-tight select-none">
                      <span className="text-white text-sm block">{m.calories} kcal</span>
                      <span className="text-[9px] text-gray-500 block mt-0.5">{m.protein}g P | {m.carbs}g C | {m.fat}g F</span>
                    </div>

                    <button 
                      onClick={() => handleSwap(m.id, m.slot)}
                      title="Swap this meal"
                      className="p-2 bg-[#1c1d21] border border-[#2b2c2f] hover:border-amber-500/40 rounded-xl text-gray-500 hover:text-amber-400 transition-colors cursor-pointer"
                    >
                      <RefreshCw size={12} />
                    </button>
                  </div>

                </div>

                {/* Expanded ingredients breakdown checklist */}
                {isExp && recipeInfo && (
                  <div className="px-10 pb-4 pt-1 border-t border-[#222225]/40 text-[11px] leading-relaxed text-gray-400 space-y-2 select-none">
                    <span className="text-[8px] uppercase tracking-wider text-gray-500 block font-bold">Macro Ingredients list:</span>
                    <ul className="list-disc list-inside space-y-1">
                      {recipeInfo.ingredients.map((ing, i) => (
                        <li key={i} className="text-gray-300 font-semibold">{ing}</li>
                      ))}
                    </ul>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

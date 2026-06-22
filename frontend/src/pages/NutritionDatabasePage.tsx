import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  X, 
  Utensils, 
  Search,
  BookOpen,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotebookContext } from '../context/NotebookContext';
import { ConfirmationModal } from '../components/ConfirmationModal';

interface MealTemplate {
  id: string;
  name: string;
  protein: number;
  carbs: number;
  fat: number;
  calories: number;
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

export const NutritionDatabasePage: React.FC = () => {
  const navigate = useNavigate();
  const { setPageTitle } = useNotebookContext();

  useEffect(() => {
    setPageTitle("Nutrition Database");
  }, [setPageTitle]);

  // ── States ──
  
  // Custom Meal templates
  const [mealTemplates, setMealTemplates] = useState<MealTemplate[]>(() => {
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

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('fn_defined_meal_types', JSON.stringify(mealTemplates));
  }, [mealTemplates]);

  // Form: Create Template
  const [newTemplateName, setNewTemplateName] = useState('');
  const [newTemplateProtein, setNewTemplateProtein] = useState('');
  const [newTemplateCarbs, setNewTemplateCarbs] = useState('');
  const [newTemplateFat, setNewTemplateFat] = useState('');
  const [newTemplateCalories, setNewTemplateCalories] = useState('');

  // Search query
  const [searchQuery, setSearchQuery] = useState('');

  // Deletion modal state
  const [deleteTemplateId, setDeleteTemplateId] = useState<string | null>(null);

  // Dynamic meal slots state
  const [mealSlots, setMealSlots] = useState<MealSlot[]>(() => {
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

  useEffect(() => {
    localStorage.setItem('fn_meal_slots', JSON.stringify(mealSlots));
  }, [mealSlots]);

  // Slots Modal UI states
  const [isSlotModalOpen, setIsSlotModalOpen] = useState(false);
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [slotFormName, setSlotFormName] = useState('');
  const [slotFormColor, setSlotFormColor] = useState('Amber');

  const handleAddOrUpdateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotFormName.trim()) return;

    if (editingSlotId) {
      setMealSlots(prev => prev.map(s => {
        if (s.id === editingSlotId) {
          return { ...s, name: slotFormName.trim(), color: slotFormColor };
        }
        return s;
      }));
      setEditingSlotId(null);
    } else {
      const newSlot: MealSlot = {
        id: 'slot_' + Date.now(),
        name: slotFormName.trim(),
        color: slotFormColor
      };
      setMealSlots(prev => [...prev, newSlot]);
    }

    setSlotFormName('');
    setSlotFormColor('Amber');
  };

  const handleDeleteSlot = (id: string) => {
    setMealSlots(prev => prev.filter(s => s.id !== id));
    if (editingSlotId === id) {
      setEditingSlotId(null);
      setSlotFormName('');
      setSlotFormColor('Amber');
    }
  };

  const handleStartEditSlot = (slot: MealSlot) => {
    setEditingSlotId(slot.id);
    setSlotFormName(slot.name);
    setSlotFormColor(slot.color);
  };

  const handleCancelEditSlot = () => {
    setEditingSlotId(null);
    setSlotFormName('');
    setSlotFormColor('Amber');
  };

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Auto-calculated calories suggestion
  const autoCalculatedCalories = useMemo(() => {
    const p = Number(newTemplateProtein) || 0;
    const c = Number(newTemplateCarbs) || 0;
    const f = Number(newTemplateFat) || 0;
    return p * 4 + c * 4 + f * 9;
  }, [newTemplateProtein, newTemplateCarbs, newTemplateFat]);

  // Sync suggestions to Calories field input
  useEffect(() => {
    if (autoCalculatedCalories > 0) {
      setNewTemplateCalories(autoCalculatedCalories.toString());
    } else {
      setNewTemplateCalories('');
    }
  }, [autoCalculatedCalories]);

  // Reset page index on search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // ── Operations ──
  
  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTemplateName.trim()) return;

    const p = Number(newTemplateProtein) || 0;
    const c = Number(newTemplateCarbs) || 0;
    const f = Number(newTemplateFat) || 0;
    const cal = Number(newTemplateCalories) || autoCalculatedCalories;

    const newTemplate: MealTemplate = {
      id: 'mt_' + Date.now(),
      name: newTemplateName.trim(),
      protein: p,
      carbs: c,
      fat: f,
      calories: cal
    };

    setMealTemplates(prev => [newTemplate, ...prev]);
    
    // Reset Form
    setNewTemplateName('');
    setNewTemplateProtein('');
    setNewTemplateCarbs('');
    setNewTemplateFat('');
    setNewTemplateCalories('');
  };

  const handleDeleteTemplate = (id: string) => {
    setDeleteTemplateId(id);
  };

  const confirmDeleteTemplate = () => {
    if (!deleteTemplateId) return;

    // 1. Remove the recipe template
    setMealTemplates(prev => prev.filter(t => t.id !== deleteTemplateId));

    // 2. Remove all scheduled meals referencing this template ID from localStorage
    const savedMeals = localStorage.getItem('fn_scheduled_meals');
    if (savedMeals) {
      try {
        const meals = JSON.parse(savedMeals);
        if (Array.isArray(meals)) {
          const filteredMeals = meals.filter((m: any) => m.templateId !== deleteTemplateId);
          localStorage.setItem('fn_scheduled_meals', JSON.stringify(filteredMeals));
        }
      } catch (e) {
        console.error("Failed to update scheduled meals upon template deletion", e);
      }
    }

    setDeleteTemplateId(null);
  };

  // ── Filtered & Paginated List ──
  
  const filteredTemplates = useMemo(() => {
    if (!searchQuery.trim()) return mealTemplates;
    const query = searchQuery.toLowerCase();
    return mealTemplates.filter(t => t.name.toLowerCase().includes(query));
  }, [mealTemplates, searchQuery]);

  const totalPages = useMemo(() => {
    return Math.max(1, Math.ceil(filteredTemplates.length / itemsPerPage));
  }, [filteredTemplates]);

  // Clamped page slices
  const displayedTemplates = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTemplates.slice(start, start + itemsPerPage);
  }, [filteredTemplates, currentPage]);

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar">
      <div className="max-w-6xl mx-auto px-4 md:px-10 py-8 w-full space-y-6">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-[#1e1f20]">
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2 select-none">
              <BookOpen size={22} className="text-emerald-400 shrink-0" />
              <span>Recipes Database</span>
            </h1>
            <p className="text-xs text-gray-500 mt-1 select-none">
              Build your customized nutrition records for the calendar scheduler board.
            </p>
          </div>
          
          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
            <button
              onClick={() => setIsSlotModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#1c1d22] hover:bg-[#25272d] border border-[#2b2c2f] rounded-xl text-xs font-bold text-gray-300 hover:text-white transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
            >
              <Plus size={14} className="text-emerald-400" />
              <span>Manage Slots</span>
            </button>

            <button
              onClick={() => navigate('/meal-planner')}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#131314] hover:bg-[#1a1b1e] border border-[#2b2c2f] hover:border-[#3c4043] rounded-xl text-xs font-bold text-gray-300 hover:text-white transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
            >
              <ChevronLeft size={14} />
              <span>Return to Meal Planner</span>
            </button>
          </div>
        </div>

        {/* ── Two-Column Cockpit Layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* ──── Left Panel: Add Custom Meal ──── */}
          <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-5 relative overflow-hidden shadow-xl">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2 select-none">
              <Plus size={15} className="text-emerald-400" />
              <span>Add Custom Recipe</span>
            </h2>

            <form onSubmit={handleAddTemplate} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-gray-500 text-[10px] font-bold uppercase">Recipe Name *</label>
                <input 
                  type="text" 
                  placeholder="e.g. Protein Banana Pancakes"
                  value={newTemplateName}
                  onChange={e => setNewTemplateName(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none placeholder-gray-700 transition-all font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="block text-gray-500 text-[10px] font-bold uppercase">Prot (g)</label>
                  <input 
                    type="number" 
                    min="0"
                    max="200"
                    placeholder="g"
                    value={newTemplateProtein}
                    onChange={e => setNewTemplateProtein(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white text-center focus:outline-none transition-all font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-gray-500 text-[10px] font-bold uppercase">Carbs (g)</label>
                  <input 
                    type="number" 
                    min="0"
                    max="300"
                    placeholder="g"
                    value={newTemplateCarbs}
                    onChange={e => setNewTemplateCarbs(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white text-center focus:outline-none transition-all font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-gray-500 text-[10px] font-bold uppercase">Fat (g)</label>
                  <input 
                    type="number" 
                    min="0"
                    max="150"
                    placeholder="g"
                    value={newTemplateFat}
                    onChange={e => setNewTemplateFat(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white text-center focus:outline-none transition-all font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between select-none">
                  <label className="block text-gray-500 text-[10px] font-bold uppercase">Calories (kcal)</label>
                  {autoCalculatedCalories > 0 && (
                    <span className="text-[9px] text-emerald-400 font-bold">Suggested: {autoCalculatedCalories} kcal</span>
                  )}
                </div>
                <input 
                  type="number" 
                  min="0"
                  placeholder="e.g. 350"
                  value={newTemplateCalories}
                  onChange={e => setNewTemplateCalories(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none transition-all font-semibold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md active:scale-95"
              >
                Add Template to Database
              </button>
            </form>
          </div>

          {/* ──── Right Panel: Paginated Meal Types Database Management ──── */}
          <div className="lg:col-span-2 space-y-4">
            
            <div className="bg-[#131314] border border-[#2b2c2f] rounded-3xl p-6 shadow-xl flex flex-col min-h-[500px] justify-between">
              <div>
                
                {/* Search and Database Meta Count */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
                  <div className="select-none">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Utensils size={15} className="text-emerald-400" />
                      <span>Recipes Library</span>
                    </h3>
                    <p className="text-[10px] text-gray-500 mt-0.5">Total count: {filteredTemplates.length} matches</p>
                  </div>

                  {/* Search Bar Input */}
                  <div className="relative w-full sm:w-60 flex items-center">
                    <span className="absolute left-3.5 text-gray-600">
                      <Search size={14} />
                    </span>
                    <input 
                      type="text" 
                      placeholder="Search recipes..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full bg-[#18191c] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none placeholder-gray-600 transition-all font-medium"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-3.5 text-gray-500 hover:text-white"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Paginated Templates List */}
                <div className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {displayedTemplates.map(t => (
                      <motion.div 
                        key={t.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        className="p-4 bg-[#18191c] border border-[#222225] hover:border-[#2b2c2f] rounded-2xl flex items-center justify-between gap-4 transition-all shadow-sm"
                      >
                        <div className="min-w-0 flex-1 leading-tight">
                          <h4 className="text-xs sm:text-sm font-bold text-white truncate">{t.name}</h4>
                          <div className="flex items-center gap-2 mt-2 text-[10px] text-gray-500 font-bold select-none uppercase tracking-wider">
                            <span className="text-emerald-400 font-extrabold">{t.calories} kcal</span>
                            <span>•</span>
                            <span>{t.protein}g Protein</span>
                            <span>•</span>
                            <span>{t.carbs}g Carbs</span>
                            <span>•</span>
                            <span>{t.fat}g Fats</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteTemplate(t.id)}
                          className="p-2 hover:bg-[#28292a] rounded-xl text-gray-600 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                          title="Delete template recipe"
                        >
                          <Trash2 size={14} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {displayedTemplates.length === 0 && (
                    <div className="text-center py-16 border border-dashed border-[#222225] rounded-2xl select-none">
                      <Utensils className="mx-auto text-gray-700 mb-3" size={26} />
                      <p className="text-xs font-bold text-white">No recipes found</p>
                      <p className="text-[10px] text-gray-500 mt-1">Try tweaking your search terms or create a template.</p>
                    </div>
                  )}
                </div>

              </div>

              {/* Numerical Pagination Footer Controls */}
              {totalPages > 1 && (
                <div className="mt-8 pt-5 border-t border-[#1e1f20] flex flex-col sm:flex-row items-center justify-between gap-4 select-none">
                  
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                    Showing {Math.min(filteredTemplates.length, (currentPage - 1) * itemsPerPage + 1)}-{Math.min(filteredTemplates.length, currentPage * itemsPerPage)} of {filteredTemplates.length} recipes
                  </span>

                  <div className="flex items-center gap-1.5">
                    {/* First Page */}
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className="p-2 bg-[#18191c] hover:bg-[#222225] border border-[#2b2c2f] hover:border-[#3c4043] disabled:opacity-30 disabled:hover:bg-[#18191c] disabled:hover:border-[#2b2c2f] disabled:cursor-not-allowed rounded-lg text-xs font-bold text-gray-400 hover:text-white transition-all cursor-pointer"
                      title="First Page"
                    >
                      <ChevronsLeft size={13} />
                    </button>

                    {/* Prev Page */}
                    <button
                      onClick={handlePrevPage}
                      disabled={currentPage === 1}
                      className="p-2 bg-[#18191c] hover:bg-[#222225] border border-[#2b2c2f] hover:border-[#3c4043] disabled:opacity-30 disabled:hover:bg-[#18191c] disabled:hover:border-[#2b2c2f] disabled:cursor-not-allowed rounded-lg text-xs font-bold text-gray-400 hover:text-white transition-all cursor-pointer"
                      title="Previous Page"
                    >
                      <ChevronLeft size={13} />
                    </button>

                    {/* Pages Numerical Buttons */}
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => {
                      const isSelected = currentPage === p;
                      return (
                        <button
                          key={p}
                          onClick={() => setCurrentPage(p)}
                          className={`w-8 h-8 rounded-lg border text-xs font-extrabold cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                              : 'bg-[#18191c] border-[#2b2c2f] text-gray-400 hover:text-white hover:border-[#3c4043]'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}

                    {/* Next Page */}
                    <button
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                      className="p-2 bg-[#18191c] hover:bg-[#222225] border border-[#2b2c2f] hover:border-[#3c4043] disabled:opacity-30 disabled:hover:bg-[#18191c] disabled:hover:border-[#2b2c2f] disabled:cursor-not-allowed rounded-lg text-xs font-bold text-gray-400 hover:text-white transition-all cursor-pointer"
                      title="Next Page"
                    >
                      <ChevronRight size={13} />
                    </button>

                    {/* Last Page */}
                    <button
                      onClick={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                      className="p-2 bg-[#18191c] hover:bg-[#222225] border border-[#2b2c2f] hover:border-[#3c4043] disabled:opacity-30 disabled:hover:bg-[#18191c] disabled:hover:border-[#2b2c2f] disabled:cursor-not-allowed rounded-lg text-xs font-bold text-gray-400 hover:text-white transition-all cursor-pointer"
                      title="Last Page"
                    >
                      <ChevronsRight size={13} />
                    </button>
                  </div>

                </div>
              )}

            </div>

          </div>

        </div>

      </div>

      <ConfirmationModal
        isOpen={deleteTemplateId !== null}
        onClose={() => setDeleteTemplateId(null)}
        onConfirm={confirmDeleteTemplate}
        title="Delete Food Item"
        message="Deleting this food item will also remove that item from the planner. Are you sure you want to proceed?"
        confirmText="Delete Food"
        danger={true}
      />

      {/* ── Glassmorphic Slot Manager Modal ── */}
      <AnimatePresence>
        {isSlotModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer"
              onClick={() => {
                setIsSlotModalOpen(false);
                handleCancelEditSlot();
              }}
            />

            <motion.div 
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: 'spring', duration: 0.32 }}
              className="w-full max-w-md bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative z-10"
            >
              <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
                <div className="leading-tight">
                  <h3 className="text-sm sm:text-base font-bold text-white">Manage Time Slots</h3>
                  <p className="text-[10px] text-gray-500 mt-1 select-none font-semibold">
                    Customize labels and choose distinct visual dots for scheduled plans.
                  </p>
                </div>
                <button 
                  onClick={() => {
                    setIsSlotModalOpen(false);
                    handleCancelEditSlot();
                  }}
                  className="p-1 hover:bg-[#28292a] rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 custom-scrollbar">
                
                <div className="space-y-3">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-500 mb-2">Available Slots ({mealSlots.length})</h4>
                  
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                    {mealSlots.map(s => {
                      const colorObj = AVAILABLE_COLORS.find(c => c.name === s.color) || AVAILABLE_COLORS[3];
                      return (
                        <div 
                          key={s.id}
                          className="p-3 bg-[#18191c]/80 border border-[#222225] rounded-xl flex items-center justify-between gap-3 leading-tight"
                        >
                          <div className="flex items-center gap-2.5">
                            <span 
                              className={`w-3.5 h-3.5 rounded-full ${colorObj.bullet} shadow-sm shrink-0`} 
                            />
                            <span className="text-xs font-bold text-white">{s.name}</span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleStartEditSlot(s)}
                              className="p-1 hover:bg-[#28292a] rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                              title="Edit slot"
                            >
                              <BookOpen size={13} className="text-gray-500 hover:text-emerald-400" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSlot(s.id)}
                              className="p-1 hover:bg-[#28292a] rounded-lg text-gray-600 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Delete slot"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {mealSlots.length === 0 && (
                      <div className="text-center py-6 border border-dashed border-[#222225] rounded-xl select-none">
                        <p className="text-xs font-semibold text-gray-500">No time slots defined.</p>
                      </div>
                    )}
                  </div>
                </div>

                <form onSubmit={handleAddOrUpdateSlot} className="space-y-4 bg-[#18191c] border border-[#222225] rounded-2xl p-4">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 mb-2 flex items-center gap-1.5">
                    {editingSlotId ? <BookOpen size={11} /> : <Plus size={11} />}
                    <span>{editingSlotId ? 'Edit Slot Properties' : 'Create Custom Slot'}</span>
                  </h4>

                  <div className="space-y-1">
                    <label className="block text-gray-500 text-[9px] font-bold uppercase mb-1">Slot Name *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Afternoon Tea / Snacks"
                      value={slotFormName}
                      onChange={e => setSlotFormName(e.target.value)}
                      className="w-full bg-[#121315] border border-[#2b2c2f] focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none transition-all font-semibold"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-gray-500 text-[9px] font-bold uppercase mb-2.5">Choose Color Dot *</label>
                    <div className="flex items-center gap-3">
                      {AVAILABLE_COLORS.map(c => {
                        const isSelected = slotFormColor === c.name;
                        return (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => setSlotFormColor(c.name)}
                            className={`w-7 h-7 rounded-full ${c.bullet} hover:scale-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center relative ${
                              isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-[#131314]' : ''
                            }`}
                            title={c.name}
                          >
                            {isSelected && (
                              <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    {editingSlotId && (
                      <button
                        type="button"
                        onClick={handleCancelEditSlot}
                        className="flex-1 py-1.5 bg-[#121315] hover:bg-[#1a1b1e] border border-[#2b2c2f] text-gray-400 hover:text-white font-bold text-xs rounded-xl transition-all cursor-pointer text-center"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow active:scale-95 text-center"
                    >
                      {editingSlotId ? 'Save Changes' : 'Create Slot'}
                    </button>
                  </div>
                </form>

              </div>

              <div className="px-6 py-4.5 border-t border-[#1e1f20] shrink-0 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsSlotModalOpen(false);
                    handleCancelEditSlot();
                  }}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg active:scale-95"
                >
                  Done Managing
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

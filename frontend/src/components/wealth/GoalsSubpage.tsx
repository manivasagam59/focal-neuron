import React, { useState, useMemo } from 'react';
import { 
  Plus, Trash2, Edit3, X, Target, Calendar, CheckSquare, Sparkles,
  Award
} from 'lucide-react';
import type { SavingGoal, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency } from '../../utils/financeFormatter';

interface GoalsSubpageProps {
  goals: SavingGoal[];
  settings: WealthSettings;
  onAddGoal: (g: Omit<SavingGoal, 'id'>) => void;
  onEditGoal: (id: string, g: Partial<SavingGoal>) => void;
  onDeleteGoal: (id: string) => void;
}

export const GoalsSubpage: React.FC<GoalsSubpageProps> = ({
  goals,
  settings,
  onAddGoal,
  onEditGoal,
  onDeleteGoal
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  // UI state
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1); // default 1 year out
    return d.toISOString().split('T')[0];
  });
  const [category, setCategory] = useState<SavingGoal['category']>('Emergency');

  const categories: SavingGoal['category'][] = ['Emergency', 'Home', 'Vacation', 'Retirement', 'Education', 'Other'];

  // Calculations: Months remaining & monthly needed
  const goalCalculationsList = useMemo(() => {
    const today = new Date();
    return goals.map(g => {
      const target = g.targetAmount;
      const current = g.currentAmount;
      const pct = target > 0 ? Math.round((current / target) * 100) : 0;
      
      const deadlineDate = new Date(g.deadline);
      const diffMs = deadlineDate.getTime() - today.getTime();
      const diffDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
      const diffMonths = Math.max(1, Math.ceil(diffDays / 30));

      const remainingAmount = Math.max(0, target - current);
      const monthlyNeeded = remainingAmount > 0 ? remainingAmount / diffMonths : 0;
      const isCompleted = current >= target;

      return {
        ...g,
        pct,
        diffMonths,
        remainingAmount,
        monthlyNeeded,
        isCompleted
      };
    });
  }, [goals]);

  // Form helpers
  const handleOpenAdd = () => {
    setEditingId(null);
    setName('');
    setTargetAmount('');
    setCurrentAmount('');
    setDeadline(() => {
      const d = new Date();
      d.setFullYear(d.getFullYear() + 1);
      return d.toISOString().split('T')[0];
    });
    setCategory('Emergency');
    setIsOpen(true);
  };

  const handleOpenEdit = (g: SavingGoal) => {
    setEditingId(g.id);
    setName(g.name);
    setTargetAmount(g.targetAmount.toString());
    setCurrentAmount(g.currentAmount.toString());
    setDeadline(g.deadline);
    setCategory(g.category);
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !targetAmount) return;

    const tgt = parseFloat(targetAmount);
    const curr = parseFloat(currentAmount) || 0;
    if (isNaN(tgt) || tgt <= 0) return;

    const payload = {
      name,
      targetAmount: tgt,
      currentAmount: curr,
      deadline,
      category
    };

    if (editingId) {
      onEditGoal(editingId, payload);
    } else {
      onAddGoal(payload);
    }
    setIsOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* ── Header actions ── */}
      <div className="flex justify-between items-center pb-2 border-b border-[#222225]">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Savings & Milestones</h3>
          <p className="text-[9px] text-gray-500 mt-0.5">Fund emergency, education, or luxury goals</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md active:scale-95 shrink-0"
        >
          <Plus size={14} />
          <span>New Goal</span>
        </button>
      </div>

      {/* ── Goal Deck Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {goalCalculationsList.length === 0 ? (
          <div className="md:col-span-2 text-center py-20 border border-dashed border-[#222225] rounded-2xl">
            <Target className="mx-auto text-gray-700 mb-3" size={40} />
            <h4 className="text-sm font-bold text-white">No active savings targets</h4>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">Create goals to calculate how much you need to set aside monthly to acquire houses, vacations, or retire safely.</p>
          </div>
        ) : (
          goalCalculationsList.map(g => (
            <div 
              key={g.id}
              className={`bg-[#131314] border rounded-2xl p-5 shadow-lg flex flex-col justify-between hover:border-gray-700 transition-all duration-200 relative overflow-hidden ${
                g.isCompleted ? 'border-emerald-500/30 bg-gradient-to-tr from-[#0e1d15] to-[#131314]' : 'border-[#2b2c2f]'
              }`}
            >
              
              {/* Completed badge */}
              {g.isCompleted && (
                <div className="absolute top-2.5 right-12 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded text-[8px] flex items-center gap-1 uppercase tracking-wider">
                  <Award size={10} /> Completed
                </div>
              )}

              {/* Goal Row Header */}
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                    <Target size={18} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">{g.name}</h4>
                    <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider mt-0.5 inline-block">{g.category}</span>
                  </div>
                </div>

                <div className="flex gap-1 shrink-0">
                  <button onClick={() => handleOpenEdit(g)} className="p-1.5 hover:bg-[#28292a] text-gray-500 hover:text-white rounded transition-colors cursor-pointer">
                    <Edit3 size={12} />
                  </button>
                  <button onClick={() => onDeleteGoal(g.id)} className="p-1.5 hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 rounded transition-colors cursor-pointer">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              {/* Central progress rings and info bars */}
              <div className="grid grid-cols-3 gap-4 items-center my-5">
                
                {/* SVG Progress Circle */}
                <div className="flex flex-col items-center justify-center relative w-16 h-16 mx-auto">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="16" fill="none" stroke="#222225" strokeWidth="2.5" />
                    <circle 
                      cx="18" 
                      cy="18" 
                      r="16" 
                      fill="none" 
                      stroke={g.isCompleted ? "#10b981" : "#fbbf24"} 
                      strokeWidth="2.5"
                      strokeDasharray="100.5"
                      strokeDashoffset={100.5 - (100.5 * Math.min(100, g.pct)) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white">
                    {g.pct}%
                  </div>
                </div>

                {/* Progress details */}
                <div className="col-span-2 space-y-2 text-xs font-semibold leading-tight">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Current Balance:</span>
                    <span className="text-white font-bold">{formatCurrency(g.currentAmount, sym, ind)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Target Amount:</span>
                    <span className="text-gray-500 font-bold">{formatCurrency(g.targetAmount, sym, ind)}</span>
                  </div>
                  <div className="h-px bg-[#222225]" />
                  <div className="flex justify-between items-center text-[9px] font-bold text-amber-400">
                    <div className="flex items-center gap-1">
                      <Calendar size={10} />
                      <span>By {g.deadline} ({g.diffMonths} mo)</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Monthly requirement planner widget */}
              <div className="p-3 bg-[#18191c]/60 border border-[#222225] rounded-xl flex items-center justify-between text-[11px] font-semibold">
                <div className="leading-tight">
                  <span className="text-gray-400">Monthly Contribution Needed</span>
                  <p className="text-[9px] text-gray-500 mt-0.5">To achieve by target deadline</p>
                </div>
                <span className={`text-xs font-black ${g.isCompleted ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {g.isCompleted ? (
                    <span className="flex items-center gap-1"><Sparkles size={11} /> Goal Secured!</span>
                  ) : (
                    `${formatCurrency(g.monthlyNeeded, sym, ind)} / mo`
                  )}
                </span>
              </div>

            </div>
          ))
        )}
      </div>

      {/* ── Form Modal ── */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer" onClick={() => setIsOpen(false)} />
          
          <div className="w-full max-w-sm bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1f20] shrink-0">
              <h3 className="text-sm font-bold text-white">{editingId ? 'Refine Savings Milestone' : 'Establish Savings Goal'}</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Goal Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Tesla Downpayment, Emergency Fund..."
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

              {/* Category */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Goal Category</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {categories.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={`py-1.5 rounded-lg border text-[9px] font-bold transition-all cursor-pointer truncate ${
                        category === c
                          ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold'
                          : 'bg-[#18191c] border-[#2b2c2f] text-gray-500'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target & Current */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Target ({sym})</label>
                  <input 
                    type="number"
                    required
                    placeholder="e.g. 10000"
                    value={targetAmount}
                    onChange={e => setTargetAmount(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Saved Already ({sym})</label>
                  <input 
                    type="number"
                    placeholder="e.g. 1500"
                    value={currentAmount}
                    onChange={e => setCurrentAmount(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
              </div>

              {/* Deadline */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Goal Target Date</label>
                <input 
                  type="date"
                  required
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

            </form>

            <div className="flex justify-end gap-2 px-6 py-4 border-t border-[#1e1f20] shrink-0">
              <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit" onClick={handleSubmit} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg">
                Secure Goal
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

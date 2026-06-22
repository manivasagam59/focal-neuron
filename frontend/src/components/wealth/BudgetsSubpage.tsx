import React, { useState, useMemo } from 'react';
import { 
  Plus, Trash2, Edit3, X, AlertTriangle, AlertCircle, PiggyBank,
  CheckCircle, ShieldAlert
} from 'lucide-react';
import type { Budget, Transaction, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency } from '../../utils/financeFormatter';

interface BudgetsSubpageProps {
  budgets: Budget[];
  transactions: Transaction[];
  settings: WealthSettings;
  onAddBudget: (b: Omit<Budget, 'id'>) => void;
  onEditBudget: (id: string, b: Partial<Budget>) => void;
  onDeleteBudget: (id: string) => void;
}

export const BudgetsSubpage: React.FC<BudgetsSubpageProps> = ({
  budgets,
  transactions,
  settings,
  onAddBudget,
  onEditBudget,
  onDeleteBudget
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  // UI state
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form state
  const [category, setCategory] = useState('Food');
  const [limitAmount, setLimitAmount] = useState('');
  const [period, setPeriod] = useState<'monthly' | 'weekly'>('monthly');
  const [rollover, setRollover] = useState(false);

  const categories = [
    'Food', 'Housing', 'Entertainment', 'Transport', 'Utilities', 'Salary', 
    'Investments', 'Insurance', 'Rent', 'Shopping', 'Travel', 'Medical', 'Other'
  ];

  // Dynamic budget spending calculations
  const currentMonthStr = new Date().toISOString().slice(0, 7); // YYYY-MM
  
  const budgetProgressList = useMemo(() => {
    return budgets.map(b => {
      // Calculate total expense in this category this month
      const spent = transactions
        .filter(t => t.type === 'expense' && t.category === b.category && t.date.startsWith(currentMonthStr))
        .reduce((sum, t) => sum + t.amount, 0);

      const percent = b.limitAmount > 0 ? Math.round((spent / b.limitAmount) * 100) : 0;
      const remaining = Math.max(0, b.limitAmount - spent);
      const isOverspent = spent > b.limitAmount;
      const isWarning = percent >= 80 && percent <= 100;

      return {
        ...b,
        spent,
        percent,
        remaining,
        isOverspent,
        isWarning
      };
    });
  }, [budgets, transactions, currentMonthStr]);

  // Form helpers
  const handleOpenAdd = () => {
    setEditingId(null);
    setCategory('Food');
    setLimitAmount('');
    setPeriod('monthly');
    setRollover(false);
    setIsOpen(true);
  };

  const handleOpenEdit = (b: Budget) => {
    setEditingId(b.id);
    setCategory(b.category);
    setLimitAmount(b.limitAmount.toString());
    setPeriod(b.period);
    setRollover(b.rollover);
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!limitAmount) return;

    const amt = parseFloat(limitAmount);
    if (isNaN(amt) || amt <= 0) return;

    const payload = {
      category,
      limitAmount: amt,
      period,
      rollover
    };

    if (editingId) {
      onEditBudget(editingId, payload);
    } else {
      onAddBudget(payload);
    }
    setIsOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* ── Header actions ── */}
      <div className="flex justify-between items-center pb-2 border-b border-[#222225]">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Dynamic Budget Limits</h3>
          <p className="text-[9px] text-gray-500 mt-0.5">Control category expenditures for {currentMonthStr}</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md active:scale-95 shrink-0"
        >
          <Plus size={14} />
          <span>Set Budget</span>
        </button>
      </div>

      {/* ── Active Budget Cards Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {budgetProgressList.length === 0 ? (
          <div className="md:col-span-3 text-center py-16 border border-dashed border-[#222225] rounded-2xl">
            <PiggyBank className="mx-auto text-gray-700 mb-3" size={36} />
            <h4 className="text-sm font-bold text-white">No active budgets mapped</h4>
            <p className="text-xs text-gray-500 mt-1">Configure limits to restrict category spending and prevent overdrawing.</p>
          </div>
        ) : (
          budgetProgressList.map(b => {
            const isCritical = b.percent >= 100;
            const isWarning = b.percent >= 80 && b.percent < 100;

            return (
              <div 
                key={b.id}
                className={`bg-[#131314] border rounded-2xl p-5 shadow-lg flex flex-col justify-between h-48 transition-all hover:-translate-y-0.5 duration-200 ${
                  isCritical 
                    ? 'border-rose-500/30 bg-gradient-to-b from-[#181213] to-[#131314]' 
                    : isWarning
                      ? 'border-amber-500/30 bg-gradient-to-b from-[#181613] to-[#131314]'
                      : 'border-[#2b2c2f] hover:border-[#3c4043]'
                }`}
              >
                
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-sm text-white tracking-wide">{b.category}</h4>
                    <span className="text-[8px] font-black uppercase text-gray-500 bg-[#18191c] px-1.5 py-0.5 rounded border border-[#222225] mt-1 inline-block">
                      {b.period} {b.rollover ? '• Rollover' : ''}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1.5 shrink-0">
                    <button onClick={() => handleOpenEdit(b)} className="p-1 hover:bg-[#28292a] text-gray-500 hover:text-white rounded transition-colors cursor-pointer">
                      <Edit3 size={11} />
                    </button>
                    <button onClick={() => onDeleteBudget(b.id)} className="p-1 hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 rounded transition-colors cursor-pointer">
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>

                {/* Mid Progress Bars */}
                <div className="space-y-2 mt-4">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="text-[10px] text-gray-400">Spent: <b className="text-white">{formatCurrency(b.spent, sym, ind)}</b></span>
                    <span className="text-[10px] font-black text-gray-500">Limit: {formatCurrency(b.limitAmount, sym, ind)}</span>
                  </div>

                  <div className="h-2 bg-[#1c1d20] rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCritical 
                          ? 'bg-gradient-to-r from-rose-500 to-red-400' 
                          : isWarning
                            ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                            : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      }`}
                      style={{ width: `${Math.min(100, b.percent)}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[9px] font-bold">
                    <span className="text-gray-500">{b.percent}% of budget used</span>
                    <span className={isCritical ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-emerald-400'}>
                      {isCritical ? 'LIMIT EXCEEDED' : `${formatCurrency(b.remaining, sym, ind)} left`}
                    </span>
                  </div>
                </div>

                {/* Footer status alerts */}
                <div className="mt-3 pt-2 border-t border-[#222225] flex items-center gap-1.5 text-[9px] font-bold text-gray-400">
                  {isCritical ? (
                    <div className="flex items-center gap-1 text-rose-400">
                      <ShieldAlert size={12} />
                      <span>Overspending! Trim purchases immediately.</span>
                    </div>
                  ) : isWarning ? (
                    <div className="flex items-center gap-1 text-amber-400">
                      <AlertTriangle size={12} />
                      <span>Approaching limit threshold (80%+).</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-emerald-400">
                      <CheckCircle size={12} />
                      <span>Safe spending zone. Keep it up!</span>
                    </div>
                  )}
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* ── Form Modal ── */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer" onClick={() => setIsOpen(false)} />
          
          <div className="w-full max-w-sm bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
              <h3 className="text-sm font-bold text-white">{editingId ? 'Modify Budget Plan' : 'Define Category Limit'}</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
              
              {/* Category */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Target Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Limit Amount */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Limit Amount ({sym})</label>
                <input 
                  type="number"
                  required
                  placeholder="e.g. 500"
                  value={limitAmount}
                  onChange={e => setLimitAmount(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

              {/* Period selection */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Billing Frequency</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['monthly', 'weekly'] as const).map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriod(p)}
                      className={`py-2 rounded-xl border text-[10px] font-bold uppercase cursor-pointer transition-all ${
                        period === p
                          ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                          : 'bg-[#18191c] border-[#2b2c2f] text-gray-500'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rollover toggle */}
              <div className="flex items-center justify-between p-2.5 bg-[#18191c] border border-[#2b2c2f] rounded-xl">
                <div className="leading-tight">
                  <span className="text-[11px] font-bold text-white block">Rollover Surplus Balance</span>
                  <span className="text-[8px] text-gray-500">Carry over unused balance to next month</span>
                </div>
                <input 
                  type="checkbox"
                  checked={rollover}
                  onChange={e => setRollover(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

            </form>

            <div className="flex justify-end gap-2 px-6 py-4.5 border-t border-[#1e1f20] shrink-0">
              <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit" onClick={handleSubmit} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg">
                Activate Limit
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

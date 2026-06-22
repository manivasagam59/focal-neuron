import React, { useState } from 'react';
import { 
  Plus, Trash2, Edit3, X, Calendar, DollarSign, AlertCircle, RefreshCw,
  CheckCircle, ToggleLeft, ToggleRight
} from 'lucide-react';
import type { BillSubscription, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency } from '../../utils/financeFormatter';

interface BillsSubpageProps {
  bills: BillSubscription[];
  settings: WealthSettings;
  onAddBill: (b: Omit<BillSubscription, 'id'>) => void;
  onEditBill: (id: string, b: Partial<BillSubscription>) => void;
  onDeleteBill: (id: string) => void;
  onPayBill: (id: string) => void;
}

export const BillsSubpage: React.FC<BillsSubpageProps> = ({
  bills,
  settings,
  onAddBill,
  onEditBill,
  onDeleteBill,
  onPayBill
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  // UI state
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Utility');
  const [dueDate, setDueDate] = useState('');
  const [isRecurring, setIsRecurring] = useState(true);
  const [autoLog, setAutoLog] = useState(false);

  const categories = ['Utility', 'Rent', 'Insurance', 'OTT Subscription', 'Internet', 'Gym', 'Other'];

  // Form helpers
  const handleOpenAdd = () => {
    setEditingId(null);
    setName('');
    setAmount('');
    setCategory('Utility');
    setDueDate('');
    setIsRecurring(true);
    setAutoLog(false);
    setIsOpen(true);
  };

  const handleOpenEdit = (b: BillSubscription) => {
    setEditingId(b.id);
    setName(b.name);
    setAmount(b.amount.toString());
    setCategory(b.category);
    setDueDate(b.dueDate.toString());
    setIsRecurring(b.isRecurring);
    setAutoLog(b.autoLog);
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !amount || !dueDate) return;

    const amt = parseFloat(amount);
    const dateNum = parseInt(dueDate);

    if (isNaN(amt) || isNaN(dateNum) || dateNum < 1 || dateNum > 31) return;

    const payload = {
      name,
      amount: amt,
      category,
      dueDate: dateNum,
      isRecurring,
      autoLog
    };

    if (editingId) {
      onEditBill(editingId, payload);
    } else {
      onAddBill(payload);
    }
    setIsOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* ── Sub-header actions ── */}
      <div className="flex justify-between items-center pb-2 border-b border-[#222225]">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Sub subscriptions & bills</h3>
          <p className="text-[9px] text-gray-500 mt-0.5">Control auto-logged recurring payments and insurance premiums</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md active:scale-95 shrink-0"
        >
          <Plus size={14} />
          <span>Add Subscription</span>
        </button>
      </div>

      {/* ── Subscription Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {bills.length === 0 ? (
          <div className="md:col-span-3 text-center py-16 border border-dashed border-[#222225] rounded-2xl">
            <RefreshCw className="mx-auto text-gray-700 mb-3 animate-spin duration-3000" size={36} />
            <h4 className="text-sm font-bold text-white">No subscription bills mapped</h4>
            <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">Track recurring charges like Netflix or utility invoices. Toggle auto-log to automatically debit account sheets monthly.</p>
          </div>
        ) : (
          bills.map(b => {
            const currentMonth = new Date().toISOString().slice(0, 7);
            const isLoggedThisMonth = b.lastLoggedMonth === currentMonth;

            return (
              <div 
                key={b.id}
                className="bg-[#131314] border border-[#2b2c2f] hover:border-gray-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between h-44 transition-all"
              >
                
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-xs text-white block">{b.name}</h4>
                    <span className="text-[8px] text-gray-500 font-extrabold uppercase tracking-wider block mt-0.5">{b.category}</span>
                  </div>

                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => handleOpenEdit(b)} className="p-1 hover:bg-[#28292a] text-gray-500 hover:text-white rounded transition-colors cursor-pointer" title="Edit details">
                      <Edit3 size={11} />
                    </button>
                    <button onClick={() => onDeleteBill(b.id)} className="p-1 hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 rounded transition-colors cursor-pointer" title="Delete reminder">
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>

                {/* Central Amount display */}
                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-xl sm:text-2xl font-black text-white tracking-tight">{formatCurrency(b.amount, sym, ind)}</span>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-400">
                    <Calendar size={12} />
                    <span>Day {b.dueDate} of Month</span>
                  </div>
                </div>

                {/* Footer action to quick pay */}
                <div className="mt-3 pt-2.5 border-t border-[#222225] flex justify-between items-center text-[10px] font-bold">
                  <div className="flex items-center gap-1 text-gray-500 font-semibold">
                    {b.autoLog ? (
                      <span className="flex items-center gap-1 text-emerald-400"><CheckCircle size={11} /> Auto Logged</span>
                    ) : (
                      <span className="flex items-center gap-1"><AlertCircle size={11} /> Manual Pay</span>
                    )}
                  </div>
                  
                  <button 
                    onClick={() => onPayBill(b.id)}
                    disabled={isLoggedThisMonth}
                    className={`px-3 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                      isLoggedThisMonth
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 font-semibold opacity-80 cursor-default'
                        : 'bg-[#18191c] border-[#2b2c2f] text-white hover:bg-white hover:text-black hover:border-white'
                    }`}
                  >
                    {isLoggedThisMonth ? 'Paid This Month' : 'Mark as Paid'}
                  </button>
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
              <h3 className="text-sm font-bold text-white">{editingId ? 'Modify Subscription Profile' : 'Add Bill Reminder'}</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Subscription Title</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Netflix, Rent..."
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

              {/* Category */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Amount & Due Date */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Due Amount ({sym})</label>
                  <input 
                    type="number"
                    step="any"
                    required
                    placeholder="e.g. 14.99"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Due Day of Month (1-31)</label>
                  <input 
                    type="number"
                    min="1"
                    max="31"
                    required
                    placeholder="e.g. 5"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
              </div>

              {/* Auto log toggle */}
              <div className="flex items-center justify-between p-2.5 bg-[#18191c] border border-[#2b2c2f] rounded-xl">
                <div className="leading-tight">
                  <span className="text-[11px] font-bold text-white block">Auto Recurring Log</span>
                  <span className="text-[8px] text-gray-500">Log transaction ledger row automatically</span>
                </div>
                <input 
                  type="checkbox"
                  checked={autoLog}
                  onChange={e => setAutoLog(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

            </form>

            <div className="flex justify-end gap-2 px-6 py-4.5 border-t border-[#1e1f20] shrink-0">
              <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit" onClick={handleSubmit} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg">
                Secure Bill
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

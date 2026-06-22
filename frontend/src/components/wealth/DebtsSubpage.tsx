import React, { useState, useMemo } from 'react';
import { 
  Plus, Trash2, Edit3, X, CreditCard, Landmark, DollarSign, Calculator,
  TrendingDown, Percent, Calendar, ShieldAlert
} from 'lucide-react';
import type { Debt, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency } from '../../utils/financeFormatter';

interface DebtsSubpageProps {
  debts: Debt[];
  settings: WealthSettings;
  onAddDebt: (d: Omit<Debt, 'id'>) => void;
  onEditDebt: (id: string, d: Partial<Debt>) => void;
  onDeleteDebt: (id: string) => void;
}

export const DebtsSubpage: React.FC<DebtsSubpageProps> = ({
  debts,
  settings,
  onAddDebt,
  onEditDebt,
  onDeleteDebt
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  // UI state
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Selected debt for detailed amortization schedule simulation
  const [activeAmortizationId, setActiveAmortizationId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [type, setType] = useState<Debt['type']>('Personal');
  const [principal, setPrincipal] = useState('');
  const [balance, setBalance] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [durationMonths, setDurationMonths] = useState('');
  const [monthlyEmi, setMonthlyEmi] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);

  const debtTypes: Debt['type'][] = ['Credit Card', 'Personal Loan' as any, 'Home Loan' as any, 'Vehicle Loan' as any, 'EMI'];

  // Calculations
  const calculatedDebts = useMemo(() => {
    return debts.map(d => {
      const paid = Math.max(0, d.principal - d.balance);
      const pct = d.principal > 0 ? Math.round((paid / d.principal) * 100) : 0;
      
      // Safety assessment (Debt to principal ratio)
      const ratio = d.principal > 0 ? (d.balance / d.principal) * 100 : 0;

      return {
        ...d,
        paid,
        pct,
        ratio
      };
    });
  }, [debts]);

  const totalDebtBalance = calculatedDebts.reduce((sum, d) => sum + d.balance, 0);
  const totalPrincipal = calculatedDebts.reduce((sum, d) => sum + d.principal, 0);
  const totalMonthlyEmi = debts.reduce((sum, d) => sum + d.monthlyEmi, 0);

  // Form helpers
  const handleOpenAdd = () => {
    setEditingId(null);
    setName('');
    setType('Personal');
    setPrincipal('');
    setBalance('');
    setInterestRate('');
    setDurationMonths('');
    setMonthlyEmi('');
    setStartDate(new Date().toISOString().split('T')[0]);
    setIsOpen(true);
  };

  const handleOpenEdit = (d: Debt) => {
    setEditingId(d.id);
    setName(d.name);
    setType(d.type);
    setPrincipal(d.principal.toString());
    setBalance(d.balance.toString());
    setInterestRate(d.interestRate.toString());
    setDurationMonths(d.durationMonths.toString());
    setMonthlyEmi(d.monthlyEmi.toString());
    setStartDate(d.startDate);
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !principal || !balance || !interestRate || !durationMonths) return;

    const prc = parseFloat(principal);
    const bal = parseFloat(balance);
    const rate = parseFloat(interestRate);
    const dur = parseInt(durationMonths);
    
    let emi = parseFloat(monthlyEmi);
    if (isNaN(emi) || emi <= 0) {
      // Calculate EMI: P * r * (1 + r)^n / ((1 + r)^n - 1)
      const r = rate / 12 / 100;
      if (r > 0) {
        emi = (prc * r * Math.pow(1 + r, dur)) / (Math.pow(1 + r, dur) - 1);
      } else {
        emi = prc / dur;
      }
    }

    if (isNaN(prc) || isNaN(bal) || isNaN(rate) || isNaN(dur)) return;

    const payload = {
      name,
      type,
      principal: prc,
      balance: bal,
      interestRate: rate,
      durationMonths: dur,
      monthlyEmi: Math.round(emi * 100) / 100,
      startDate
    };

    if (editingId) {
      onEditDebt(editingId, payload);
    } else {
      onAddDebt(payload);
    }
    setIsOpen(false);
  };

  // Generate Amortization Schedule Simulator (12 months display for selected loan)
  const amortizationSchedule = useMemo(() => {
    if (!activeAmortizationId) return null;
    const debt = debts.find(d => d.id === activeAmortizationId);
    if (!debt) return null;

    const schedule: { month: number; principalPayment: number; interestPayment: number; remainingBalance: number }[] = [];
    const monthlyRate = debt.interestRate / 12 / 100;
    
    let remaining = debt.balance;
    const payment = debt.monthlyEmi;

    for (let m = 1; m <= Math.min(24, debt.durationMonths); m++) {
      if (remaining <= 0) break;

      const interest = remaining * monthlyRate;
      const principalPaid = Math.min(remaining, payment - interest);
      remaining = Math.max(0, remaining - principalPaid);

      schedule.push({
        month: m,
        principalPayment: Math.round(principalPaid * 100) / 100,
        interestPayment: Math.round(interest * 100) / 100,
        remainingBalance: Math.round(remaining * 100) / 100
      });
    }

    return {
      debt,
      schedule
    };
  }, [activeAmortizationId, debts]);

  return (
    <div className="space-y-6">
      
      {/* ── KPI Deck ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Total Outstanding Debt</span>
            <span className="text-2xl font-black text-rose-400 mt-1 block">{formatCurrency(totalDebtBalance, sym, ind)}</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
            <ShieldAlert size={16} />
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Combined Borrowed Capital</span>
            <span className="text-2xl font-black text-gray-400 mt-1 block">{formatCurrency(totalPrincipal, sym, ind)}</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#1e1f20] text-gray-500 flex items-center justify-center shrink-0 border border-[#222225]">
            <Landmark size={16} />
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Monthly EMIs Outflow</span>
            <span className="text-2xl font-black text-white mt-1 block">{formatCurrency(totalMonthlyEmi, sym, ind)}</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#1e1f20] text-gray-500 flex items-center justify-center shrink-0 border border-[#222225]">
            <Calculator size={16} />
          </div>
        </div>

      </div>

      {/* ── Sub-header actions ── */}
      <div className="flex justify-between items-center pb-2 border-b border-[#222225] pt-2">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Lending Registers</h3>
          <p className="text-[9px] text-gray-500 mt-0.5">Amortization timetables and repayment trackers</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md active:scale-95 shrink-0"
        >
          <Plus size={14} />
          <span>Record Loan</span>
        </button>
      </div>

      {/* ── Debt Registry Cards Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {calculatedDebts.length === 0 ? (
          <div className="md:col-span-2 text-center py-16 border border-dashed border-[#222225] rounded-2xl">
            <TrendingDown className="mx-auto text-gray-700 mb-3" size={36} />
            <h4 className="text-sm font-bold text-white">No active loan sheets recorded</h4>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">Input home mortgages, vehicle leases, or credit cards to simulator interest payoff speeds and calendar reminders.</p>
          </div>
        ) : (
          calculatedDebts.map(d => (
            <div 
              key={d.id}
              className={`bg-[#131314] border border-[#2b2c2f] hover:border-gray-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between h-48 transition-all ${
                activeAmortizationId === d.id ? 'border-amber-500/40 bg-gradient-to-r from-[#181510] to-[#131314]' : ''
              }`}
            >
              
              {/* Header */}
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                    <CreditCard size={15} />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-white block">{d.name}</h4>
                    <span className="text-[8px] text-gray-500 font-extrabold uppercase tracking-wider block mt-0.5">
                      {d.interestRate}% APR • {d.durationMonths} months
                    </span>
                  </div>
                </div>

                <div className="flex gap-1 shrink-0">
                  <button 
                    onClick={() => setActiveAmortizationId(activeAmortizationId === d.id ? null : d.id)}
                    className={`px-2 py-1 rounded text-[9px] font-bold border transition-all cursor-pointer ${
                      activeAmortizationId === d.id
                        ? 'bg-amber-500/10 border-amber-500 text-amber-400'
                        : 'bg-[#18191c] border-[#2b2c2f] text-gray-500 hover:text-white'
                    }`}
                  >
                    Amortization Schedule
                  </button>
                  <button onClick={() => handleOpenEdit(d)} className="p-1 hover:bg-[#28292a] text-gray-500 hover:text-white rounded transition-colors cursor-pointer">
                    <Edit3 size={11} />
                  </button>
                  <button onClick={() => onDeleteDebt(d.id)} className="p-1 hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 rounded transition-colors cursor-pointer">
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>

              {/* Progress bars */}
              <div className="space-y-2 mt-4">
                <div className="flex justify-between items-baseline text-[10px]">
                  <span className="text-gray-400">Paid: <b className="text-white">{formatCurrency(d.paid, sym, ind)}</b></span>
                  <span className="text-gray-500 font-bold">Remaining: {formatCurrency(d.balance, sym, ind)}</span>
                </div>

                <div className="h-1.5 bg-[#1c1d20] rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-rose-500 to-amber-500 rounded-full" style={{ width: `${d.pct}%` }} />
                </div>

                <div className="flex justify-between items-center text-[8px] font-bold text-gray-500 uppercase tracking-wider">
                  <span>{d.pct}% Paid Off</span>
                  <span className="text-rose-400">EMI: {formatCurrency(d.monthlyEmi, sym, ind)} / mo</span>
                </div>
              </div>

            </div>
          ))
        )}
      </div>

      {/* ── Amortization Schedule Simulator ── */}
      {amortizationSchedule && (
        <div className="bg-[#131314] border border-amber-500/20 rounded-2xl p-5 shadow-lg space-y-4 animate-in slide-in-from-top-4 duration-300">
          <div className="flex justify-between items-center pb-2 border-b border-[#222225]">
            <div className="flex items-center gap-2">
              <Calculator className="text-amber-400 shrink-0" size={15} />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Amortization Timetable for {amortizationSchedule.debt.name}
              </h4>
            </div>
            <button onClick={() => setActiveAmortizationId(null)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
              <X size={14} />
            </button>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-[11px] font-semibold text-gray-400 border-collapse">
              <thead>
                <tr className="border-b border-[#222225] pb-2 text-[9px] uppercase tracking-widest text-gray-500">
                  <th className="py-2">Month</th>
                  <th className="py-2">Scheduled Pay</th>
                  <th className="py-2">Interest Portion</th>
                  <th className="py-2">Principal Portion</th>
                  <th className="py-2 text-right">Remaining Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e1f20] text-white">
                {amortizationSchedule.schedule.map(s => (
                  <tr key={s.month} className="hover:bg-[#18191c]/25">
                    <td className="py-2.5">Month {s.month}</td>
                    <td className="py-2.5 font-black">{formatCurrency(amortizationSchedule.debt.monthlyEmi, sym, ind)}</td>
                    <td className="py-2.5 text-rose-400">{formatCurrency(s.interestPayment, sym, ind)}</td>
                    <td className="py-2.5 text-emerald-400">{formatCurrency(s.principalPayment, sym, ind)}</td>
                    <td className="py-2.5 text-right font-bold text-gray-300">{formatCurrency(s.remainingBalance, sym, ind)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[9px] text-gray-500 font-bold uppercase tracking-wider italic">
            * Simulates scheduled repayments based on simple monthly interest splits. (Showing first 24 installments)
          </p>
        </div>
      )}

      {/* ── Add/Edit Modal ── */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer" onClick={() => setIsOpen(false)} />
          
          <div className="w-full max-w-sm bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
              <h3 className="text-sm font-bold text-white">{editingId ? 'Modify Debt Sheets' : 'Establish Lending Sheet'}</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Loan Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Home Mortgage, Tesla Lease..."
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

              {/* Type */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Debt Type</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {debtTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Principal & Balance */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Principal Borrowed ({sym})</label>
                  <input 
                    type="number"
                    required
                    placeholder="e.g. 50000"
                    value={principal}
                    onChange={e => setPrincipal(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Current Balance ({sym})</label>
                  <input 
                    type="number"
                    required
                    placeholder="e.g. 45000"
                    value={balance}
                    onChange={e => setBalance(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
              </div>

              {/* Interest Rate & Duration */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Interest Rate (% APR)</label>
                  <input 
                    type="number"
                    step="any"
                    required
                    placeholder="e.g. 6.5"
                    value={interestRate}
                    onChange={e => setInterestRate(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Duration (months)</label>
                  <input 
                    type="number"
                    required
                    placeholder="e.g. 60"
                    value={durationMonths}
                    onChange={e => setDurationMonths(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
              </div>

              {/* Monthly EMI & Start Date */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Monthly EMI ({sym})</label>
                  <input 
                    type="number"
                    step="any"
                    placeholder="Auto-calculated if blank"
                    value={monthlyEmi}
                    onChange={e => setMonthlyEmi(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Start Date</label>
                  <input 
                    type="date"
                    required
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

            </form>

            <div className="flex justify-end gap-2 px-6 py-4.5 border-t border-[#1e1f20] shrink-0">
              <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit" onClick={handleSubmit} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg">
                Secure Loan
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

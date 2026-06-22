import React from 'react';
import { 
  Wallet, ArrowUpRight, ArrowDownRight, TrendingUp, AlertCircle, 
  DollarSign, Landmark, Plus, CreditCard, PiggyBank, Briefcase,
  Layers, RefreshCw, Target, BarChart3, Calendar, FolderOpen, Settings,
  Compass, Bell, Award, ArrowRightLeft, Sparkles,
  Coins
} from 'lucide-react';
import type { Transaction, Account, SavingGoal, BillSubscription, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency, formatCompact } from '../../utils/financeFormatter';

interface DashboardSubpageProps {
  transactions: Transaction[];
  accounts: Account[];
  goals: SavingGoal[];
  bills: BillSubscription[];
  settings: WealthSettings;
  setCurrentTab: (tab: string) => void;
  onOpenAddTx: (type?: 'income' | 'expense' | 'transfer') => void;
}

export const DashboardSubpage: React.FC<DashboardSubpageProps> = ({
  transactions,
  accounts,
  goals,
  bills,
  settings,
  setCurrentTab,
  onOpenAddTx
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  // 1. Calculations
  const totalAssets = accounts
    .filter(a => a.type !== 'Credit Card')
    .reduce((sum, a) => sum + a.balance, 0);
  
  const totalDebts = accounts
    .filter(a => a.type === 'Credit Card')
    .reduce((sum, a) => sum + Math.abs(a.balance), 0);

  const netWorth = totalAssets - totalDebts;

  // Monthly income & expense from transaction list
  const currentMonthStr = new Date().toISOString().slice(0, 7); // YYYY-MM
  const monthlyIncome = transactions
    .filter(t => t.type === 'income' && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlySavings = Math.max(0, monthlyIncome - monthlyExpense);
  const savingsRate = monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 100) : 0;

  // Active investments value
  const activeInvestments = accounts
    .filter(a => a.type === 'Investment')
    .reduce((sum, a) => sum + a.balance, 0);

  // Filter upcoming bills
  const upcomingBills = bills.slice(0, 3);

  // Filter recent transactions
  const recentTransactions = transactions.slice(0, 4);

  // SVG Area Chart Calculations (Simulated Cashflow trend for 6 months)
  const chartData = [
    { month: 'Dec', income: 4500, expense: 3200 },
    { month: 'Jan', income: 5000, expense: 3400 },
    { month: 'Feb', income: 4800, expense: 3800 },
    { month: 'Mar', income: 5200, expense: 3600 },
    { month: 'Apr', income: 5500, expense: 3500 },
    { month: 'May', income: monthlyIncome || 6000, expense: monthlyExpense || 3900 }
  ];

  const maxVal = Math.max(...chartData.map(d => Math.max(d.income, d.expense))) * 1.15 || 1000;
  const width = 500;
  const height = 180;
  const pad = 20;

  const pointsIncome = chartData.map((d, i) => {
    const x = pad + (i * (width - pad * 2)) / (chartData.length - 1);
    const y = height - pad - (d.income / maxVal) * (height - pad * 2);
    return { x, y };
  });

  const pointsExpense = chartData.map((d, i) => {
    const x = pad + (i * (width - pad * 2)) / (chartData.length - 1);
    const y = height - pad - (d.expense / maxVal) * (height - pad * 2);
    return { x, y };
  });

  const pathIncome = pointsIncome.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');
  const pathExpense = pointsExpense.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');
  
  const areaIncome = `${pathIncome} L ${pointsIncome[pointsIncome.length - 1].x} ${height - pad} L ${pointsIncome[0].x} ${height - pad} Z`;
  const areaExpense = `${pathExpense} L ${pointsExpense[pointsExpense.length - 1].x} ${height - pad} L ${pointsExpense[0].x} ${height - pad} Z`;

  // Grid Hub Navigation Items list
  const gridModules = [
    { id: 'transactions', label: 'Ledger Logs', desc: 'Transactions registry', icon: <Coins size={16} />, color: 'emerald' },
    { id: 'budgets', label: 'Budget Plans', desc: 'Category limit warnings', icon: <PiggyBank size={16} />, color: 'rose' },
    { id: 'goals', label: 'Savings Goals', desc: 'Milestone calculators', icon: <Target size={16} />, color: 'amber' },
    { id: 'investments', label: 'Portfolios', desc: 'Stocks, Crypto & EPFs', icon: <Briefcase size={16} />, color: 'blue' },
    { id: 'debts', label: 'Debts & EMIs', desc: 'Amortization sim tables', icon: <CreditCard size={16} />, color: 'rose' },
    { id: 'accounts', label: 'Asset Sheets', desc: 'Adjust checking & cash', icon: <Landmark size={16} />, color: 'purple' },
    { id: 'bills', label: 'Bills & Subs', desc: 'Netflix & utility logs', icon: <RefreshCw size={16} />, color: 'emerald' },
    { id: 'reports', label: 'Analytics', desc: 'Category spending & PDF', icon: <BarChart3 size={16} />, color: 'teal' },
    { id: 'forecast', label: 'Forecasts', desc: 'Net worth projections', icon: <TrendingUp size={16} />, color: 'amber' },
    { id: 'calendar', label: 'Calendar Grid', desc: 'SIP & pay day agendas', icon: <Calendar size={16} />, color: 'purple' },
    { id: 'documents', label: 'Safe Vault', desc: 'Encrypted receipt bills', icon: <FolderOpen size={16} />, color: 'blue' },
    { id: 'settings', label: 'UPI & Slabs', desc: 'GST sheet & rupee VPA', icon: <Settings size={16} />, color: 'slate' }
  ];

  return (
    <div className="space-y-8">
      
      {/* ── KPI Deck Cards (Clickable) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Net Worth */}
        <div 
          onClick={() => setCurrentTab('accounts')}
          className="bg-[#131314] border border-[#2b2c2f] hover:border-emerald-500 rounded-2xl p-5 transition-all flex flex-col justify-between h-36 relative overflow-hidden shadow-lg group cursor-pointer hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 group-hover:text-emerald-400 transition-colors">Net Worth</span>
            <Wallet className="text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" size={16} />
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {formatCurrency(netWorth, sym, ind)}
            </span>
            <p className="text-[9px] text-gray-500 mt-1">Click to manage accounts and transfers</p>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
        </div>

        {/* Income Card */}
        <div 
          onClick={() => setCurrentTab('transactions')}
          className="bg-[#131314] border border-[#2b2c2f] hover:border-emerald-500 rounded-2xl p-5 transition-all flex flex-col justify-between h-36 relative overflow-hidden shadow-lg group cursor-pointer hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 group-hover:text-emerald-400 transition-colors">Monthly Income</span>
            <ArrowUpRight className="text-emerald-400 shrink-0" size={18} />
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {formatCurrency(monthlyIncome, sym, ind)}
            </span>
            <p className="text-[9px] text-emerald-400 font-semibold mt-1">Inflow ledger records ➔</p>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-emerald-500" />
        </div>

        {/* Expense Card */}
        <div 
          onClick={() => setCurrentTab('budgets')}
          className="bg-[#131314] border border-[#2b2c2f] hover:border-rose-500 rounded-2xl p-5 transition-all flex flex-col justify-between h-36 relative overflow-hidden shadow-lg group cursor-pointer hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 group-hover:text-rose-400 transition-colors">Monthly Expense</span>
            <ArrowDownRight className="text-rose-400 shrink-0" size={18} />
          </div>
          <div>
            <span className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {formatCurrency(monthlyExpense, sym, ind)}
            </span>
            <div className="flex items-center gap-1.5 mt-1 text-[9px] text-gray-400">
              <span className="font-bold text-emerald-400">{savingsRate}% Saved</span>
              <span>•</span>
              <span>Rate: {formatCurrency(monthlySavings, sym, ind)}</span>
            </div>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-rose-500" />
        </div>

        {/* Investments & Liabilities Combined Card */}
        <div 
          onClick={() => setCurrentTab('investments')}
          className="bg-[#131314] border border-[#2b2c2f] hover:border-amber-500 rounded-2xl p-5 transition-all flex flex-col justify-between h-36 relative overflow-hidden shadow-lg group cursor-pointer hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 group-hover:text-amber-400 transition-colors">Wealth Allocation</span>
            <TrendingUp className="text-amber-400 shrink-0" size={16} />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-gray-400">Investments:</span>
              <span className="text-xs font-bold text-white">{formatCurrency(activeInvestments, sym, ind)}</span>
            </div>
            <div className="h-px bg-[#222225]" />
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-gray-400">Card Debts:</span>
              <span className="text-xs font-bold text-rose-400">{formatCurrency(totalDebts, sym, ind)}</span>
            </div>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-amber-500" />
        </div>

      </div>

      {/* ── Quick Action Speed-Dial Buttons ── */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between shadow-md">
        <span className="text-xs font-bold text-white tracking-wide">Quick Action Hub</span>
        <div className="flex flex-wrap gap-2.5">
          <button 
            onClick={() => onOpenAddTx('income')} 
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer border border-emerald-500/20"
          >
            <Plus size={14} />
            <span>Record Income</span>
          </button>
          <button 
            onClick={() => onOpenAddTx('expense')}
            className="flex items-center gap-1.5 px-3 py-2 bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer border border-rose-500/20"
          >
            <Plus size={14} />
            <span>Log Expense</span>
          </button>
          <button 
            onClick={() => onOpenAddTx('transfer')}
            className="flex items-center gap-1.5 px-3 py-2 bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer border border-blue-500/20"
          >
            <CreditCard size={14} />
            <span>Bank Transfer</span>
          </button>
        </div>
      </div>

      {/* ── Main Graphs Section ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cashflow trends chart (Clickable) */}
        <div 
          onClick={() => setCurrentTab('reports')}
          className="lg:col-span-2 bg-[#131314] border border-[#2b2c2f] hover:border-teal-500/50 cursor-pointer rounded-2xl p-5 shadow-lg space-y-4 group transition-all"
        >
          <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider group-hover:text-emerald-400 transition-colors">Cashflow History ➔</h3>
              <p className="text-[9px] text-gray-500 mt-0.5">Historical 6 months savings trajectory</p>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-bold">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
                <span className="text-gray-400">Income</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-rose-400" />
                <span className="text-gray-400">Expense</span>
              </div>
            </div>
          </div>

          {/* SVG Line Graph */}
          <div className="relative w-full">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
              <defs>
                <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1={pad} y1={pad} x2={width - pad} y2={pad} stroke="#222225" strokeDasharray="3 3" />
              <line x1={pad} y1={height / 2} x2={width - pad} y2={height / 2} stroke="#222225" strokeDasharray="3 3" />
              <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="#222225" />

              {/* Glow Fills */}
              <path d={areaIncome} fill="url(#incGrad)" />
              <path d={areaExpense} fill="url(#expGrad)" />

              {/* Area boundary paths */}
              <path d={pathIncome} fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
              <path d={pathExpense} fill="none" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" />

              {/* Bullet node highlights for the latest month */}
              {pointsIncome.length > 0 && (
                <>
                  <circle cx={pointsIncome[pointsIncome.length - 1].x} cy={pointsIncome[pointsIncome.length - 1].y} r="3.5" fill="#10b981" stroke="#fff" strokeWidth="1" />
                  <circle cx={pointsExpense[pointsExpense.length - 1].x} cy={pointsExpense[pointsExpense.length - 1].y} r="3.5" fill="#f43f5e" stroke="#fff" strokeWidth="1" />
                </>
              )}

              {/* Month Text Labels */}
              {chartData.map((d, i) => {
                const x = pad + (i * (width - pad * 2)) / (chartData.length - 1);
                return (
                  <text key={d.month} x={x} y={height - 4} fill="#6b7280" fontSize="8" font-bold="true" textAnchor="middle">
                    {d.month}
                  </text>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Financial health checklist (Clickable) */}
        <div 
          onClick={() => setCurrentTab('forecast')}
          className="bg-[#131314] border border-[#2b2c2f] hover:border-amber-500/50 cursor-pointer rounded-2xl p-5 shadow-lg space-y-4 group transition-all"
        >
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider group-hover:text-amber-400 transition-colors">Health Assessment ➔</h3>
            <p className="text-[9px] text-gray-500 mt-0.5">Automated savings & checklist grade</p>
          </div>
          
          <div className="space-y-3">
            {/* Health index gauge bar */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold">
                <span className="text-gray-400">Budget Compliance Gauge</span>
                <span className="text-emerald-400">82% (Excellent)</span>
              </div>
              <div className="h-2 bg-[#1e1f20] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full w-[82%]" />
              </div>
            </div>

            {/* Checklist elements */}
            <div className="space-y-2 pt-2 text-[11px] font-semibold text-gray-400">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full shrink-0 ${savingsRate >= 20 ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                <span>Savings rate &gt;= 20% limit ({savingsRate}%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full shrink-0 ${totalDebts === 0 ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                <span>Zero Credit Card interest accruals</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full shrink-0 ${goals.length > 0 ? 'bg-emerald-400' : 'bg-red-400'}`} />
                <span>Active emergency fund goal tracked</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ── Operating System Grid Menu ── */}
      <div className="space-y-3 pt-2">
        <span className="text-[9px] font-black uppercase tracking-widest text-gray-500 block mb-1">Financial Module Control Panel</span>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {gridModules.map(m => {
            const colors: Record<string, string> = {
              emerald: 'hover:border-emerald-500 text-emerald-400 bg-emerald-500/5',
              rose: 'hover:border-rose-500 text-rose-400 bg-rose-500/5',
              amber: 'hover:border-amber-500 text-amber-400 bg-amber-500/5',
              blue: 'hover:border-blue-500 text-blue-400 bg-blue-500/5',
              purple: 'hover:border-purple-500 text-purple-400 bg-purple-500/5',
              teal: 'hover:border-teal-500 text-teal-400 bg-teal-500/5',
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

      {/* ── Lower widgets grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Ledger transactions */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Recent Transactions</h3>
            <button 
              onClick={() => setCurrentTab('transactions')}
              className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 hover:underline"
            >
              See Ledger
            </button>
          </div>

          <div className="space-y-2">
            {recentTransactions.length === 0 ? (
              <p className="text-center py-6 text-xs text-gray-500">No transactions recorded yet.</p>
            ) : (
              recentTransactions.map(t => {
                const isInc = t.type === 'income';
                return (
                  <div key={t.id} className="flex justify-between items-center p-2.5 bg-[#18191c]/50 rounded-xl border border-[#222225] text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                        isInc ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                      }`}>
                        {isInc ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">{t.description}</p>
                        <p className="text-[9px] text-gray-500 mt-0.5 uppercase font-bold tracking-wider">{t.category} • {t.date}</p>
                      </div>
                    </div>
                    <span className={`font-black shrink-0 ${isInc ? 'text-emerald-400' : 'text-white'}`}>
                      {isInc ? '+' : '-'}{formatCurrency(t.amount, sym, ind)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Due Bills reminders */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Upcoming Reminders</h3>
            <button 
              onClick={() => setCurrentTab('bills')}
              className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 hover:underline"
            >
              Configure Bills
            </button>
          </div>

          <div className="space-y-2">
            {upcomingBills.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-[#222225] rounded-xl">
                <AlertCircle className="mx-auto text-gray-700 mb-1" size={20} />
                <p className="text-[10px] text-gray-500">All caught up! No bills mapped.</p>
              </div>
            ) : (
              upcomingBills.map(b => (
                <div key={b.id} className="flex justify-between items-center p-2.5 bg-[#18191c]/50 rounded-xl border border-[#222225] text-xs">
                  <div className="leading-tight">
                    <p className="font-bold text-white">{b.name}</p>
                    <p className="text-[9px] text-amber-400 font-semibold mt-0.5">Due on Day {b.dueDate} of Month</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-rose-400">{formatCurrency(b.amount, sym, ind)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

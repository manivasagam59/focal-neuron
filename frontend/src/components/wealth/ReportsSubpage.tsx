import React, { useState, useMemo } from 'react';
import { 
  FileText, Download, Calendar, Search, ArrowUpRight, ArrowDownRight, 
  Layers, Wallet, TrendingUp, Sparkles, Printer, X
} from 'lucide-react';
import type { Transaction, Account, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency, formatCompact } from '../../utils/financeFormatter';

interface ReportsSubpageProps {
  transactions: Transaction[];
  accounts: Account[];
  settings: WealthSettings;
}

export const ReportsSubpage: React.FC<ReportsSubpageProps> = ({
  transactions,
  accounts,
  settings
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  // Filter state
  const [reportMonth, setReportMonth] = useState(() => new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [isPdfOpen, setIsPdfOpen] = useState(false);

  // 1. Calculations for selected month
  const monthTransactions = useMemo(() => {
    return transactions.filter(t => t.date.startsWith(reportMonth));
  }, [transactions, reportMonth]);

  const monthIncome = useMemo(() => {
    return monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [monthTransactions]);

  const monthExpense = useMemo(() => {
    return monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [monthTransactions]);

  const netSavings = Math.max(0, monthIncome - monthExpense);
  const savingsRate = monthIncome > 0 ? Math.round((netSavings / monthIncome) * 100) : 0;

  // 2. Spending Category Distribution
  const categorySpends = useMemo(() => {
    const categories: Record<string, number> = {};
    let total = 0;
    monthTransactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categories[t.category] = (categories[t.category] || 0) + t.amount;
        total += t.amount;
      });

    const list = Object.entries(categories).map(([cat, val]) => {
      const pct = total > 0 ? Math.round((val / total) * 100) : 0;
      return { category: cat, amount: val, percent: pct };
    });

    return {
      list: list.sort((a,b) => b.amount - a.amount),
      total
    };
  }, [monthTransactions]);

  // SVG dimensions
  const width = 300;
  const height = 140;
  const pad = 20;

  // 3. Simulated net worth trajectory points over past 4 months
  const trajectoryData = [
    { label: 'Feb', value: 85000 },
    { label: 'Mar', value: 89000 },
    { label: 'Apr', value: 92000 },
    { label: 'May', value: 92000 + netSavings }
  ];

  const maxVal = Math.max(...trajectoryData.map(d => d.value)) * 1.1 || 10000;
  const minVal = Math.min(...trajectoryData.map(d => d.value)) * 0.9 || 0;

  const points = trajectoryData.map((d, i) => {
    const x = pad + (i * (width - pad * 2)) / (trajectoryData.length - 1);
    // scale y between pad and height - pad
    const y = height - pad - ((d.value - minVal) / (maxVal - minVal)) * (height - pad * 2);
    return { x, y };
  });

  const path = points.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');
  const area = `${path} L ${points[points.length - 1].x} ${height - pad} L ${points[0].x} ${height - pad} Z`;

  // PDF report print handler (simulated print download)
  const handlePrintSimulation = () => {
    setIsPdfOpen(true);
  };

  return (
    <div className="space-y-6">
      
      {/* ── Sub-header actions ── */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pb-2 border-b border-[#222225]">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Financial Statements & Analytics</h3>
          <p className="text-[9px] text-gray-500 mt-0.5">Category breakdowns, net worth growth schedules, and print invoices</p>
        </div>
        
        {/* Filters */}
        <div className="flex gap-2">
          <input 
            type="month"
            value={reportMonth}
            onChange={e => setReportMonth(e.target.value)}
            className="bg-[#131314] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold"
          />
          
          <button 
            onClick={handlePrintSimulation}
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md active:scale-95 shrink-0"
          >
            <Printer size={13} />
            <span>Generate PDF</span>
          </button>
        </div>
      </div>

      {/* ── Monthly Overview Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-[#131314] border border-[#2b2c2f] rounded-xl flex items-center justify-between text-xs font-semibold leading-tight shadow-md">
          <div>
            <span className="text-[9px] text-gray-500 uppercase block">Monthly Income Inflow</span>
            <span className="text-lg font-black text-emerald-400 block mt-1">{formatCurrency(monthIncome, sym, ind)}</span>
          </div>
          <ArrowUpRight className="text-emerald-400" size={16} />
        </div>
        
        <div className="p-4 bg-[#131314] border border-[#2b2c2f] rounded-xl flex items-center justify-between text-xs font-semibold leading-tight shadow-md">
          <div>
            <span className="text-[9px] text-gray-500 uppercase block">Monthly Expense Outflow</span>
            <span className="text-lg font-black text-rose-400 block mt-1">{formatCurrency(monthExpense, sym, ind)}</span>
          </div>
          <ArrowDownRight className="text-rose-400" size={16} />
        </div>

        <div className="p-4 bg-[#131314] border border-[#2b2c2f] rounded-xl flex items-center justify-between text-xs font-semibold leading-tight shadow-md">
          <div>
            <span className="text-[9px] text-gray-500 uppercase block">Net Savings Rate</span>
            <span className="text-lg font-black text-white block mt-1">
              {formatCurrency(netSavings, sym, ind)}
              <span className="text-[10px] text-emerald-400 ml-1.5 font-bold">({savingsRate}%)</span>
            </span>
          </div>
          <Sparkles className="text-amber-400" size={16} />
        </div>
      </div>

      {/* ── Lower Visual Reports Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Category spends list and progress bars */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-[#1e1f20]">
            Spending Category Spreads
          </h4>

          {categorySpends.list.length === 0 ? (
            <p className="text-center text-xs text-gray-500 py-12">No expenses logged for this month.</p>
          ) : (
            <div className="space-y-3.5 max-h-[190px] overflow-y-auto custom-scrollbar pr-1">
              {categorySpends.list.map(c => (
                <div key={c.category} className="space-y-1">
                  <div className="flex justify-between items-baseline text-xs font-semibold">
                    <span className="text-gray-400">{c.category}</span>
                    <span className="text-white font-bold">
                      {formatCurrency(c.amount, sym, ind)} <span className="text-[9px] text-gray-500">({c.percent}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#18191c] rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${c.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Net worth progress curve */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-[#1e1f20]">
            Net Worth Growth Curve
          </h4>

          {/* SVG Trajectory Chart */}
          <div className="relative w-full">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
              <defs>
                <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1={pad} y1={pad} x2={width - pad} y2={pad} stroke="#222225" strokeDasharray="3 3" />
              <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="#222225" />

              {/* Area & line paths */}
              <path d={area} fill="url(#growthGrad)" />
              <path d={path} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />

              {/* Bullets */}
              {points.map((p, i) => (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r="3" fill="#10b981" stroke="#fff" strokeWidth="1" />
                  {i === points.length - 1 && (
                    <text x={p.x - 5} y={p.y - 8} fill="#fff" fontSize="8" fontWeight="bold" textAnchor="end">
                      {formatCompact(trajectoryData[i].value, sym, ind)}
                    </text>
                  )}
                </g>
              ))}

              {/* Labels */}
              {trajectoryData.map((d, i) => {
                const x = pad + (i * (width - pad * 2)) / (trajectoryData.length - 1);
                return (
                  <text key={d.label} x={x} y={height - 4} fill="#6b7280" fontSize="8" fontWeight="bold" textAnchor="middle">
                    {d.label}
                  </text>
                );
              })}
            </svg>
          </div>
        </div>

      </div>

      {/* ── Glassmorphic PDF Print Mock Dialog ── */}
      {isPdfOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer" onClick={() => setIsPdfOpen(false)} />
          
          <div className="w-full max-w-2xl bg-white text-[#1f2937] rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden relative z-10 animate-in zoom-in-95 duration-200">
            
            {/* Toolbar header */}
            <div className="flex items-center justify-between px-6 py-4 bg-gray-100 border-b border-gray-200 shrink-0 select-none">
              <span className="text-xs font-bold text-gray-500 flex items-center gap-1.5">
                <FileText className="text-gray-600" size={14} />
                <span>Simulated Print PDF Viewer (Draft Mode)</span>
              </span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-all shadow"
                >
                  <Printer size={12} /> Print Document
                </button>
                <button 
                  onClick={() => setIsPdfOpen(false)}
                  className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-black transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Document sheet */}
            <div className="flex-1 overflow-y-auto px-10 py-10 space-y-8 font-sans bg-white custom-scrollbar select-text leading-relaxed">
              
              {/* PDF Banner */}
              <div className="flex justify-between items-start pb-6 border-b-2 border-gray-200">
                <div className="leading-tight">
                  <h2 className="text-xl font-black text-gray-900 tracking-wide uppercase">FocalNeuron Finance Hub</h2>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Personal Consolidated Balance Ledger</p>
                </div>
                <div className="text-right leading-none">
                  <span className="text-xs font-bold text-gray-500 uppercase">Statement Period</span>
                  <p className="text-sm font-black text-gray-900 mt-1">{reportMonth}</p>
                </div>
              </div>

              {/* PDF Content Deck */}
              <div className="grid grid-cols-3 gap-6 p-4 bg-gray-50 rounded-xl border border-gray-200 text-xs leading-tight font-semibold">
                <div>
                  <span className="text-[9px] text-gray-400 uppercase font-bold">Consolidated Income</span>
                  <p className="text-base font-black text-gray-900 mt-1">{formatCurrency(monthIncome, sym, ind)}</p>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 uppercase font-bold">Consolidated Outflow</span>
                  <p className="text-base font-black text-gray-900 mt-1">{formatCurrency(monthExpense, sym, ind)}</p>
                </div>
                <div>
                  <span className="text-[9px] text-gray-400 uppercase font-bold">Monthly Net Savings</span>
                  <p className="text-base font-black text-emerald-600 mt-1">{formatCurrency(netSavings, sym, ind)} ({savingsRate}%)</p>
                </div>
              </div>

              {/* Transactions list */}
              <div className="space-y-3">
                <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest pb-1 border-b border-gray-200">
                  Transactions Ledger Log
                </h3>

                <table className="w-full text-left text-[11px] font-semibold text-gray-500 border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 pb-1 text-[9px] uppercase tracking-widest text-gray-400">
                      <th className="py-2">Date</th>
                      <th className="py-2">Description</th>
                      <th className="py-2">Category</th>
                      <th className="py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-900">
                    {monthTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-4 text-center text-gray-400">No transactions recorded for statement.</td>
                      </tr>
                    ) : (
                      monthTransactions.map(t => (
                        <tr key={t.id}>
                          <td className="py-2">{t.date}</td>
                          <td className="py-2 font-bold text-gray-800">{t.description}</td>
                          <td className="py-2 text-gray-500">{t.category}</td>
                          <td className={`py-2 text-right font-black ${t.type === 'income' ? 'text-emerald-600' : 'text-gray-900'}`}>
                            {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount, sym, ind)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* PDF Footer signatures */}
              <div className="pt-10 flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                <span>Generated at {new Date().toISOString().slice(0, 10)}</span>
                <span className="italic border-t border-gray-300 pt-1 px-4">Authorized Signature Sheet</span>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, Sparkles, AlertCircle, ArrowUpRight, DollarSign, Calculator,
  Compass, BarChart
} from 'lucide-react';
import type { Transaction, Account, SavingGoal, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency, formatCompact } from '../../utils/financeFormatter';

interface ForecastSubpageProps {
  transactions: Transaction[];
  accounts: Account[];
  goals: SavingGoal[];
  settings: WealthSettings;
}

export const ForecastSubpage: React.FC<ForecastSubpageProps> = ({
  transactions,
  accounts,
  goals,
  settings
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  // Sliders for dynamic modeling
  const [modelInflation, setModelInflation] = useState<number>(5); // 5% inflation
  const [modelYield, setModelYield] = useState<number>(10); // 10% returns
  const [yearsAhead, setYearsAhead] = useState<number>(10);

  // 1. Core baseline data
  const totalAssets = accounts
    .filter(a => a.type !== 'Credit Card')
    .reduce((sum, a) => sum + a.balance, 0);

  const totalDebts = accounts
    .filter(a => a.type === 'Credit Card')
    .reduce((sum, a) => sum + Math.abs(a.balance), 0);

  const netWorth = totalAssets - totalDebts;

  // Average monthly savings rate past 30 days
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const monthlyIncome = transactions
    .filter(t => t.type === 'income' && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = transactions
    .filter(t => t.type === 'expense' && t.date.startsWith(currentMonthStr))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlySavings = Math.max(0, monthlyIncome - monthlyExpense) || 1200; // default backup

  // 2. Projections data loop
  const forecastProjection = useMemo(() => {
    const data: { year: number; principal: number; compounded: number }[] = [];
    let principalSum = netWorth;
    let compoundedSum = netWorth;
    
    const monthlyRate = (modelYield - modelInflation) / 12 / 100; // inflation adjusted real return rate
    const annualSavings = monthlySavings * 12;

    data.push({ year: 0, principal: netWorth, compounded: netWorth });

    for (let y = 1; y <= yearsAhead; y++) {
      // principal growth (no interest, just savings)
      principalSum += annualSavings;

      // compounded growth (savings + compounded interest)
      for (let m = 1; m <= 12; m++) {
        compoundedSum = compoundedSum * (1 + monthlyRate) + monthlySavings * (1 + monthlyRate);
      }

      data.push({
        year: y,
        principal: Math.round(principalSum),
        compounded: Math.max(0, Math.round(compoundedSum))
      });
    }

    return data;
  }, [netWorth, monthlySavings, modelYield, modelInflation, yearsAhead]);

  // SVG dimensions
  const width = 450;
  const height = 180;
  const pad = 25;

  const projectionPoints = useMemo(() => {
    if (forecastProjection.length === 0) return [];
    const maxVal = forecastProjection[forecastProjection.length - 1].compounded || 10000;
    const len = forecastProjection.length;

    return forecastProjection.map((d, index) => {
      const x = pad + (index * (width - pad * 2)) / (len - 1);
      const cy = height - pad - (d.compounded / maxVal) * (height - pad * 2);
      const py = height - pad - (d.principal / maxVal) * (height - pad * 2);
      return { x, cy, py };
    });
  }, [forecastProjection]);

  const pathCompounded = projectionPoints.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.cy}` : `${acc} L ${p.x} ${p.cy}`, '');
  const pathPrincipal = projectionPoints.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.py}` : `${acc} L ${p.x} ${p.py}`, '');

  const areaCompounded = `${pathCompounded} L ${projectionPoints[projectionPoints.length - 1].x} ${height - pad} L ${projectionPoints[0].x} ${height - pad} Z`;

  // Goal completion estimators
  const goalEstimators = useMemo(() => {
    return goals.map(g => {
      const remaining = g.targetAmount - g.currentAmount;
      if (remaining <= 0) return { ...g, monthsToHit: 0, deadlinePass: false };
      
      const monthsToHit = Math.ceil(remaining / monthlySavings);
      const targetDate = new Date();
      targetDate.setMonth(targetDate.getMonth() + monthsToHit);
      
      const deadlineDate = new Date(g.deadline);
      const deadlinePass = targetDate.getTime() > deadlineDate.getTime();

      return {
        ...g,
        monthsToHit,
        targetDateStr: targetDate.toISOString().slice(0, 10),
        deadlinePass
      };
    });
  }, [goals, monthlySavings]);

  return (
    <div className="space-y-6">
      
      {/* ── Sub-header actions ── */}
      <div className="pb-2 border-b border-[#222225]">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Predictive wealth projections</h3>
        <p className="text-[9px] text-gray-500 mt-0.5">Simulate future cashflows based on inflation, savings rate, and compounding yields</p>
      </div>

      {/* ── Main Chart and Slider controls ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Graph representation */}
        <div className="lg:col-span-2 bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-[#1e1f20]">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Net Savings Projections</h4>
              <p className="text-[9px] text-gray-500 mt-0.5">Real returns adjusted for inflation</p>
            </div>
            <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-wider">
              <div className="flex items-center gap-1.5 text-amber-400">
                <span className="w-2.5 h-2.5 rounded bg-amber-400" />
                <span>Compound growth</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-500">
                <span className="w-2.5 h-2.5 rounded bg-gray-600" />
                <span>Contributions</span>
              </div>
            </div>
          </div>

          <div className="relative w-full">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
              <defs>
                <linearGradient id="compGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid guides */}
              <line x1={pad} y1={pad} x2={width - pad} y2={pad} stroke="#1e1f20" strokeWidth="1" strokeDasharray="3 3" />
              <line x1={pad} y1={height - pad} x2={width - pad} y2={height - pad} stroke="#222225" />

              {/* Glow Area */}
              <path d={areaCompounded} fill="url(#compGrad)" />

              {/* Path Lines */}
              <path d={pathPrincipal} fill="none" stroke="#4b5563" strokeWidth="2" strokeDasharray="4 4" />
              <path d={pathCompounded} fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />

              {/* End Bullet node details */}
              {projectionPoints.length > 0 && (
                <>
                  {(() => {
                    const lp = projectionPoints[projectionPoints.length - 1];
                    const fd = forecastProjection[forecastProjection.length - 1];
                    return (
                      <g>
                        <circle cx={lp.x} cy={lp.cy} r="4" fill="#fbbf24" stroke="#fff" strokeWidth="1" />
                        <text x={lp.x - 10} y={lp.cy - 10} fill="#fff" fontSize="9" fontWeight="bold" textAnchor="end">
                          {formatCompact(fd.compounded, sym, ind)}
                        </text>
                      </g>
                    );
                  })()}
                </>
              )}

              {/* Label years */}
              <text x={pad} y={height - 4} fill="#6b7280" fontSize="8" fontWeight="bold" textAnchor="middle">Yr 0</text>
              <text x={width - pad} y={height - 4} fill="#fbbf24" fontSize="8" fontWeight="bold" textAnchor="middle">Yr {yearsAhead}</text>

            </svg>
          </div>
        </div>

        {/* Dynamic Model Control Sliders */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-1.5 pb-2 border-b border-[#1e1f20]">
            <Compass size={15} className="text-emerald-400 shrink-0" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Growth Adjusters</h4>
          </div>

          <div className="space-y-4 text-xs font-semibold">
            {/* Yield rate slider */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-gray-400">Assumed Asset Yield</span>
                <span className="text-white font-bold">{modelYield}% p.a.</span>
              </div>
              <input 
                type="range"
                min="1"
                max="25"
                step="0.5"
                value={modelYield}
                onChange={e => setModelYield(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-[#222225] rounded-full appearance-none"
              />
            </div>

            {/* Inflation slider */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-gray-400">Assumed Inflation rate</span>
                <span className="text-white font-bold">{modelInflation}% p.a.</span>
              </div>
              <input 
                type="range"
                min="0"
                max="15"
                step="0.5"
                value={modelInflation}
                onChange={e => setModelInflation(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-[#222225] rounded-full appearance-none"
              />
            </div>

            {/* Projections timeline */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[11px]">
                <span className="text-gray-400">Timeline Length</span>
                <span className="text-white font-bold">{yearsAhead} Years</span>
              </div>
              <input 
                type="range"
                min="5"
                max="30"
                step="1"
                value={yearsAhead}
                onChange={e => setYearsAhead(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-[#222225] rounded-full appearance-none"
              />
            </div>

            {/* Current savings indicators */}
            <div className="p-3 bg-[#18191c]/50 border border-[#222225] rounded-xl text-[10px] text-gray-500 font-semibold space-y-1 leading-normal">
              <div className="flex items-center gap-1 text-white font-bold uppercase text-[9px] mb-1">
                <Sparkles size={11} className="text-emerald-400" /> Modeller inputs:
              </div>
              <p>Baseline Capital: {formatCurrency(netWorth, sym, ind)}</p>
              <p>Annual Savings rate: {formatCurrency(monthlySavings * 12, sym, ind)} ({formatCurrency(monthlySavings, sym, ind)} / mo)</p>
            </div>

          </div>
        </div>

      </div>

      {/* ── Savings Goals timelines forecasts ── */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
        <h4 className="text-xs font-bold text-white uppercase tracking-wider pb-2 border-b border-[#1e1f20]">
          Savings Goal Completion Estimates
        </h4>

        {goalEstimators.length === 0 ? (
          <p className="text-center text-xs text-gray-500 py-6">No goals listed to calculate forecasts.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {goalEstimators.map(g => (
              <div key={g.id} className="p-3.5 bg-[#18191c]/40 border border-[#222225] rounded-xl flex items-center justify-between gap-4 text-xs font-semibold leading-tight">
                <div>
                  <h5 className="font-bold text-white text-xs">{g.name}</h5>
                  <p className="text-[9px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">Target: {formatCurrency(g.targetAmount, sym, ind)}</p>
                  
                  {g.monthsToHit === 0 ? (
                    <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest mt-2 inline-block">Goal Secured!</span>
                  ) : (
                    <div className="flex items-center gap-1 text-[9px] text-amber-400 mt-2">
                      <AlertCircle size={10} />
                      <span>Estimate: {g.monthsToHit} months ({g.targetDateStr})</span>
                    </div>
                  )}
                </div>

                {g.monthsToHit > 0 && (
                  <div className="text-right shrink-0">
                    {g.deadlinePass ? (
                      <span className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[8px] font-black uppercase rounded tracking-wider">
                        Late Warning
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-black uppercase rounded tracking-wider">
                        On Schedule
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

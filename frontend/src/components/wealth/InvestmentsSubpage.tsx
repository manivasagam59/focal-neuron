import React, { useState, useMemo } from 'react';
import { 
  Plus, Trash2, Edit3, X, Briefcase, TrendingUp, DollarSign, Calculator,
  PieChart, RefreshCw, Layers
} from 'lucide-react';
import type { InvestmentHolding, InvestmentTransaction, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency } from '../../utils/financeFormatter';

interface InvestmentsSubpageProps {
  holdings: InvestmentHolding[];
  transactions: InvestmentTransaction[];
  settings: WealthSettings;
  onAddHolding: (h: Omit<InvestmentHolding, 'id'>) => void;
  onEditHolding: (id: string, h: Partial<InvestmentHolding>) => void;
  onDeleteHolding: (id: string) => void;
  onLogTransaction: (holdingId: string, type: 'buy' | 'sell', qty: number, price: number, date: string) => void;
}

export const InvestmentsSubpage: React.FC<InvestmentsSubpageProps> = ({
  holdings,
  transactions,
  settings,
  onAddHolding,
  onEditHolding,
  onDeleteHolding,
  onLogTransaction
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  // Tabs for asset types
  const [activeAssetType, setActiveAssetType] = useState<string>('All');
  
  // UI state
  const [isHoldingOpen, setIsHoldingOpen] = useState(false);
  const [isBuySellOpen, setIsBuySellOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Holding form state
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<InvestmentHolding['type']>('Stock');
  const [quantity, setQuantity] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');

  // Buy/Sell form state
  const [selectedHoldingId, setSelectedHoldingId] = useState('');
  const [txType, setTxType] = useState<'buy' | 'sell'>('buy');
  const [txQty, setTxQty] = useState('');
  const [txPrice, setTxPrice] = useState('');
  const [txDate, setTxDate] = useState(() => new Date().toISOString().split('T')[0]);

  // CAGR Calculator State
  const [cagrPrincipal, setCagrPrincipal] = useState<number>(5000);
  const [cagrRate, setCagrRate] = useState<number>(12);
  const [cagrYears, setCagrYears] = useState<number>(10);
  const [cagrMonthly, setCagrMonthly] = useState<number>(500);

  const assetTypes = ['All', 'Stock', 'Mutual Fund', 'Crypto', 'Gold', 'EPF', 'PPF', 'NPS'];
  
  const holdingTypes: InvestmentHolding['type'][] = ['Stock', 'Mutual Fund', 'Crypto', 'Gold', 'EPF', 'PPF', 'NPS'];

  // Calculations
  const calculatedHoldings = useMemo(() => {
    return holdings.map(h => {
      const invested = h.quantity * h.buyPrice;
      const currentVal = h.quantity * h.currentPrice;
      const profitLoss = currentVal - invested;
      const profitLossPct = invested > 0 ? Math.round((profitLoss / invested) * 100) : 0;

      return {
        ...h,
        invested,
        currentVal,
        profitLoss,
        profitLossPct
      };
    });
  }, [holdings]);

  // Filtered holdings
  const filteredHoldings = useMemo(() => {
    if (activeAssetType === 'All') return calculatedHoldings;
    return calculatedHoldings.filter(h => h.type === activeAssetType);
  }, [calculatedHoldings, activeAssetType]);

  // Portfolio Totals
  const totalPortfolioValue = useMemo(() => {
    return calculatedHoldings.reduce((sum, h) => sum + h.currentVal, 0);
  }, [calculatedHoldings]);

  const totalInvestedValue = useMemo(() => {
    return calculatedHoldings.reduce((sum, h) => sum + h.invested, 0);
  }, [calculatedHoldings]);

  const totalProfitLoss = totalPortfolioValue - totalInvestedValue;
  const totalProfitLossPct = totalInvestedValue > 0 ? Math.round((totalProfitLoss / totalInvestedValue) * 100) : 0;

  // Donut chart slices mapping
  const allocationBreakdown = useMemo(() => {
    const categories: Record<string, number> = {};
    calculatedHoldings.forEach(h => {
      categories[h.type] = (categories[h.type] || 0) + h.currentVal;
    });

    const slices = Object.entries(categories).map(([cat, val], i) => {
      const percent = totalPortfolioValue > 0 ? Math.round((val / totalPortfolioValue) * 100) : 0;
      const colors = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#f43f5e', '#64748b', '#06b6d4'];
      return {
        name: cat,
        value: val,
        percent,
        color: colors[i % colors.length]
      };
    });

    return slices.sort((a,b) => b.value - a.value);
  }, [calculatedHoldings, totalPortfolioValue]);

  // Form helpers
  const handleOpenAdd = () => {
    setEditingId(null);
    setSymbol('');
    setName('');
    setType('Stock');
    setQuantity('');
    setBuyPrice('');
    setCurrentPrice('');
    setIsHoldingOpen(true);
  };

  const handleOpenEdit = (h: InvestmentHolding) => {
    setEditingId(h.id);
    setSymbol(h.symbol);
    setName(h.name);
    setType(h.type);
    setQuantity(h.quantity.toString());
    setBuyPrice(h.buyPrice.toString());
    setCurrentPrice(h.currentPrice.toString());
    setIsHoldingOpen(true);
  };

  const handleOpenBuySell = (holdingId: string) => {
    setSelectedHoldingId(holdingId);
    setTxType('buy');
    setTxQty('');
    setTxPrice('');
    setTxDate(new Date().toISOString().split('T')[0]);
    setIsBuySellOpen(true);
  };

  const handleHoldingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol || !name || !quantity || !buyPrice) return;

    const qty = parseFloat(quantity);
    const buy = parseFloat(buyPrice);
    const curr = parseFloat(currentPrice) || buy;

    if (isNaN(qty) || isNaN(buy)) return;

    const payload = {
      symbol: symbol.toUpperCase(),
      name,
      type,
      quantity: qty,
      buyPrice: buy,
      currentPrice: curr
    };

    if (editingId) {
      onEditHolding(editingId, payload);
    } else {
      onAddHolding(payload);
    }
    setIsHoldingOpen(false);
  };

  const handleBuySellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHoldingId || !txQty || !txPrice) return;

    const qty = parseFloat(txQty);
    const prc = parseFloat(txPrice);

    if (isNaN(qty) || isNaN(prc) || qty <= 0 || prc <= 0) return;

    onLogTransaction(selectedHoldingId, txType, qty, prc, txDate);
    setIsBuySellOpen(false);
  };

  // CAGR Growth Projections Calculator
  const cagrProjectionData = useMemo(() => {
    const dataPoints: { year: number; contribution: number; value: number }[] = [];
    const monthlyRate = cagrRate / 12 / 100;
    
    let accumulatedContribution = cagrPrincipal;
    let accumulatedValue = cagrPrincipal;

    dataPoints.push({ year: 0, contribution: cagrPrincipal, value: cagrPrincipal });

    for (let y = 1; y <= cagrYears; y++) {
      // Loop monthly
      for (let m = 1; m <= 12; m++) {
        accumulatedContribution += cagrMonthly;
        // Compound previous balance and add monthly deposit compounded
        accumulatedValue = accumulatedValue * (1 + monthlyRate) + cagrMonthly * (1 + monthlyRate);
      }

      dataPoints.push({
        year: y,
        contribution: Math.round(accumulatedContribution),
        value: Math.round(accumulatedValue)
      });
    }

    return dataPoints;
  }, [cagrPrincipal, cagrRate, cagrYears, cagrMonthly]);

  return (
    <div className="space-y-6">
      
      {/* ── KPI Deck ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Portfolio Value</span>
            <span className="text-2xl font-black text-white mt-1 block">{formatCurrency(totalPortfolioValue, sym, ind)}</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#1e1f20] text-gray-400 flex items-center justify-center shrink-0 border border-[#222225]">
            <Briefcase size={16} />
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Total Invested</span>
            <span className="text-2xl font-black text-gray-400 mt-1 block">{formatCurrency(totalInvestedValue, sym, ind)}</span>
          </div>
          <div className="w-9 h-9 rounded-xl bg-[#1e1f20] text-gray-400 flex items-center justify-center shrink-0 border border-[#222225]">
            <Layers size={16} />
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Absolute Profit/Loss</span>
            <span className={`text-2xl font-black mt-1 block ${totalProfitLoss >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {totalProfitLoss >= 0 ? '+' : ''}{formatCurrency(totalProfitLoss, sym, ind)}
              <span className="text-xs font-bold ml-1.5 bg-[#18191c] px-1.5 py-0.5 rounded border border-[#222225]">
                {totalProfitLossPct}%
              </span>
            </span>
          </div>
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
            totalProfitLoss >= 0 ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
          }`}>
            <TrendingUp size={16} />
          </div>
        </div>

      </div>

      {/* ── Asset Subpage Inner Routing ── */}
      <div className="flex justify-between items-center pb-2 border-b border-[#222225] pt-2">
        <div className="flex gap-1.5 overflow-x-auto custom-scrollbar whitespace-nowrap py-1">
          {assetTypes.map(t => (
            <button
              key={t}
              onClick={() => setActiveAssetType(t)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase border cursor-pointer transition-all ${
                activeAssetType === t
                  ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 font-bold'
                  : 'bg-[#131314] border-[#2b2c2f] text-gray-500 hover:text-white'
              }`}
            >
              {t === 'All' ? 'All Holdings' : `${t}s`}
            </button>
          ))}
        </div>

        <button 
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md active:scale-95 shrink-0 ml-4"
        >
          <Plus size={14} />
          <span>Add Asset</span>
        </button>
      </div>

      {/* ── Lower Portfolio Content Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Table list of assets */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl overflow-hidden shadow-md">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#18191c] border-b border-[#2b2c2f] text-gray-500 font-bold uppercase tracking-widest text-[9px]">
                    <th className="p-4">Asset</th>
                    <th className="p-4">Held Qty</th>
                    <th className="p-4">Buy Price</th>
                    <th className="p-4">Market Price</th>
                    <th className="p-4 text-right">Market Value</th>
                    <th className="p-4 text-right">Profit/Loss</th>
                    <th className="p-4 text-right w-24">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#222225] font-semibold text-white">
                  {filteredHoldings.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-12 text-center text-gray-500">
                        No active holdings listed under {activeAssetType}.
                      </td>
                    </tr>
                  ) : (
                    filteredHoldings.map(h => {
                      const isGain = h.profitLoss >= 0;
                      return (
                        <tr key={h.id} className="hover:bg-[#18191c]/30 transition-colors">
                          <td className="p-4">
                            <div className="font-bold text-white text-xs">{h.symbol}</div>
                            <div className="text-[9px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">{h.name}</div>
                          </td>
                          <td className="p-4 text-gray-300 font-bold">{h.quantity}</td>
                          <td className="p-4 text-gray-400">{formatCurrency(h.buyPrice, sym, ind)}</td>
                          <td className="p-4 text-gray-400">{formatCurrency(h.currentPrice, sym, ind)}</td>
                          <td className="p-4 text-right font-bold">{formatCurrency(h.currentVal, sym, ind)}</td>
                          <td className={`p-4 text-right font-black ${isGain ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {isGain ? '+' : ''}{formatCurrency(h.profitLoss, sym, ind)}
                            <div className="text-[8px] font-bold mt-0.5">({h.profitLossPct}%)</div>
                          </td>
                          <td className="p-4 text-right whitespace-nowrap">
                            <div className="flex justify-end gap-1">
                              <button 
                                onClick={() => handleOpenBuySell(h.id)}
                                className="px-2 py-1 bg-emerald-500/10 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded border border-emerald-500/20 text-[9px] font-bold transition-all cursor-pointer"
                                title="Buy/Sell transaction ledger"
                              >
                                Transaction
                              </button>
                              <button onClick={() => handleOpenEdit(h)} className="p-1 hover:bg-[#28292a] text-gray-500 hover:text-white rounded transition-colors cursor-pointer">
                                <Edit3 size={11} />
                              </button>
                              <button onClick={() => onDeleteHolding(h.id)} className="p-1 hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 rounded transition-colors cursor-pointer">
                                <Trash2 size={11} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Donut allocation breakdown */}
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-1.5 pb-2 border-b border-[#1e1f20]">
            <PieChart size={15} className="text-emerald-400 shrink-0" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Asset Allocation</h3>
          </div>

          {totalPortfolioValue === 0 ? (
            <p className="text-center text-xs text-gray-500 py-12">No active assets allocated.</p>
          ) : (
            <div className="space-y-4 flex flex-col items-center">
              {/* Responsive SVG Donut */}
              <div className="w-24 h-24 relative flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="38" fill="transparent" stroke="#1c1d22" strokeWidth="12" />
                  {/* Render slices */}
                  {(() => {
                    let accumulatedPercent = 0;
                    return allocationBreakdown.map(slice => {
                      const offset = 238.7 - (238.7 * slice.percent) / 100;
                      const dashArray = "238.7";
                      const rotation = (accumulatedPercent * 3.6);
                      accumulatedPercent += slice.percent;
                      
                      return (
                        <circle 
                          key={slice.name}
                          cx="50" 
                          cy="50" 
                          r="38" 
                          fill="transparent" 
                          stroke={slice.color} 
                          strokeWidth="12" 
                          strokeDasharray={dashArray}
                          strokeDashoffset={offset}
                          className="transform origin-center transition-all duration-300"
                          style={{ transform: `rotate(${rotation}deg)` }}
                        />
                      );
                    });
                  })()}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                  <span className="text-[10px] text-white font-bold">{allocationBreakdown[0]?.name || 'N/A'}</span>
                  <span className="text-[8px] text-gray-500 font-bold uppercase mt-0.5">{allocationBreakdown[0]?.percent || 0}%</span>
                </div>
              </div>

              {/* Legends list */}
              <div className="w-full space-y-2 text-[11px] font-semibold text-gray-400 pt-2">
                {allocationBreakdown.map(item => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: item.color }} />
                      <span>{item.name}</span>
                    </div>
                    <span className="text-white font-bold">{formatCurrency(item.value, sym, ind)} ({item.percent}%)</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* ── CAGR Calculator Simulator Widget ── */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 shadow-lg space-y-5">
        <div className="flex items-center gap-1.5 pb-2 border-b border-[#1e1f20]">
          <Calculator size={15} className="text-amber-400 shrink-0" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Investments CAGR Simulator</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-semibold">
          <div className="space-y-1">
            <label className="block text-[10px] text-gray-500 uppercase tracking-wider">Initial Investment</label>
            <input 
              type="number" 
              value={cagrPrincipal}
              onChange={e => setCagrPrincipal(Number(e.target.value))}
              className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] text-gray-500 uppercase tracking-wider">Monthly SIP contribution</label>
            <input 
              type="number" 
              value={cagrMonthly}
              onChange={e => setCagrMonthly(Number(e.target.value))}
              className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] text-gray-500 uppercase tracking-wider">CAGR Returns rate (% p.a.)</label>
            <input 
              type="number" 
              value={cagrRate}
              onChange={e => setCagrRate(Number(e.target.value))}
              className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] text-gray-500 uppercase tracking-wider">Duration Period (Years)</label>
            <input 
              type="number" 
              value={cagrYears}
              onChange={e => setCagrYears(Number(e.target.value))}
              className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* Calculated result summaries */}
        {cagrProjectionData.length > 0 && (
          <div className="p-4 bg-[#18191c]/60 border border-[#222225] rounded-xl grid grid-cols-2 sm:grid-cols-3 gap-4 items-center">
            <div className="leading-tight">
              <span className="text-[10px] text-gray-500 uppercase block font-bold">Invested capital</span>
              <span className="text-sm font-black text-gray-300 block mt-0.5">
                {formatCurrency(cagrProjectionData[cagrProjectionData.length - 1].contribution, sym, ind)}
              </span>
            </div>
            <div className="leading-tight">
              <span className="text-[10px] text-gray-500 uppercase block font-bold">Estimated asset value</span>
              <span className="text-sm font-black text-amber-400 block mt-0.5">
                {formatCurrency(cagrProjectionData[cagrProjectionData.length - 1].value, sym, ind)}
              </span>
            </div>
            <div className="leading-tight col-span-2 sm:col-span-1">
              <span className="text-[10px] text-gray-500 uppercase block font-bold">Wealth Generated yield</span>
              <span className="text-sm font-black text-emerald-400 block mt-0.5">
                {formatCurrency(Math.max(0, cagrProjectionData[cagrProjectionData.length - 1].value - cagrProjectionData[cagrProjectionData.length - 1].contribution), sym, ind)}
              </span>
            </div>
          </div>
        )}

      </div>

      {/* ── Add Asset Modal ── */}
      {isHoldingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer" onClick={() => setIsHoldingOpen(false)} />
          
          <div className="w-full max-w-sm bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
              <h3 className="text-sm font-bold text-white">{editingId ? 'Modify Asset Sheet' : 'List New Asset Holding'}</h3>
              <button onClick={() => setIsHoldingOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleHoldingSubmit} className="px-6 py-6 space-y-4">
              
              {/* Symbol & Name */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Symbol</label>
                  <input 
                    type="text"
                    required
                    placeholder="AAPL"
                    value={symbol}
                    onChange={e => setSymbol(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
                <div className="space-y-1 col-span-2">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Asset Name</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Apple Inc. Stocks"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
              </div>

              {/* Type */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Asset Category</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {holdingTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Quantity */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Shares Quantity</label>
                <input 
                  type="number"
                  step="any"
                  required
                  placeholder="e.g. 15.50"
                  value={quantity}
                  onChange={e => setQuantity(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

              {/* Buy & Current Prices */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Avg Buy Price ({sym})</label>
                  <input 
                    type="number"
                    step="any"
                    required
                    placeholder="e.g. 150.00"
                    value={buyPrice}
                    onChange={e => setBuyPrice(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Market Price ({sym})</label>
                  <input 
                    type="number"
                    step="any"
                    placeholder="e.g. 175.50"
                    value={currentPrice}
                    onChange={e => setCurrentPrice(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
              </div>

            </form>

            <div className="flex justify-end gap-2 px-6 py-4.5 border-t border-[#1e1f20] shrink-0">
              <button type="button" onClick={() => setIsHoldingOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit" onClick={handleHoldingSubmit} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg">
                Secure Holding
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── Buy / Sell Modal ── */}
      {isBuySellOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer" onClick={() => setIsBuySellOpen(false)} />
          
          <div className="w-full max-w-sm bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1f20] shrink-0">
              <h3 className="text-sm font-bold text-white">Record Transaction Ledger</h3>
              <button onClick={() => setIsBuySellOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleBuySellSubmit} className="px-6 py-6 space-y-4">
              
              {/* Type toggle */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Action Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTxType('buy')}
                    className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      txType === 'buy'
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                        : 'bg-[#18191c] border-[#2b2c2f] text-gray-500'
                    }`}
                  >
                    Buy (Add Shares)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTxType('sell')}
                    className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      txType === 'sell'
                        ? 'bg-rose-500/10 border-rose-500 text-rose-400'
                        : 'bg-[#18191c] border-[#2b2c2f] text-gray-500'
                    }`}
                  >
                    Sell (Reduce Shares)
                  </button>
                </div>
              </div>

              {/* Quantity & price */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Quantity</label>
                  <input 
                    type="number"
                    step="any"
                    required
                    placeholder="e.g. 5"
                    value={txQty}
                    onChange={e => setTxQty(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Price ({sym})</label>
                  <input 
                    type="number"
                    step="any"
                    required
                    placeholder="e.g. 165.00"
                    value={txPrice}
                    onChange={e => setTxPrice(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
              </div>

              {/* Date */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Transaction Date</label>
                <input 
                  type="date"
                  required
                  value={txDate}
                  onChange={e => setTxDate(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

            </form>

            <div className="flex justify-end gap-2 px-6 py-4.5 border-t border-[#1e1f20] shrink-0">
              <button type="button" onClick={() => setIsBuySellOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit" onClick={handleBuySellSubmit} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg">
                Log Ledger row
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

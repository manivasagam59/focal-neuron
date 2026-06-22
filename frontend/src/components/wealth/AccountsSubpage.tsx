import React, { useState } from 'react';
import { 
  Plus, Trash2, Edit3, X, Landmark, Wallet, CreditCard, Landmark as BankIcon,
  RefreshCw, DollarSign, ArrowRightLeft, ArrowDownRight, ArrowUpRight
} from 'lucide-react';
import type { Account, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency } from '../../utils/financeFormatter';

interface AccountsSubpageProps {
  accounts: Account[];
  settings: WealthSettings;
  onAddAccount: (a: Omit<Account, 'id'>) => void;
  onEditAccount: (id: string, a: Partial<Account>) => void;
  onDeleteAccount: (id: string) => void;
  onTransferFunds: (fromId: string, toId: string, amount: number) => void;
}

export const AccountsSubpage: React.FC<AccountsSubpageProps> = ({
  accounts,
  settings,
  onAddAccount,
  onEditAccount,
  onDeleteAccount,
  onTransferFunds
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  // UI state
  const [isOpen, setIsOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [type, setType] = useState<Account['type']>('Bank');
  const [balance, setBalance] = useState('');
  const [color, setColor] = useState('#10b981'); // default green

  // Transfer state
  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferError, setTransferError] = useState('');

  const accountTypes: Account['type'][] = ['Bank', 'Wallet', 'Cash', 'Credit Card', 'Investment'];
  
  const palette = [
    { name: 'Emerald', hex: '#10b981' },
    { name: 'Blue', hex: '#3b82f6' },
    { name: 'Amber', hex: '#f59e0b' },
    { name: 'Purple', hex: '#8b5cf6' },
    { name: 'Rose', hex: '#f43f5e' },
    { name: 'Slate', hex: '#64748b' }
  ];

  // Calculations
  const totalAssets = accounts
    .filter(a => a.type !== 'Credit Card')
    .reduce((sum, a) => sum + a.balance, 0);

  const totalLiabilities = accounts
    .filter(a => a.type === 'Credit Card')
    .reduce((sum, a) => sum + Math.abs(a.balance), 0);

  // Form helpers
  const handleOpenAdd = () => {
    setEditingId(null);
    setName('');
    setType('Bank');
    setBalance('');
    setColor('#10b981');
    setIsOpen(true);
  };

  const handleOpenEdit = (a: Account) => {
    setEditingId(a.id);
    setName(a.name);
    setType(a.type);
    setBalance(a.balance.toString());
    setColor(a.color);
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !balance) return;

    const bal = parseFloat(balance);
    if (isNaN(bal)) return;

    const payload = {
      name,
      type,
      balance: bal,
      color
    };

    if (editingId) {
      onEditAccount(editingId, payload);
    } else {
      onAddAccount(payload);
    }
    setIsOpen(false);
  };

  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTransferError('');

    if (!fromAccountId || !toAccountId || !transferAmount) {
      setTransferError('Please select both accounts and enter an amount.');
      return;
    }

    if (fromAccountId === toAccountId) {
      setTransferError('From and To accounts cannot be identical.');
      return;
    }

    const amt = parseFloat(transferAmount);
    if (isNaN(amt) || amt <= 0) {
      setTransferError('Please enter a positive transaction amount.');
      return;
    }

    const sourceAcc = accounts.find(a => a.id === fromAccountId);
    if (sourceAcc && sourceAcc.balance < amt && sourceAcc.type !== 'Credit Card') {
      setTransferError(`Insufficient funds in source account. Current balance: ${formatCurrency(sourceAcc.balance, sym, ind)}`);
      return;
    }

    onTransferFunds(fromAccountId, toAccountId, amt);
    setIsTransferOpen(false);
    setFromAccountId('');
    setToAccountId('');
    setTransferAmount('');
  };

  return (
    <div className="space-y-6">
      
      {/* ── Net wealth balances header ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Running Assets</span>
            <span className="text-2xl font-black text-emerald-400 mt-1 block">{formatCurrency(totalAssets, sym, ind)}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <ArrowUpRight size={20} />
          </div>
        </div>

        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 flex items-center justify-between shadow-md">
          <div className="leading-tight">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Running Liabilities</span>
            <span className="text-2xl font-black text-rose-400 mt-1 block">{formatCurrency(totalLiabilities, sym, ind)}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
            <ArrowDownRight size={20} />
          </div>
        </div>

      </div>

      {/* ── Sub-header actions ── */}
      <div className="flex justify-between items-center pb-2 border-b border-[#222225] pt-2">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Asset Repositories</h3>
          <p className="text-[9px] text-gray-500 mt-0.5">Edit card credits, bank sheets, and brokerage assets</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsTransferOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#131314] border border-[#2b2c2f] text-gray-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-sm"
          >
            <ArrowRightLeft size={13} />
            <span>Transfer Wizard</span>
          </button>
          
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md active:scale-95 shrink-0"
          >
            <Plus size={14} />
            <span>Add Account</span>
          </button>
        </div>
      </div>

      {/* ── Account Cards Deck ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {accounts.length === 0 ? (
          <p className="text-center text-xs text-gray-500 py-12 md:col-span-3">No account registers established.</p>
        ) : (
          accounts.map(a => {
            const isCard = a.type === 'Credit Card';
            return (
              <div 
                key={a.id}
                className="bg-[#131314] border border-[#2b2c2f] hover:border-gray-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between h-40 transition-all"
              >
                
                {/* Account card header */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border" style={{ backgroundColor: `${a.color}15`, borderColor: `${a.color}25`, color: a.color }}>
                      {a.type === 'Credit Card' ? <CreditCard size={15} /> : a.type === 'Bank' ? <BankIcon size={15} /> : <Wallet size={15} />}
                    </div>
                    <div className="leading-tight">
                      <h4 className="font-bold text-xs text-white block">{a.name}</h4>
                      <span className="text-[8px] text-gray-500 font-bold uppercase tracking-wider block mt-0.5">{a.type}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => handleOpenEdit(a)} className="p-1 hover:bg-[#28292a] text-gray-500 hover:text-white rounded transition-colors cursor-pointer">
                      <Edit3 size={11} />
                    </button>
                    <button onClick={() => onDeleteAccount(a.id)} className="p-1 hover:bg-rose-500/10 text-gray-500 hover:text-rose-400 rounded transition-colors cursor-pointer">
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>

                {/* Account balance displays */}
                <div className="pt-4">
                  <span className={`text-xl sm:text-2xl font-black tracking-tight ${isCard ? 'text-rose-400' : 'text-white'}`}>
                    {isCard && a.balance > 0 ? '-' : ''}{formatCurrency(a.balance, sym, ind)}
                  </span>
                  <p className="text-[9px] text-gray-500 mt-1 leading-none">
                    {isCard ? 'Outstanding liability balance' : 'Liquid cash assets value'}
                  </p>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* ── Add/Edit Modal ── */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer" onClick={() => setIsOpen(false)} />
          
          <div className="w-full max-w-sm bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
              <h3 className="text-sm font-bold text-white">{editingId ? 'Refining Account Sheet' : 'Add Financial Account'}</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Account Title</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Chase Checkings, Cash Wallet..."
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

              {/* Type */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Account Type</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  {accountTypes.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Balance */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Initial Balance ({sym})</label>
                <input 
                  type="number"
                  step="any"
                  required
                  placeholder="e.g. 2500"
                  value={balance}
                  onChange={e => setBalance(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

              {/* Theme Colors */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Account Color Tag</label>
                <div className="flex gap-2">
                  {palette.map(c => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setColor(c.hex)}
                      className={`w-6 h-6 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center shrink-0`}
                      style={{ 
                        backgroundColor: c.hex,
                        borderColor: color === c.hex ? '#ffffff' : 'transparent',
                        transform: color === c.hex ? 'scale(1.15)' : 'none'
                      }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>

            </form>

            <div className="flex justify-end gap-2 px-6 py-4.5 border-t border-[#1e1f20] shrink-0">
              <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit" onClick={handleSubmit} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg">
                Activate Sheet
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── Transfer Wizard Modal ── */}
      {isTransferOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer" onClick={() => setIsTransferOpen(false)} />
          
          <div className="w-full max-w-sm bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <ArrowRightLeft className="text-blue-400" size={15} />
                <span>Account Balance Transfer</span>
              </h3>
              <button onClick={() => setIsTransferOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleTransferSubmit} className="px-6 py-6 space-y-4">
              
              {transferError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold rounded-xl leading-relaxed">
                  {transferError}
                </div>
              )}

              {/* Source account */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Debit Source Account</label>
                <select
                  value={fromAccountId}
                  onChange={e => setFromAccountId(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">Select Source Account</option>
                  {accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({formatCurrency(a.balance, sym, ind)})</option>)}
                </select>
              </div>

              {/* Destination account */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Credit Target Account</label>
                <select
                  value={toAccountId}
                  onChange={e => setToAccountId(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">Select Destination Account</option>
                  {accounts.filter(a => a.id !== fromAccountId).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>

              {/* Amount */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Transfer Amount ({sym})</label>
                <input 
                  type="number"
                  required
                  placeholder="e.g. 500"
                  value={transferAmount}
                  onChange={e => setTransferAmount(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

            </form>

            <div className="flex justify-end gap-2 px-6 py-4.5 border-t border-[#1e1f20] shrink-0">
              <button type="button" onClick={() => setIsTransferOpen(false)} className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer">
                Cancel
              </button>
              <button type="submit" onClick={handleTransferSubmit} className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg">
                Transfer Assets
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

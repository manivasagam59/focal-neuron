import React, { useState, useMemo } from 'react';
import { 
  Search, Filter, Plus, FileSpreadsheet, Download, Upload, Trash2, 
  ArrowUpRight, ArrowDownRight, Edit3, X, Calendar, DollarSign, Tag, Info
} from 'lucide-react';
import type { Transaction, Account, WealthSettings } from '../../types/wealthTypes';
import { formatCurrency } from '../../utils/financeFormatter';

interface TransactionsSubpageProps {
  transactions: Transaction[];
  accounts: Account[];
  settings: WealthSettings;
  onAddTransaction: (tx: Omit<Transaction, 'id'>) => void;
  onEditTransaction: (id: string, tx: Partial<Transaction>) => void;
  onDeleteTransaction: (id: string) => void;
  onBulkImport: (txs: Transaction[]) => void;
}

export const TransactionsSubpage: React.FC<TransactionsSubpageProps> = ({
  transactions,
  accounts,
  settings,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onBulkImport
}) => {
  const sym = settings.currencySymbol;
  const ind = settings.useIndianFormat;

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterAccount, setFilterAccount] = useState<string>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  // UI state
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  
  // CSV Import State
  const [csvInput, setCsvInput] = useState('');
  const [importError, setImportError] = useState('');

  // Form State for Add/Edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense' | 'transfer'>('expense');
  const [category, setCategory] = useState('Food');
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [tagsStr, setTagsStr] = useState('');
  const [merchant, setMerchant] = useState('');
  const [notes, setNotes] = useState('');
  const [receiptName, setReceiptName] = useState('');

  // Categories list
  const categories = [
    'Food', 'Housing', 'Entertainment', 'Transport', 'Utilities', 'Salary', 
    'Investments', 'Mutual Funds', 'Stocks', 'Crypto', 'Gold', 'EPF', 'PPF', 'NPS',
    'Insurance', 'Rent', 'Sub subscriptions', 'Shopping', 'Travel', 'Medical', 'Other'
  ];

  // Helper to trigger form open
  const openAddForm = () => {
    setEditingId(null);
    setDesc('');
    setAmount('');
    setType('expense');
    setCategory('Food');
    setAccountId(accounts[0]?.id || '');
    setToAccountId('');
    setDate(new Date().toISOString().split('T')[0]);
    setTagsStr('');
    setMerchant('');
    setNotes('');
    setReceiptName('');
    setIsAddTxModalOpen(true);
  };

  const openEditForm = (t: Transaction) => {
    setEditingId(t.id);
    setDesc(t.description);
    setAmount(t.amount.toString());
    setType(t.type);
    setCategory(t.category);
    setAccountId(t.accountId);
    setToAccountId(t.toAccountId || '');
    setDate(t.date);
    setTagsStr((t.tags || []).join(', '));
    setMerchant(t.merchant || '');
    setNotes(t.notes || '');
    setReceiptName(t.receiptName || '');
    setIsAddTxModalOpen(true);
  };

  // Submit Handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc || !amount || !accountId) return;

    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return;

    const tags = tagsStr.split(',').map(s => s.trim()).filter(Boolean);

    const payload = {
      description: desc,
      amount: amt,
      type,
      category,
      accountId,
      toAccountId: type === 'transfer' ? toAccountId : undefined,
      date,
      tags,
      merchant,
      notes,
      receiptName
    };

    if (editingId) {
      onEditTransaction(editingId, payload);
    } else {
      onAddTransaction(payload);
    }
    setIsAddTxModalOpen(false);
  };

  // Receipt upload simulator
  const handleReceiptMockUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptName(file.name);
    }
  };

  // 1. Filter Logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (t.merchant && t.merchant.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (t.tags || []).some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchType = filterType === 'all' || t.type === filterType;
      const matchCat = filterCategory === 'all' || t.category === filterCategory;
      const matchAcc = filterAccount === 'all' || t.accountId === filterAccount || t.toAccountId === filterAccount;

      const matchStartDate = !startDate || t.date >= startDate;
      const matchEndDate = !endDate || t.date <= endDate;
      
      const matchMinAmt = !minAmount || t.amount >= parseFloat(minAmount);
      const matchMaxAmt = !maxAmount || t.amount <= parseFloat(maxAmount);

      return matchSearch && matchType && matchCat && matchAcc && matchStartDate && matchEndDate && matchMinAmt && matchMaxAmt;
    });
  }, [transactions, searchTerm, filterType, filterCategory, filterAccount, startDate, endDate, minAmount, maxAmount]);

  // Export to CSV
  const handleCsvExport = () => {
    if (filteredTransactions.length === 0) return;
    const header = 'Description,Amount,Type,Category,AccountId,Date,Merchant,Notes,Tags\n';
    const rows = filteredTransactions.map(t => {
      const safeDesc = `"${t.description.replace(/"/g, '""')}"`;
      const safeNotes = `"${(t.notes || '').replace(/"/g, '""')}"`;
      const safeTags = `"${(t.tags || []).join(';')}"`;
      return `${safeDesc},${t.amount},${t.type},${t.category},${t.accountId},${t.date},"${t.merchant || ''}",${safeNotes},${safeTags}`;
    }).join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `studyboard_transactions_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV Bulk Import Parser
  const handleCsvImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvInput.trim()) return;

    try {
      const lines = csvInput.split('\n').map(l => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        setImportError('Empty file or missing header row.');
        return;
      }

      // Check header matches fields
      const imported: Transaction[] = [];
      for (let i = 1; i < lines.length; i++) {
        // Basic split (handles quotes roughly for simplicity)
        const parts = lines[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
        if (parts.length < 6) continue;

        const description = parts[0].replace(/^"|"$/g, '').trim();
        const amount = parseFloat(parts[1]);
        const type = parts[2].trim() as any;
        const category = parts[3].trim();
        const accountId = parts[4].trim();
        const date = parts[5].trim();
        const merchant = parts[6] ? parts[6].replace(/^"|"$/g, '').trim() : undefined;
        const notes = parts[7] ? parts[7].replace(/^"|"$/g, '').trim() : undefined;
        const tags = parts[8] ? parts[8].replace(/^"|"$/g, '').trim().split(';').filter(Boolean) : [];

        if (description && !isNaN(amount) && ['income', 'expense', 'transfer'].includes(type) && date) {
          imported.push({
            id: 'tx_imported_' + Date.now() + '_' + i,
            description,
            amount,
            type,
            category,
            accountId,
            date,
            tags,
            merchant,
            notes
          });
        }
      }

      if (imported.length > 0) {
        onBulkImport(imported);
        setIsImportModalOpen(false);
        setCsvInput('');
        setImportError('');
      } else {
        setImportError('No valid transaction rows found. Verify format.');
      }
    } catch (err: any) {
      setImportError('Parsing error: ' + err.message);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* ── Action Deck ── */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={15} />
          <input 
            type="text"
            placeholder="Search transactions, merchants, categories, tags..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-[#131314] border border-[#2b2c2f] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-2 shrink-0">
          <button 
            onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
              isFilterDrawerOpen || filterType !== 'all' || filterCategory !== 'all' || filterAccount !== 'all'
                ? 'bg-emerald-600/10 border-emerald-500/30 text-emerald-400 font-bold'
                : 'bg-[#131314] border-[#2b2c2f] text-gray-400 hover:text-white'
            }`}
          >
            <Filter size={13} />
            <span>Filters</span>
          </button>
          
          <button 
            onClick={handleCsvExport}
            title="Export csv file"
            className="flex items-center gap-1.5 px-3 py-2.5 bg-[#131314] border border-[#2b2c2f] text-gray-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            <Download size={13} />
            <span>CSV Export</span>
          </button>

          <button 
            onClick={() => setIsImportModalOpen(true)}
            title="Import csv file"
            className="flex items-center gap-1.5 px-3 py-2.5 bg-[#131314] border border-[#2b2c2f] text-gray-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            <Upload size={13} />
            <span>CSV Import</span>
          </button>

          <button 
            onClick={openAddForm}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md active:scale-95 shrink-0"
          >
            <Plus size={14} />
            <span>Add Transaction</span>
          </button>
        </div>

      </div>

      {/* ── Filters Drawer ── */}
      {isFilterDrawerOpen && (
        <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-top-4 duration-200">
          
          {/* Account Filter */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">Source Account</label>
            <select
              value={filterAccount}
              onChange={e => setFilterAccount(e.target.value)}
              className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg p-2 text-xs text-white focus:outline-none"
            >
              <option value="all">All Accounts</option>
              {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>

          {/* Type Filter */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">Flow Type</label>
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg p-2 text-xs text-white focus:outline-none"
            >
              <option value="all">All Types</option>
              <option value="income">Income (In)</option>
              <option value="expense">Expense (Out)</option>
              <option value="transfer">Transfer</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">Category</label>
            <select
              value={filterCategory}
              onChange={e => setFilterCategory(e.target.value)}
              className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-lg p-2 text-xs text-white focus:outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Date Bounds */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">Date Range</label>
            <div className="grid grid-cols-2 gap-1.5">
              <input 
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="bg-[#18191c] border border-[#2b2c2f] rounded-lg p-1.5 text-[10px] text-white focus:outline-none"
              />
              <input 
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="bg-[#18191c] border border-[#2b2c2f] rounded-lg p-1.5 text-[10px] text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Amount Bounds */}
          <div className="space-y-1 sm:col-span-2">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">Amount Range</label>
            <div className="grid grid-cols-2 gap-2">
              <input 
                type="number"
                placeholder="Min Amount"
                value={minAmount}
                onChange={e => setMinAmount(e.target.value)}
                className="bg-[#18191c] border border-[#2b2c2f] rounded-lg p-2 text-xs text-white focus:outline-none"
              />
              <input 
                type="number"
                placeholder="Max Amount"
                value={maxAmount}
                onChange={e => setMaxAmount(e.target.value)}
                className="bg-[#18191c] border border-[#2b2c2f] rounded-lg p-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Reset Filters */}
          <div className="flex items-end sm:col-span-2 justify-end pb-1">
            <button 
              onClick={() => {
                setFilterAccount('all');
                setFilterType('all');
                setFilterCategory('all');
                setStartDate('');
                setEndDate('');
                setMinAmount('');
                setMaxAmount('');
              }}
              className="text-[10px] text-gray-500 hover:text-white underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>

        </div>
      )}

      {/* ── Ledger Table ── */}
      <div className="bg-[#131314] border border-[#2b2c2f] rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#18191c] border-b border-[#2b2c2f] text-gray-500 font-bold uppercase tracking-widest text-[9px]">
                <th className="p-4 w-12">Flow</th>
                <th className="p-4">Description</th>
                <th className="p-4">Category</th>
                <th className="p-4">Date</th>
                <th className="p-4">Account</th>
                <th className="p-4 text-right">Amount</th>
                <th className="p-4 text-right w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222225] font-medium text-white">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-gray-500">
                    No transactions match the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map(t => {
                  const isInc = t.type === 'income';
                  const isTrans = t.type === 'transfer';
                  const acc = accounts.find(a => a.id === t.accountId);
                  const toAcc = accounts.find(a => a.id === t.toAccountId);

                  return (
                    <tr key={t.id} className="hover:bg-[#18191c]/40 transition-colors">
                      {/* Flow status bullet */}
                      <td className="p-4">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                          isInc 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                            : isTrans
                              ? 'bg-blue-500/10 border-blue-500/20 text-blue-400'
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                        }`}>
                          {isInc ? <ArrowUpRight size={13} /> : isTrans ? <Calendar size={13} /> : <ArrowDownRight size={13} />}
                        </div>
                      </td>

                      {/* Description & merchant */}
                      <td className="p-4">
                        <div className="font-bold text-white max-w-xs sm:max-w-md truncate">
                          {t.description}
                          {t.merchant && <span className="text-[10px] text-gray-500 ml-1.5 font-normal">at {t.merchant}</span>}
                        </div>
                        {t.tags && t.tags.length > 0 && (
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {t.tags.map(tag => (
                              <span key={tag} className="text-[8px] font-black uppercase bg-[#1e1f20] border border-[#2b2c2f] px-1.5 py-0.5 rounded text-gray-400">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>

                      {/* Category */}
                      <td className="p-4 font-bold text-gray-300">
                        {t.category}
                      </td>

                      {/* Date */}
                      <td className="p-4 text-gray-400 font-semibold whitespace-nowrap">
                        {t.date}
                      </td>

                      {/* Accounts involved */}
                      <td className="p-4 whitespace-nowrap font-bold text-gray-300">
                        {isTrans ? (
                          <div className="flex items-center gap-1">
                            <span>{acc?.name || 'A'}</span>
                            <span className="text-blue-400">➔</span>
                            <span>{toAcc?.name || 'B'}</span>
                          </div>
                        ) : (
                          <span>{acc?.name || 'Cash'}</span>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="p-4 text-right whitespace-nowrap font-black">
                        <span className={isInc ? 'text-emerald-400' : isTrans ? 'text-blue-400' : 'text-white'}>
                          {isInc ? '+' : isTrans ? '⇄' : '-'}{formatCurrency(t.amount, sym, ind)}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="flex justify-end gap-1.5">
                          <button 
                            onClick={() => openEditForm(t)}
                            className="p-1.5 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer"
                            title="Edit transaction"
                          >
                            <Edit3 size={12} />
                          </button>
                          <button 
                            onClick={() => onDeleteTransaction(t.id)}
                            className="p-1.5 hover:bg-rose-500/10 rounded text-gray-500 hover:text-red-400 transition-colors cursor-pointer"
                            title="Wipe transaction"
                          >
                            <Trash2 size={12} />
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

      {/* ── Transaction add/edit modal ── */}
      {isAddTxModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer animate-fade-in" onClick={() => setIsAddTxModalOpen(false)} />
          
          <div className="w-full max-w-md bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e1f20] shrink-0">
              <h3 className="text-sm font-bold text-white">{editingId ? 'Edit Ledger Details' : 'Log Financial Flow'}</h3>
              <button onClick={() => setIsAddTxModalOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-4 custom-scrollbar">
              
              {/* Description */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Description</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Electric Bill, Grocery Store..."
                  value={desc}
                  onChange={e => setDesc(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

              {/* Flow Type selector */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Flow Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['expense', 'income', 'transfer'] as const).map(t => {
                    const isSelected = type === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setType(t);
                          if (t === 'income') setCategory('Salary');
                          else if (t === 'transfer') setCategory('Investments');
                          else setCategory('Food');
                        }}
                        className={`py-2 rounded-xl border text-[10px] font-bold uppercase transition-all cursor-pointer ${
                          isSelected
                            ? t === 'income' 
                              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                              : t === 'transfer'
                                ? 'bg-blue-500/10 border-blue-500 text-blue-400'
                                : 'bg-rose-500/10 border-rose-500 text-rose-400'
                            : 'bg-[#18191c] border-[#2b2c2f] text-gray-500'
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Amount */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Amount ({sym})</label>
                <input 
                  type="number"
                  step="any"
                  required
                  placeholder="e.g. 150.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                />
              </div>

              {/* Source Account & Destination Account (if transfer) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    {type === 'transfer' ? 'From Account' : 'Account'}
                  </label>
                  <select
                    value={accountId}
                    onChange={e => setAccountId(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2 text-xs text-white focus:outline-none"
                  >
                    {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>

                {type === 'transfer' && (
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">To Account</label>
                    <select
                      value={toAccountId}
                      onChange={e => setToAccountId(e.target.value)}
                      className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl p-2 text-xs text-white focus:outline-none"
                    >
                      <option value="">Select Account</option>
                      {accounts.filter(a => a.id !== accountId).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                  </div>
                )}
              </div>

              {/* Category selector */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Category</label>
                <div className="grid grid-cols-3 gap-1.5 max-h-[110px] overflow-y-auto custom-scrollbar p-1 border border-[#222225] rounded-xl">
                  {categories.map(c => {
                    const isSelected = category === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCategory(c)}
                        className={`py-1.5 rounded-lg border text-[9px] font-bold truncate transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                            : 'bg-[#18191c] border-[#2b2c2f] text-gray-500'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Transaction Date</label>
                <input 
                  type="date"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Merchant & Tags */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Merchant</label>
                  <input 
                    type="text"
                    placeholder="e.g. Costco, Uber..."
                    value={merchant}
                    onChange={e => setMerchant(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tags (comma-separated)</label>
                  <input 
                    type="text"
                    placeholder="e.g. tax, business..."
                    value={tagsStr}
                    onChange={e => setTagsStr(e.target.value)}
                    className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-gray-600"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Notes</label>
                <textarea 
                  rows={2}
                  placeholder="Additional descriptions or reference codes..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none leading-relaxed placeholder-gray-600"
                />
              </div>

              {/* Receipt File upload mock */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Receipt File Attachment (Mock)</label>
                <div className="flex items-center gap-2">
                  <label className="px-3 py-2 bg-[#18191c] border border-[#2b2c2f] hover:border-gray-500 text-gray-400 hover:text-white rounded-xl text-xs font-bold cursor-pointer transition-colors shrink-0">
                    <span>Choose File</span>
                    <input type="file" onChange={handleReceiptMockUpload} className="hidden" accept="image/*,application/pdf" />
                  </label>
                  <span className="text-[10px] text-gray-500 truncate">{receiptName || 'No receipts attached'}</span>
                </div>
              </div>

            </form>

            <div className="flex justify-end gap-2.5 px-6 py-4.5 border-t border-[#1e1f20] shrink-0">
              <button 
                type="button" 
                onClick={() => setIsAddTxModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                onClick={handleFormSubmit}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg"
              >
                Record Flow
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ── CSV Bulk Import Modal ── */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#060608]/85 backdrop-blur-sm cursor-pointer" onClick={() => setIsImportModalOpen(false)} />
          
          <div className="w-full max-w-md bg-[#131314] border border-[#2b2c2f] rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative z-10 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1e1f20] shrink-0">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <FileSpreadsheet className="text-emerald-400" size={15} />
                <span>CSV Transaction Import</span>
              </h3>
              <button onClick={() => setIsImportModalOpen(false)} className="p-1 hover:bg-[#28292a] rounded text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCsvImport} className="flex-1 overflow-y-auto px-6 py-5 space-y-4 custom-scrollbar">
              
              <div className="p-3 bg-[#18191c] border border-[#2b2c2f] rounded-xl text-[10px] text-gray-400 font-semibold space-y-1.5 leading-relaxed">
                <div className="flex gap-1.5 items-center font-black text-white uppercase text-[9px] mb-1">
                  <Info size={11} className="text-emerald-400" /> Instructions:
                </div>
                <p>Paste comma-separated rows. The first row must be precisely the following headers:</p>
                <code className="block bg-[#0e0e11] p-1.5 rounded text-white overflow-x-auto text-[9px] select-all">
                  Description,Amount,Type,Category,AccountId,Date,Merchant,Notes,Tags
                </code>
                <p className="mt-1">Example Row:</p>
                <code className="block bg-[#0e0e11] p-1.5 rounded text-emerald-400 text-[9px]">
                  "WholeFoods Grocery",180.50,expense,Food,bank_1,2026-05-20,"WholeFoods","Week food",food;household
                </code>
              </div>

              {importError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold rounded-xl">
                  {importError}
                </div>
              )}

              <div className="space-y-1 flex-1 flex flex-col">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">CSV Raw Content</label>
                <textarea 
                  rows={8}
                  placeholder="Paste CSV rows here..."
                  value={csvInput}
                  onChange={e => setCsvInput(e.target.value)}
                  className="w-full flex-1 bg-[#18191c] border border-[#2b2c2f] rounded-xl px-3.5 py-3 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none font-mono"
                  required
                />
              </div>

            </form>

            <div className="flex justify-end gap-2.5 px-6 py-4 border-t border-[#1e1f20] shrink-0">
              <button 
                type="button" 
                onClick={() => setIsImportModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                onClick={handleCsvImport}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl cursor-pointer shadow-lg"
              >
                Import Bulk Data
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

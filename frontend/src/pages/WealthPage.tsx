import React, { useState, useEffect } from 'react';
import { 
  BarChart3, Calendar, Coins, CreditCard, DollarSign, FileText, 
  FolderOpen, Heart, HelpCircle, Landmark, LayoutDashboard, 
  PiggyBank, Settings, Sparkles, Target, Trash2, ArrowUpRight,
  TrendingUp, Wallet, ArrowDownRight, RefreshCw, ChevronRight, Menu,
  Briefcase
} from 'lucide-react';
import { useNotebookContext } from '../context/NotebookContext';
import { formatCurrency } from '../utils/financeFormatter';

// Import Types
import type { 
  Transaction, Budget, SavingGoal, InvestmentHolding, 
  InvestmentTransaction, Debt, Account, BillSubscription, 
  VaultDocument, WealthSettings 
} from '../types/wealthTypes';

// Import Subcomponents
import { DashboardSubpage } from '../components/wealth/DashboardSubpage';
import { TransactionsSubpage } from '../components/wealth/TransactionsSubpage';
import { BudgetsSubpage } from '../components/wealth/BudgetsSubpage';
import { GoalsSubpage } from '../components/wealth/GoalsSubpage';
import { InvestmentsSubpage } from '../components/wealth/InvestmentsSubpage';
import { DebtsSubpage } from '../components/wealth/DebtsSubpage';
import { AccountsSubpage } from '../components/wealth/AccountsSubpage';
import { BillsSubpage } from '../components/wealth/BillsSubpage';
import { ReportsSubpage } from '../components/wealth/ReportsSubpage';
import { ForecastSubpage } from '../components/wealth/ForecastSubpage';
import { FinancialCalendarSubpage } from '../components/wealth/FinancialCalendarSubpage';
import { DocumentsSubpage } from '../components/wealth/DocumentsSubpage';
import { SettingsSubpage } from '../components/wealth/SettingsSubpage';

export const WealthPage: React.FC = () => {
  const { setPageTitle } = useNotebookContext();

  // Set global title on mount
  useEffect(() => {
    setPageTitle("Consolidated Wealth Engine");
  }, [setPageTitle]);

  // Tab sub-navigation state
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [isMobileSubmenuOpen, setIsMobileSubmenuOpen] = useState(false);

  // 1. Initial State Loaders (persistent via localStorage)
  
  // Settings
  const [settings, setSettings] = useState<WealthSettings>(() => {
    const saved = localStorage.getItem('fn_wealth_settings');
    return saved ? JSON.parse(saved) : {
      currencySymbol: '$',
      currencyCode: 'USD',
      useIndianFormat: false,
      upiId: 'manivasagam@upi',
      enableNotifications: true
    };
  });

  // Accounts
  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('fn_wealth_accounts');
    return saved ? JSON.parse(saved) : [
      { id: 'bank_1', name: 'Chase Checking', type: 'Bank', balance: 15200, color: '#10b981' },
      { id: 'bank_2', name: 'Fidelity Brokerage', type: 'Investment', balance: 68500, color: '#3b82f6' },
      { id: 'crypto_1', name: 'Coinbase Vault', type: 'Investment', balance: 24750, color: '#f59e0b' },
      { id: 'wallet_1', name: 'Liquid Cash', type: 'Cash', balance: 450, color: '#8b5cf6' },
      { id: 'card_1', name: 'Sapphire Credit Card', type: 'Credit Card', balance: -1250, color: '#f43f5e' }
    ];
  });

  // Transactions
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('fn_wealth_transactions');
    return saved ? JSON.parse(saved) : [
      { id: 'tx_1', description: 'Tech Consultancy Paycheck', amount: 8500, type: 'income', category: 'Salary', accountId: 'bank_1', date: new Date().toISOString().slice(0, 10), tags: ['salary', 'active'] },
      { id: 'tx_2', description: 'Premium Apartment Rent', amount: 1800, type: 'expense', category: 'Rent', accountId: 'bank_1', date: new Date().toISOString().slice(0, 8) + '01', tags: ['rent', 'fixed'] },
      { id: 'tx_3', description: 'WholeFoods Super Groceries', amount: 320, type: 'expense', category: 'Food', accountId: 'bank_1', date: new Date().toISOString().slice(0, 8) + '15', tags: ['groceries'] },
      { id: 'tx_4', description: 'S&P 500 ETF SIP Deposit', amount: 1000, type: 'expense', category: 'Investments', accountId: 'bank_2', date: new Date().toISOString().slice(0, 8) + '20', tags: ['etf', 'sip'] },
      { id: 'tx_5', description: 'Internet Fiber Premium', amount: 90, type: 'expense', category: 'Utilities', accountId: 'bank_1', date: new Date().toISOString().slice(0, 8) + '22', tags: ['utilities'] }
    ];
  });

  // Budgets
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('fn_wealth_budgets');
    return saved ? JSON.parse(saved) : [
      { id: 'bd_1', category: 'Food', limitAmount: 500, period: 'monthly', rollover: true },
      { id: 'bd_2', category: 'Transport', limitAmount: 200, period: 'monthly', rollover: false },
      { id: 'bd_3', category: 'Rent', limitAmount: 2000, period: 'monthly', rollover: false },
      { id: 'bd_4', category: 'Utilities', limitAmount: 250, period: 'monthly', rollover: true }
    ];
  });

  // Goals
  const [goals, setGoals] = useState<SavingGoal[]>(() => {
    const saved = localStorage.getItem('fn_wealth_goals');
    return saved ? JSON.parse(saved) : [
      { id: 'gl_1', name: 'Emergency Safety Fund', targetAmount: 10000, currentAmount: 5200, deadline: '2027-05-01', category: 'Emergency' },
      { id: 'gl_2', name: 'House Purchase Deposit', targetAmount: 120000, currentAmount: 25000, deadline: '2029-12-31', category: 'Home' }
    ];
  });

  // Holdings
  const [holdings, setHoldings] = useState<InvestmentHolding[]>(() => {
    const saved = localStorage.getItem('fn_wealth_holdings');
    return saved ? JSON.parse(saved) : [
      { id: 'hd_1', symbol: 'AAPL', name: 'Apple Inc. Common Stock', type: 'Stock', quantity: 20, buyPrice: 155, currentPrice: 178.5 },
      { id: 'hd_2', symbol: 'BTC', name: 'Bitcoin cryptocurrency', type: 'Crypto', quantity: 0.45, buyPrice: 42000, currentPrice: 65200 },
      { id: 'hd_3', symbol: 'NIFTY50', name: 'Nippon India Mutual Fund', type: 'Mutual Fund', quantity: 150, buyPrice: 120, currentPrice: 145.2 }
    ];
  });

  // Investment Transactions
  const [investmentTx, setInvestmentTx] = useState<InvestmentTransaction[]>(() => {
    const saved = localStorage.getItem('fn_wealth_investment_tx');
    return saved ? JSON.parse(saved) : [];
  });

  // Debts
  const [debts, setDebts] = useState<Debt[]>(() => {
    const saved = localStorage.getItem('fn_wealth_debts');
    return saved ? JSON.parse(saved) : [
      { id: 'db_1', name: 'Personal Study Loan', type: 'Personal', principal: 15000, balance: 12400, interestRate: 6.5, durationMonths: 48, monthlyEmi: 355.5, startDate: '2025-01-15' }
    ];
  });

  // Bills
  const [bills, setBills] = useState<BillSubscription[]>(() => {
    const saved = localStorage.getItem('fn_wealth_bills');
    return saved ? JSON.parse(saved) : [
      { id: 'bl_1', name: 'Netflix Premium Suite', amount: 15.49, category: 'OTT Subscription', dueDate: 5, isRecurring: true, autoLog: true },
      { id: 'bl_2', name: 'Office Apartment Rent', amount: 1800, category: 'Rent', dueDate: 1, isRecurring: true, autoLog: true }
    ];
  });

  // Documents
  const [documents, setDocuments] = useState<VaultDocument[]>(() => {
    const saved = localStorage.getItem('fn_wealth_documents');
    return saved ? JSON.parse(saved) : [
      { id: 'dc_1', name: 'FY2025 Consolidated Tax Return.pdf', folder: 'Tax Forms', uploadDate: '2026-04-15', size: '1.45 MB' },
      { id: 'dc_2', name: 'Whole Life Insurance Contract.pdf', folder: 'Insurance Policies', uploadDate: '2025-11-20', size: '920 KB' }
    ];
  });

  // 2. Synchronize State to LocalStorage
  useEffect(() => {
    localStorage.setItem('fn_wealth_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('fn_wealth_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('fn_wealth_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('fn_wealth_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('fn_wealth_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('fn_wealth_holdings', JSON.stringify(holdings));
  }, [holdings]);

  useEffect(() => {
    localStorage.setItem('fn_wealth_investment_tx', JSON.stringify(investmentTx));
  }, [investmentTx]);

  useEffect(() => {
    localStorage.setItem('fn_wealth_debts', JSON.stringify(debts));
  }, [debts]);

  useEffect(() => {
    localStorage.setItem('fn_wealth_bills', JSON.stringify(bills));
  }, [bills]);

  useEffect(() => {
    localStorage.setItem('fn_wealth_documents', JSON.stringify(documents));
  }, [documents]);

  // 3. Transactions Handlers
  const handleAddTransaction = (tx: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...tx,
      id: 'tx_' + Date.now()
    };
    setTransactions(prev => [newTx, ...prev]);

    // Adjust Account Balance dynamically!
    setAccounts(prevAccs => {
      return prevAccs.map(acc => {
        if (acc.id === tx.accountId) {
          const balanceDiff = tx.type === 'income' ? tx.amount : -tx.amount;
          return { ...acc, balance: acc.balance + balanceDiff };
        }
        if (tx.type === 'transfer' && acc.id === tx.toAccountId) {
          return { ...acc, balance: acc.balance + tx.amount };
        }
        return acc;
      });
    });
  };

  const handleEditTransaction = (id: string, updatedTx: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        // Rollback previous balance changes
        setAccounts(prevAccs => prevAccs.map(acc => {
          if (acc.id === t.accountId) {
            const rollbackDiff = t.type === 'income' ? -t.amount : t.amount;
            return { ...acc, balance: acc.balance + rollbackDiff };
          }
          if (t.type === 'transfer' && acc.id === t.toAccountId) {
            return { ...acc, balance: acc.balance - t.amount };
          }
          return acc;
        }));

        const merged = { ...t, ...updatedTx } as Transaction;

        // Apply new balance updates
        setAccounts(prevAccs => prevAccs.map(acc => {
          if (acc.id === merged.accountId) {
            const applyDiff = merged.type === 'income' ? merged.amount : -merged.amount;
            return { ...acc, balance: acc.balance + applyDiff };
          }
          if (merged.type === 'transfer' && acc.id === merged.toAccountId) {
            return { ...acc, balance: acc.balance + merged.amount };
          }
          return acc;
        }));

        return merged;
      }
      return t;
    }));
  };

  const handleDeleteTransaction = (id: string) => {
    const target = transactions.find(t => t.id === id);
    if (target) {
      // Rollback balances on delete
      setAccounts(prevAccs => prevAccs.map(acc => {
        if (acc.id === target.accountId) {
          const rollbackDiff = target.type === 'income' ? -target.amount : target.amount;
          return { ...acc, balance: acc.balance + rollbackDiff };
        }
        if (target.type === 'transfer' && acc.id === target.toAccountId) {
          return { ...acc, balance: acc.balance - target.amount };
        }
        return acc;
      }));
    }
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleBulkImport = (importedTxs: Transaction[]) => {
    setTransactions(prev => [...importedTxs, ...prev]);

    // Apply balances for all imported items
    setAccounts(prevAccs => {
      let modAccs = [...prevAccs];
      importedTxs.forEach(tx => {
        modAccs = modAccs.map(acc => {
          if (acc.id === tx.accountId) {
            const balanceDiff = tx.type === 'income' ? tx.amount : -tx.amount;
            return { ...acc, balance: acc.balance + balanceDiff };
          }
          return acc;
        });
      });
      return modAccs;
    });
  };

  // 4. Accounts Handlers
  const handleAddAccount = (a: Omit<Account, 'id'>) => {
    const newAcc: Account = {
      ...a,
      id: 'acc_' + Date.now()
    };
    setAccounts(prev => [...prev, newAcc]);
  };

  const handleEditAccount = (id: string, a: Partial<Account>) => {
    setAccounts(prev => prev.map(item => item.id === id ? { ...item, ...a } : item));
  };

  const handleDeleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(item => item.id !== id));
  };

  const handleTransferFunds = (fromId: string, toId: string, amt: number) => {
    // Perform Transfer
    setAccounts(prev => prev.map(a => {
      if (a.id === fromId) return { ...a, balance: a.balance - amt };
      if (a.id === toId) return { ...a, balance: a.balance + amt };
      return a;
    }));

    // Record Transfer Transaction Log
    const source = accounts.find(a => a.id === fromId);
    const dest = accounts.find(a => a.id === toId);

    handleAddTransaction({
      description: `Asset Shift: ${source?.name || 'A'} ➔ ${dest?.name || 'B'}`,
      amount: amt,
      type: 'transfer',
      category: 'Investments',
      accountId: fromId,
      toAccountId: toId,
      date: new Date().toISOString().slice(0, 10),
      tags: ['transfer', 'shifting']
    });
  };

  // 5. Budgets Handlers
  const handleAddBudget = (b: Omit<Budget, 'id'>) => {
    setBudgets(prev => [...prev, { ...b, id: 'bd_' + Date.now() }]);
  };

  const handleEditBudget = (id: string, b: Partial<Budget>) => {
    setBudgets(prev => prev.map(item => item.id === id ? { ...item, ...b } : item));
  };

  const handleDeleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(item => item.id !== id));
  };

  // 6. Savings Goals Handlers
  const handleAddGoal = (g: Omit<SavingGoal, 'id'>) => {
    setGoals(prev => [...prev, { ...g, id: 'gl_' + Date.now() }]);
  };

  const handleEditGoal = (id: string, g: Partial<SavingGoal>) => {
    setGoals(prev => prev.map(item => item.id === id ? { ...item, ...g } : item));
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(prev => prev.filter(item => item.id !== id));
  };

  // 7. Investment Handlers
  const handleAddHolding = (h: Omit<InvestmentHolding, 'id'>) => {
    setHoldings(prev => [...prev, { ...h, id: 'hd_' + Date.now() }]);
  };

  const handleEditHolding = (id: string, h: Partial<InvestmentHolding>) => {
    setHoldings(prev => prev.map(item => item.id === id ? { ...item, ...h } : item));
  };

  const handleDeleteHolding = (id: string) => {
    setHoldings(prev => prev.filter(item => item.id !== id));
  };

  const handleLogInvestmentTx = (holdingId: string, txT: 'buy' | 'sell', qty: number, prc: number, dateStr: string) => {
    const newTx: InvestmentTransaction = {
      id: 'inv_tx_' + Date.now(),
      holdingId,
      type: txT,
      quantity: qty,
      price: prc,
      date: dateStr
    };
    setInvestmentTx(prev => [...prev, newTx]);

    // Adjust Holding quantity & avg buy price dynamically
    setHoldings(prevHoldings => {
      return prevHoldings.map(h => {
        if (h.id === holdingId) {
          const newQty = txT === 'buy' ? h.quantity + qty : Math.max(0, h.quantity - qty);
          const newBuyPrice = txT === 'buy' 
            ? ((h.quantity * h.buyPrice) + (qty * prc)) / (h.quantity + qty)
            : h.buyPrice; // average cost basis doesn't change on sells
          
          return {
            ...h,
            quantity: newQty,
            buyPrice: Math.round(newBuyPrice * 100) / 100
          };
        }
        return h;
      });
    });

    // Create a transaction ledger expense/income entry
    const holding = holdings.find(h => h.id === holdingId);
    handleAddTransaction({
      description: `${txT === 'buy' ? 'Investment purchase' : 'Investment sale'}: ${holding?.symbol || 'Asset'}`,
      amount: qty * prc,
      type: txT === 'buy' ? 'expense' : 'income',
      category: 'Investments',
      accountId: 'bank_2', // Brokerage account defaults
      date: dateStr,
      tags: ['investments', txT]
    });
  };

  // 8. Debts Handlers
  const handleAddDebt = (d: Omit<Debt, 'id'>) => {
    setDebts(prev => [...prev, { ...d, id: 'db_' + Date.now() }]);
  };

  const handleEditDebt = (id: string, d: Partial<Debt>) => {
    setDebts(prev => prev.map(item => item.id === id ? { ...item, ...d } : item));
  };

  const handleDeleteDebt = (id: string) => {
    setDebts(prev => prev.filter(item => item.id !== id));
  };

  // 9. Bills Handlers
  const handleAddBill = (b: Omit<BillSubscription, 'id'>) => {
    setBills(prev => [...prev, { ...b, id: 'bl_' + Date.now() }]);
  };

  const handleEditBill = (id: string, b: Partial<BillSubscription>) => {
    setBills(prev => prev.map(item => item.id === id ? { ...item, ...b } : item));
  };

  const handleDeleteBill = (id: string) => {
    setBills(prev => prev.filter(item => item.id !== id));
  };

  const handlePayBill = (id: string) => {
    const bill = bills.find(b => b.id === id);
    if (!bill) return;

    // Log Expense
    handleAddTransaction({
      description: `Bill Payment: ${bill.name}`,
      amount: bill.amount,
      type: 'expense',
      category: bill.category,
      accountId: 'bank_1',
      date: new Date().toISOString().slice(0, 10),
      tags: ['bills', 'subscription']
    });

    // Update last logged month to prevent double payments
    setBills(prev => prev.map(b => {
      if (b.id === id) {
        return {
          ...b,
          lastLoggedMonth: new Date().toISOString().slice(0, 7)
        };
      }
      return b;
    }));
  };

  // 10. Documents Handlers
  const handleUploadDocument = (doc: Omit<VaultDocument, 'id'>) => {
    const newDoc: VaultDocument = {
      ...doc,
      id: 'dc_' + Date.now()
    };
    setDocuments(prev => [newDoc, ...prev]);
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(item => item.id !== id));
  };

  // 11. Settings Handler
  const handleUpdateSettings = (newSettings: Partial<WealthSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  // ── Render Dynamic Subpage Content based on active tab state ──
  const renderSubpageContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardSubpage 
            transactions={transactions}
            accounts={accounts}
            goals={goals}
            bills={bills}
            settings={settings}
            setCurrentTab={setCurrentTab}
            onOpenAddTx={(flowType) => {
              setCurrentTab('transactions');
            }}
          />
        );
      case 'transactions':
        return (
          <TransactionsSubpage 
            transactions={transactions}
            accounts={accounts}
            settings={settings}
            onAddTransaction={handleAddTransaction}
            onEditTransaction={handleEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onBulkImport={handleBulkImport}
          />
        );
      case 'budgets':
        return (
          <BudgetsSubpage 
            budgets={budgets}
            transactions={transactions}
            settings={settings}
            onAddBudget={handleAddBudget}
            onEditBudget={handleEditBudget}
            onDeleteBudget={handleDeleteBudget}
          />
        );
      case 'goals':
        return (
          <GoalsSubpage 
            goals={goals}
            settings={settings}
            onAddGoal={handleAddGoal}
            onEditGoal={handleEditGoal}
            onDeleteGoal={handleDeleteGoal}
          />
        );
      case 'investments':
        return (
          <InvestmentsSubpage 
            holdings={holdings}
            transactions={investmentTx}
            settings={settings}
            onAddHolding={handleAddHolding}
            onEditHolding={handleEditHolding}
            onDeleteHolding={handleDeleteHolding}
            onLogTransaction={handleLogInvestmentTx}
          />
        );
      case 'debts':
        return (
          <DebtsSubpage 
            debts={debts}
            settings={settings}
            onAddDebt={handleAddDebt}
            onEditDebt={handleEditDebt}
            onDeleteDebt={handleDeleteDebt}
          />
        );
      case 'accounts':
        return (
          <AccountsSubpage 
            accounts={accounts}
            settings={settings}
            onAddAccount={handleAddAccount}
            onEditAccount={handleEditAccount}
            onDeleteAccount={handleDeleteAccount}
            onTransferFunds={handleTransferFunds}
          />
        );
      case 'bills':
        return (
          <BillsSubpage 
            bills={bills}
            settings={settings}
            onAddBill={handleAddBill}
            onEditBill={handleEditBill}
            onDeleteBill={handleDeleteBill}
            onPayBill={handlePayBill}
          />
        );
      case 'reports':
        return (
          <ReportsSubpage 
            transactions={transactions}
            accounts={accounts}
            settings={settings}
          />
        );
      case 'forecast':
        return (
          <ForecastSubpage 
            transactions={transactions}
            accounts={accounts}
            goals={goals}
            settings={settings}
          />
        );
      case 'calendar':
        return (
          <FinancialCalendarSubpage 
            bills={bills}
            debts={debts}
            settings={settings}
          />
        );
      case 'documents':
        return (
          <DocumentsSubpage 
            documents={documents}
            onUploadDocument={handleUploadDocument}
            onDeleteDocument={handleDeleteDocument}
          />
        );
      case 'settings':
        return (
          <SettingsSubpage 
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />
        );
      default:
        return <div className="text-center py-12">Subpage under construction.</div>;
    }
  };

  // Sidebar Grouped Options Definition
  const subMenuGroups = [
    {
      title: 'Financial Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={14} /> },
        { id: 'reports', label: 'Reports', icon: <BarChart3 size={14} /> },
        { id: 'forecast', label: 'Forecast', icon: <TrendingUp size={14} /> }
      ]
    },
    {
      title: 'Money Management',
      items: [
        { id: 'transactions', label: 'Transactions', icon: <Coins size={14} /> },
        { id: 'budgets', label: 'Budgets', icon: <PiggyBank size={14} /> },
        { id: 'bills', label: 'Bills & Subs', icon: <RefreshCw size={14} /> }
      ]
    },
    {
      title: 'Wealth & Assets',
      items: [
        { id: 'investments', label: 'Investments', icon: <Briefcase size={14} /> },
        { id: 'accounts', name: 'accounts', label: 'Accounts', icon: <Landmark size={14} /> },
        { id: 'goals', label: 'Savings Goals', icon: <Target size={14} /> }
      ]
    },
    {
      title: 'Planning & Tools',
      items: [
        { id: 'debts', label: 'Debts & EMIs', icon: <CreditCard size={14} /> },
        { id: 'calendar', label: 'Cal Reminders', icon: <Calendar size={14} /> }
      ]
    },
    {
      title: 'System Vault',
      items: [
        { id: 'documents', label: 'Documents', icon: <FolderOpen size={14} /> },
        { id: 'settings', label: 'Settings & UPI', icon: <Settings size={14} /> }
      ]
    }
  ];

  return (
    <div className="flex flex-1 flex-col overflow-y-auto bg-[#0e0e11] text-[#e3e3e3] custom-scrollbar relative">
      
      {/* ── Content Viewport ── */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 w-full max-w-6xl mx-auto space-y-6">
        
        {/* Sticky Back Navigation Header for subpages */}
        {currentTab !== 'dashboard' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#222225] animate-in slide-in-from-top-2 duration-200">
            <button 
              onClick={() => setCurrentTab('dashboard')}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#131314] hover:bg-[#28292a] border border-[#2b2c2f] rounded-xl text-xs font-bold text-gray-300 hover:text-white transition-all cursor-pointer shadow active:scale-95 shrink-0 w-fit"
            >
              <span>← Back to Control Center</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 bg-[#18191c] px-2.5 py-1 rounded border border-[#222225]">
                Active Hub: {subMenuGroups.flatMap(g => g.items).find(i => i.id === currentTab)?.label || 'Subpage'}
              </span>
            </div>
          </div>
        )}

        {renderSubpageContent()}
      </main>

    </div>
  );
};

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense' | 'transfer';
  category: string;
  accountId: string;
  toAccountId?: string; // For transfers
  date: string;
  tags: string[];
  merchant?: string;
  notes?: string;
  receiptName?: string;
  receiptData?: string; // base64 mock
}

export interface Budget {
  id: string;
  category: string;
  limitAmount: number;
  period: 'monthly' | 'weekly';
  rollover: boolean;
}

export interface SavingGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: 'Emergency' | 'Home' | 'Vacation' | 'Retirement' | 'Education' | 'Other';
}

export interface InvestmentHolding {
  id: string;
  symbol: string;
  name: string;
  type: 'Stock' | 'Mutual Fund' | 'Crypto' | 'Gold' | 'EPF' | 'PPF' | 'NPS';
  quantity: number;
  buyPrice: number;
  currentPrice: number;
}

export interface InvestmentTransaction {
  id: string;
  holdingId: string;
  type: 'buy' | 'sell';
  quantity: number;
  price: number;
  date: string;
}

export interface Debt {
  id: string;
  name: string;
  type: 'Credit Card' | 'Personal' | 'Home' | 'Vehicle' | 'EMI';
  principal: number;
  balance: number;
  interestRate: number; // in %
  durationMonths: number;
  monthlyEmi: number;
  startDate: string;
}

export interface Account {
  id: string;
  name: string;
  type: 'Bank' | 'Wallet' | 'Cash' | 'Credit Card' | 'Investment';
  balance: number;
  color: string; // for card UI
}

export interface BillSubscription {
  id: string;
  name: string;
  amount: number;
  category: string;
  dueDate: number; // Day of month (1-31)
  isRecurring: boolean;
  autoLog: boolean;
  lastLoggedMonth?: string; // e.g. "2026-05"
}

export interface VaultDocument {
  id: string;
  name: string;
  folder: string;
  uploadDate: string;
  size: string;
  dataUrl?: string; // base64 content
}

export interface WealthSettings {
  currencySymbol: string; // '$', '₹', '€', '£'
  currencyCode: string; // 'USD', 'INR', 'EUR', 'GBP'
  useIndianFormat: boolean; // 1,00,000 lakhs format
  upiId?: string; // e.g. self@upi
  enableNotifications: boolean;
}

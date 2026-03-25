export type PaymentMethod = 'cash' | 'card' | 'transfer';
export type IncomeRecurrence = 'once' | 'monthly' | 'weekly' | 'yearly';
export type AccountType = 'cash' | 'bank' | 'savings' | 'investment' | 'other';

// ── Account ────────────────────────────────────────────────────
export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;       // current balance (auto-updated)
  color: string;         // Tailwind class
  icon: string;          // Lucide icon name
  isDefault: boolean;
  createdAt: string;
}

// ── Transfer ───────────────────────────────────────────────────
export interface Transfer {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  date: string;
  note: string;
  createdAt: string;
}

// ── Category ───────────────────────────────────────────────────
export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

// ── Expense ────────────────────────────────────────────────────
export interface Expense {
  id: string;
  amount: number;
  categoryId: string;
  accountId?: string;       // optional — links to Account
  date: string;
  note: string;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

// ── Income Source ──────────────────────────────────────────────
export interface IncomeSource {
  id: string;
  name: string;
  icon: string;
  color: string;
}

// ── Income ─────────────────────────────────────────────────────
export interface Income {
  id: string;
  amount: number;
  sourceId: string;
  accountId?: string;       // optional — links to Account
  date: string;
  note: string;
  paymentMethod: PaymentMethod;
  recurrence: IncomeRecurrence;
  createdAt: string;
}

// ── Budget ─────────────────────────────────────────────────────
export interface CategoryBudget {
  categoryId: string;
  limit: number;
}

export interface Budget {
  monthly: number;
  categoryBudgets: CategoryBudget[];
}

// ── App Settings ───────────────────────────────────────────────
export interface AppSettings {
  darkMode: boolean;
  currency: string;
}

// ── Goals ──────────────────────────────────────────────────────
export interface GoalContribution {
  id: string;
  amount: number;
  date: string;
  note: string;
}

export interface Goal {
  id: string;
  name: string;
  description: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
  icon: string;
  color: string;
  contributions: GoalContribution[];
  createdAt: string;
  completed: boolean;
}

export type PaymentMethod = 'cash' | 'card' | 'transfer';

export type IncomeRecurrence = 'once' | 'monthly' | 'weekly' | 'yearly';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Expense {
  id: string;
  amount: number;
  categoryId: string;
  date: string;
  note: string;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

export interface IncomeSource {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Income {
  id: string;
  amount: number;
  sourceId: string;
  date: string;
  note: string;
  paymentMethod: PaymentMethod;
  recurrence: IncomeRecurrence;
  createdAt: string;
}

export interface CategoryBudget {
  categoryId: string;
  limit: number;
}

export interface Budget {
  monthly: number;
  categoryBudgets: CategoryBudget[];
}

export interface AppSettings {
  darkMode: boolean;
  currency: string;
}

// ── Goals ──────────────────────────────────────────────────────────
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
  targetDate: string;       // "YYYY-MM-DD"
  icon: string;             // Lucide icon name
  color: string;            // Tailwind class e.g. "bg-blue-500"
  contributions: GoalContribution[];
  createdAt: string;
  completed: boolean;
}

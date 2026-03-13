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

export interface Budget {
  monthly: number;
}

export interface AppSettings {
  darkMode: boolean;
  currency: string;
}

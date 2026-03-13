export type PaymentMethod = 'cash' | 'card' | 'transfer';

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
  date: string; // ISO format YYYY-MM-DD
  note: string;
  paymentMethod: PaymentMethod;
  createdAt: string; // ISO format
}

export interface Budget {
  monthly: number;
}

export interface AppSettings {
  darkMode: boolean;
  currency: string;
}

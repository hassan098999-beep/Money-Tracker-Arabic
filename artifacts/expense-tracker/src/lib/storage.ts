import { Expense, Category, Budget, AppSettings } from './types';

// Initial Data
export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'طعام', icon: 'Utensils', color: 'bg-orange-500' },
  { id: '2', name: 'قهوة', icon: 'Coffee', color: 'bg-amber-700' },
  { id: '3', name: 'نقل', icon: 'Car', color: 'bg-blue-500' },
  { id: '4', name: 'بيت', icon: 'Home', color: 'bg-emerald-500' },
  { id: '5', name: 'فواتير', icon: 'Receipt', color: 'bg-yellow-500' },
  { id: '6', name: 'ترفيه', icon: 'Gamepad2', color: 'bg-purple-500' },
  { id: '7', name: 'صحة', icon: 'Activity', color: 'bg-red-500' },
  { id: '8', name: 'أخرى', icon: 'Package', color: 'bg-slate-500' },
];

const DEFAULT_BUDGET: Budget = { monthly: 1000 };
const DEFAULT_SETTINGS: AppSettings = { darkMode: false, currency: 'TND' };

// Helpers
const getParsedItem = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setItem = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

// --- Storage API ---

export const storage = {
  // Expenses
  getExpenses: async (): Promise<Expense[]> => getParsedItem<Expense[]>('expense_tracker_expenses', []),
  
  saveExpense: async (expense: Omit<Expense, 'id' | 'createdAt'>): Promise<Expense> => {
    const expenses = await storage.getExpenses();
    const newExpense: Expense = {
      ...expense,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    setItem('expense_tracker_expenses', [newExpense, ...expenses]);
    return newExpense;
  },

  updateExpense: async (id: string, updates: Partial<Expense>): Promise<Expense> => {
    const expenses = await storage.getExpenses();
    const index = expenses.findIndex(e => e.id === id);
    if (index === -1) throw new Error('Expense not found');
    
    const updated = { ...expenses[index], ...updates };
    expenses[index] = updated;
    setItem('expense_tracker_expenses', expenses);
    return updated;
  },

  deleteExpense: async (id: string): Promise<void> => {
    const expenses = await storage.getExpenses();
    setItem('expense_tracker_expenses', expenses.filter(e => e.id !== id));
  },

  // Categories
  getCategories: async (): Promise<Category[]> => {
    const cats = getParsedItem<Category[]>('expense_tracker_categories', DEFAULT_CATEGORIES);
    if (!cats || cats.length === 0) {
      setItem('expense_tracker_categories', DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    return cats;
  },

  saveCategory: async (category: Omit<Category, 'id'>): Promise<Category> => {
    const categories = await storage.getCategories();
    const newCategory = { ...category, id: crypto.randomUUID() };
    setItem('expense_tracker_categories', [...categories, newCategory]);
    return newCategory;
  },

  updateCategory: async (id: string, updates: Partial<Category>): Promise<Category> => {
    const categories = await storage.getCategories();
    const index = categories.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Category not found');
    
    const updated = { ...categories[index], ...updates };
    categories[index] = updated;
    setItem('expense_tracker_categories', categories);
    return updated;
  },

  deleteCategory: async (id: string): Promise<void> => {
    const categories = await storage.getCategories();
    // Default categories protection could be added here, but we allow full control
    setItem('expense_tracker_categories', categories.filter(c => c.id !== id));
  },

  // Budget
  getBudget: async (): Promise<Budget> => getParsedItem<Budget>('expense_tracker_budget', DEFAULT_BUDGET),
  
  saveBudget: async (budget: Budget): Promise<Budget> => {
    setItem('expense_tracker_budget', budget);
    return budget;
  },

  // Settings
  getSettings: async (): Promise<AppSettings> => getParsedItem<AppSettings>('expense_tracker_settings', DEFAULT_SETTINGS),
  
  saveSettings: async (settings: Partial<AppSettings>): Promise<AppSettings> => {
    const current = await storage.getSettings();
    const updated = { ...current, ...settings };
    setItem('expense_tracker_settings', updated);
    return updated;
  }
};

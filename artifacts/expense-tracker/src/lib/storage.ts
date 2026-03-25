import { Expense, Category, Budget, AppSettings, Income, IncomeSource, Goal, GoalContribution } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'طعام',    icon: 'Utensils',          color: 'bg-orange-500' },
  { id: '2', name: 'قهوة',    icon: 'Coffee',             color: 'bg-amber-700' },
  { id: '3', name: 'نقل',     icon: 'Car',                color: 'bg-blue-500' },
  { id: '4', name: 'بيت',     icon: 'Home',               color: 'bg-emerald-500' },
  { id: '5', name: 'فواتير',  icon: 'Receipt',            color: 'bg-yellow-500' },
  { id: '6', name: 'ترفيه',   icon: 'Gamepad2',           color: 'bg-purple-500' },
  { id: '7', name: 'صحة',     icon: 'Activity',           color: 'bg-red-500' },
  { id: '8', name: 'أخرى',   icon: 'Package',            color: 'bg-slate-500' },
];

export const DEFAULT_INCOME_SOURCES: IncomeSource[] = [
  { id: 'is-1', name: 'راتب',         icon: 'Briefcase',        color: 'bg-emerald-500' },
  { id: 'is-2', name: 'عمل حر',       icon: 'Laptop',           color: 'bg-blue-500' },
  { id: 'is-3', name: 'استثمارات',    icon: 'TrendingUp',       color: 'bg-violet-500' },
  { id: 'is-4', name: 'أعمال تجارية', icon: 'Store',            color: 'bg-orange-500' },
  { id: 'is-5', name: 'هدية',         icon: 'Gift',             color: 'bg-pink-500' },
  { id: 'is-6', name: 'إيجار',        icon: 'Building',         color: 'bg-amber-500' },
  { id: 'is-7', name: 'مكافأة',       icon: 'Star',             color: 'bg-yellow-500' },
  { id: 'is-8', name: 'أخرى',        icon: 'CircleDollarSign', color: 'bg-slate-500' },
];

const DEFAULT_BUDGET: Budget = { monthly: 1000, categoryBudgets: [] };
const DEFAULT_SETTINGS: AppSettings = { darkMode: false, currency: 'TND' };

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

export const storage = {
  // Expenses
  getExpenses: async (): Promise<Expense[]> =>
    getParsedItem<Expense[]>('expense_tracker_expenses', []),

  saveExpense: async (expense: Omit<Expense, 'id' | 'createdAt'>): Promise<Expense> => {
    const expenses = await storage.getExpenses();
    const newExpense: Expense = { ...expense, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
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
    setItem('expense_tracker_categories', categories.filter(c => c.id !== id));
  },

  // Income Sources
  getIncomeSources: async (): Promise<IncomeSource[]> => {
    const sources = getParsedItem<IncomeSource[]>('expense_tracker_income_sources', DEFAULT_INCOME_SOURCES);
    if (!sources || sources.length === 0) {
      setItem('expense_tracker_income_sources', DEFAULT_INCOME_SOURCES);
      return DEFAULT_INCOME_SOURCES;
    }
    return sources;
  },

  saveIncomeSource: async (source: Omit<IncomeSource, 'id'>): Promise<IncomeSource> => {
    const sources = await storage.getIncomeSources();
    const newSource = { ...source, id: crypto.randomUUID() };
    setItem('expense_tracker_income_sources', [...sources, newSource]);
    return newSource;
  },

  updateIncomeSource: async (id: string, updates: Partial<IncomeSource>): Promise<IncomeSource> => {
    const sources = await storage.getIncomeSources();
    const index = sources.findIndex(s => s.id === id);
    if (index === -1) throw new Error('Income source not found');
    const updated = { ...sources[index], ...updates };
    sources[index] = updated;
    setItem('expense_tracker_income_sources', sources);
    return updated;
  },

  deleteIncomeSource: async (id: string): Promise<void> => {
    const sources = await storage.getIncomeSources();
    setItem('expense_tracker_income_sources', sources.filter(s => s.id !== id));
  },

  // Income
  getIncomes: async (): Promise<Income[]> =>
    getParsedItem<Income[]>('expense_tracker_incomes', []),

  saveIncome: async (income: Omit<Income, 'id' | 'createdAt'>): Promise<Income> => {
    const incomes = await storage.getIncomes();
    const newIncome: Income = { ...income, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    setItem('expense_tracker_incomes', [newIncome, ...incomes]);
    return newIncome;
  },

  updateIncome: async (id: string, updates: Partial<Income>): Promise<Income> => {
    const incomes = await storage.getIncomes();
    const index = incomes.findIndex(i => i.id === id);
    if (index === -1) throw new Error('Income not found');
    const updated = { ...incomes[index], ...updates };
    incomes[index] = updated;
    setItem('expense_tracker_incomes', incomes);
    return updated;
  },

  deleteIncome: async (id: string): Promise<void> => {
    const incomes = await storage.getIncomes();
    setItem('expense_tracker_incomes', incomes.filter(i => i.id !== id));
  },

  // Budget
  getBudget: async (): Promise<Budget> => {
    const b = getParsedItem<Budget>('expense_tracker_budget', DEFAULT_BUDGET);
    // Migrate old format (monthly only) to new format with categoryBudgets
    if (!b.categoryBudgets) return { ...b, categoryBudgets: [] };
    return b;
  },

  saveBudget: async (budget: Budget): Promise<Budget> => {
    setItem('expense_tracker_budget', budget);
    return budget;
  },

  // Settings
  getSettings: async (): Promise<AppSettings> =>
    getParsedItem<AppSettings>('expense_tracker_settings', DEFAULT_SETTINGS),

  saveSettings: async (settings: Partial<AppSettings>): Promise<AppSettings> => {
    const current = await storage.getSettings();
    const updated = { ...current, ...settings };
    setItem('expense_tracker_settings', updated);
    return updated;
  },

  // ── Goals ───────────────────────────────────────────────────────
  getGoals: async (): Promise<Goal[]> =>
    getParsedItem<Goal[]>('expense_tracker_goals', []),

  saveGoal: async (goal: Omit<Goal, 'id' | 'createdAt' | 'contributions' | 'completed'>): Promise<Goal> => {
    const goals = await storage.getGoals();
    const newGoal: Goal = {
      ...goal,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      contributions: [],
      completed: false,
    };
    setItem('expense_tracker_goals', [...goals, newGoal]);
    return newGoal;
  },

  updateGoal: async (id: string, updates: Partial<Goal>): Promise<Goal> => {
    const goals = await storage.getGoals();
    const index = goals.findIndex(g => g.id === id);
    if (index === -1) throw new Error('Goal not found');
    const updated = { ...goals[index], ...updates };
    goals[index] = updated;
    setItem('expense_tracker_goals', goals);
    return updated;
  },

  deleteGoal: async (id: string): Promise<void> => {
    const goals = await storage.getGoals();
    setItem('expense_tracker_goals', goals.filter(g => g.id !== id));
  },

  addGoalContribution: async (goalId: string, contribution: Omit<GoalContribution, 'id'>): Promise<Goal> => {
    const goals = await storage.getGoals();
    const index = goals.findIndex(g => g.id === goalId);
    if (index === -1) throw new Error('Goal not found');
    const newContribution: GoalContribution = { ...contribution, id: crypto.randomUUID() };
    const newSaved = goals[index].savedAmount + contribution.amount;
    const completed = newSaved >= goals[index].targetAmount;
    const updated: Goal = {
      ...goals[index],
      savedAmount: newSaved,
      contributions: [newContribution, ...goals[index].contributions],
      completed,
    };
    goals[index] = updated;
    setItem('expense_tracker_goals', goals);
    return updated;
  },
};

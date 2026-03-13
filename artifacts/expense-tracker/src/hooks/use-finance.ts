import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { storage } from "../lib/storage";
import { Expense, Category, Budget, AppSettings, Income, IncomeSource } from "../lib/types";

// Keys
export const keys = {
  expenses: ['expenses'],
  categories: ['categories'],
  budget: ['budget'],
  settings: ['settings'],
  incomes: ['incomes'],
  incomeSources: ['incomeSources'],
};

// --- Expenses ---
export function useExpenses() {
  return useQuery({ queryKey: keys.expenses, queryFn: storage.getExpenses });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storage.saveExpense,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.expenses }),
  });
}

export function useUpdateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...updates }: { id: string } & Partial<Expense>) => storage.updateExpense(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.expenses }),
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storage.deleteExpense,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.expenses }),
  });
}

// --- Categories ---
export function useCategories() {
  return useQuery({ queryKey: keys.categories, queryFn: storage.getCategories });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storage.saveCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.categories }),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...updates }: { id: string } & Partial<Category>) => storage.updateCategory(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.categories }),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storage.deleteCategory,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.categories }),
  });
}

// --- Income Sources ---
export function useIncomeSources() {
  return useQuery({ queryKey: keys.incomeSources, queryFn: storage.getIncomeSources });
}

export function useCreateIncomeSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storage.saveIncomeSource,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.incomeSources }),
  });
}

export function useUpdateIncomeSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...updates }: { id: string } & Partial<IncomeSource>) => storage.updateIncomeSource(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.incomeSources }),
  });
}

export function useDeleteIncomeSource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storage.deleteIncomeSource,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.incomeSources }),
  });
}

// --- Income ---
export function useIncomes() {
  return useQuery({ queryKey: keys.incomes, queryFn: storage.getIncomes });
}

export function useCreateIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storage.saveIncome,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.incomes }),
  });
}

export function useUpdateIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...updates }: { id: string } & Partial<Income>) => storage.updateIncome(id, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.incomes }),
  });
}

export function useDeleteIncome() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storage.deleteIncome,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.incomes }),
  });
}

// --- Budget ---
export function useBudget() {
  return useQuery({ queryKey: keys.budget, queryFn: storage.getBudget });
}

export function useUpdateBudget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storage.saveBudget,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.budget }),
  });
}

// --- Settings ---
export function useSettings() {
  return useQuery({ queryKey: keys.settings, queryFn: storage.getSettings });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: storage.saveSettings,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.settings }),
  });
}

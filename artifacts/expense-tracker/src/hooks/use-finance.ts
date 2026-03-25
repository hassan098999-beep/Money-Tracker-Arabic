import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { storage } from "../lib/storage";
import { Expense, Category, Budget, AppSettings, Income, IncomeSource, Goal, GoalContribution } from "../lib/types";

export const keys = {
  expenses:      ['expenses'],
  categories:    ['categories'],
  budget:        ['budget'],
  settings:      ['settings'],
  incomes:       ['incomes'],
  incomeSources: ['incomeSources'],
  goals:         ['goals'],
};

// --- Expenses ---
export function useExpenses() {
  return useQuery({ queryKey: keys.expenses, queryFn: storage.getExpenses });
}
export function useCreateExpense() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.saveExpense, onSuccess: () => qc.invalidateQueries({ queryKey: keys.expenses }) });
}
export function useUpdateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...u }: { id: string } & Partial<Expense>) => storage.updateExpense(id, u),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.expenses }),
  });
}
export function useDeleteExpense() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.deleteExpense, onSuccess: () => qc.invalidateQueries({ queryKey: keys.expenses }) });
}

// --- Categories ---
export function useCategories() {
  return useQuery({ queryKey: keys.categories, queryFn: storage.getCategories });
}
export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.saveCategory, onSuccess: () => qc.invalidateQueries({ queryKey: keys.categories }) });
}
export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...u }: { id: string } & Partial<Category>) => storage.updateCategory(id, u),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.categories }),
  });
}
export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.deleteCategory, onSuccess: () => qc.invalidateQueries({ queryKey: keys.categories }) });
}

// --- Income Sources ---
export function useIncomeSources() {
  return useQuery({ queryKey: keys.incomeSources, queryFn: storage.getIncomeSources });
}
export function useCreateIncomeSource() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.saveIncomeSource, onSuccess: () => qc.invalidateQueries({ queryKey: keys.incomeSources }) });
}
export function useUpdateIncomeSource() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...u }: { id: string } & Partial<IncomeSource>) => storage.updateIncomeSource(id, u),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.incomeSources }),
  });
}
export function useDeleteIncomeSource() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.deleteIncomeSource, onSuccess: () => qc.invalidateQueries({ queryKey: keys.incomeSources }) });
}

// --- Income ---
export function useIncomes() {
  return useQuery({ queryKey: keys.incomes, queryFn: storage.getIncomes });
}
export function useCreateIncome() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.saveIncome, onSuccess: () => qc.invalidateQueries({ queryKey: keys.incomes }) });
}
export function useUpdateIncome() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...u }: { id: string } & Partial<Income>) => storage.updateIncome(id, u),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.incomes }),
  });
}
export function useDeleteIncome() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.deleteIncome, onSuccess: () => qc.invalidateQueries({ queryKey: keys.incomes }) });
}

// --- Budget ---
export function useBudget() {
  return useQuery({ queryKey: keys.budget, queryFn: storage.getBudget });
}
export function useUpdateBudget() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.saveBudget, onSuccess: () => qc.invalidateQueries({ queryKey: keys.budget }) });
}

// --- Settings ---
export function useSettings() {
  return useQuery({ queryKey: keys.settings, queryFn: storage.getSettings });
}
export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.saveSettings, onSuccess: () => qc.invalidateQueries({ queryKey: keys.settings }) });
}

// --- Goals ---
export function useGoals() {
  return useQuery({ queryKey: keys.goals, queryFn: storage.getGoals });
}
export function useCreateGoal() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.saveGoal, onSuccess: () => qc.invalidateQueries({ queryKey: keys.goals }) });
}
export function useUpdateGoal() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...u }: { id: string } & Partial<Goal>) => storage.updateGoal(id, u),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.goals }),
  });
}
export function useDeleteGoal() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: storage.deleteGoal, onSuccess: () => qc.invalidateQueries({ queryKey: keys.goals }) });
}
export function useAddGoalContribution() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ goalId, contribution }: { goalId: string; contribution: Omit<GoalContribution, 'id'> }) =>
      storage.addGoalContribution(goalId, contribution),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.goals }),
  });
}

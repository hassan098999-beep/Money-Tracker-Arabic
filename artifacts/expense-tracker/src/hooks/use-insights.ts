import { useMemo } from "react";
import { useExpenses, useCategories, useBudget } from "./use-finance";
import { isSameMonth, parseISO, subMonths, getDay, differenceInDays } from "date-fns";

export function useInsights() {
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();
  const { data: budget } = useBudget();

  return useMemo(() => {
    if (expenses.length === 0) return [];

    const now = new Date();
    const currentMonthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), now));
    const lastMonthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), subMonths(now, 1)));

    const insights = [];

    // 1. Top Category
    if (currentMonthExpenses.length > 0) {
      const categoryTotals = currentMonthExpenses.reduce((acc, exp) => {
        acc[exp.categoryId] = (acc[exp.categoryId] || 0) + exp.amount;
        return acc;
      }, {} as Record<string, number>);

      const topCategoryId = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]?.[0];
      const topCategory = categories.find(c => c.id === topCategoryId);
      const totalMonth = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
      const percentage = topCategoryId ? Math.round((categoryTotals[topCategoryId] / totalMonth) * 100) : 0;

      if (topCategory && percentage > 0) {
        insights.push({
          icon: 'TrendingUp',
          title: 'أكثر فئة صرفاً',
          description: `أكثر فئة صرفاً هذا الشهر: ${topCategory.name} (${percentage}٪)`,
          color: 'bg-orange-500',
          type: 'warning'
        });
      }
    }

    // 2. Budget Status
    if (budget && currentMonthExpenses.length > 0) {
      const totalMonth = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
      const limit = budget.monthly;
      const percentage = Math.round((totalMonth / limit) * 100);
      
      if (percentage >= 90) {
        insights.push({
          icon: 'AlertTriangle',
          title: 'تحذير الميزانية',
          description: `لقد استهلكت ${percentage}٪ من ميزانيتك! انتبه لمصاريفك.`,
          color: 'bg-red-500',
          type: 'danger'
        });
      } else if (percentage <= 50) {
        insights.push({
          icon: 'CheckCircle',
          title: 'أداء ممتاز',
          description: `أنت تدير ميزانيتك بذكاء. استهلكت ${percentage}٪ فقط.`,
          color: 'bg-emerald-500',
          type: 'success'
        });
      }
    }

    // 3. Month Comparison
    const currentTotal = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    const lastTotal = lastMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
    if (lastTotal > 0) {
      const diff = lastTotal - currentTotal;
      if (diff > 0) {
        insights.push({
          icon: 'PiggyBank',
          title: 'توفير جيد',
          description: `وفّرت ${diff.toFixed(3)} د.ت مقارنة بالشهر الماضي!`,
          color: 'bg-blue-500',
          type: 'success'
        });
      }
    }

    // 4. Daily Average
    if (currentMonthExpenses.length > 0) {
      const daysPassed = now.getDate();
      const avg = currentTotal / daysPassed;
      insights.push({
        icon: 'Calendar',
        title: 'متوسط المصروف',
        description: `متوسط مصروفك اليومي: ${avg.toFixed(3)} د.ت`,
        color: 'bg-indigo-500',
        type: 'info'
      });
    }

    // 5. Best/Worst Day
    const daysTotals = [0,0,0,0,0,0,0];
    expenses.forEach(e => {
      const d = getDay(parseISO(e.date));
      daysTotals[d] += e.amount;
    });
    const maxDayAmount = Math.max(...daysTotals);
    const maxDayIndex = daysTotals.indexOf(maxDayAmount);
    const dayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    
    if (maxDayAmount > 0) {
      insights.push({
        icon: 'CalendarX',
        title: 'يوم الاستهلاك',
        description: `أنت تصرف أكثر من المعدل يوم ${dayNames[maxDayIndex]}`,
        color: 'bg-purple-500',
        type: 'warning'
      });
    }

    return insights;
  }, [expenses, categories, budget]);
}
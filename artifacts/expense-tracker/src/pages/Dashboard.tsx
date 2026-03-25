import { useMemo } from "react";
import { useExpenses, useCategories, useBudget, useIncomes, useIncomeSources } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, Calendar, TrendingDown, Clock, TrendingUp, ArrowUpCircle, ArrowDownCircle, Scale } from "lucide-react";
import { formatTND, formatDate } from "@/lib/format";
import { parseISO, isSameDay, isSameWeek, isSameMonth, subMonths, format, startOfMonth, eachDayOfInterval, endOfMonth } from "date-fns";
import { ar } from "date-fns/locale";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Legend } from "recharts";
import { IconRenderer } from "@/components/ui/IconRenderer";
import { Link } from "wouter";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { useInsights } from "@/hooks/use-insights";
import { ExpenseFormDialog } from "@/components/ExpenseFormDialog";
import { motion } from "framer-motion";
import * as LucideIcons from "lucide-react";
import { cn } from "@/lib/utils";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const } }),
};

const getColorHex = (twColor: string) => {
  const map: Record<string, string> = {
    'orange-500': '#f97316', 'amber-700': '#b45309', 'blue-500': '#3b82f6',
    'emerald-500': '#10b981', 'yellow-500': '#eab308', 'purple-500': '#a855f7',
    'red-500': '#ef4444', 'slate-500': '#64748b',
  };
  return map[twColor] || '#94a3b8';
};

export default function Dashboard() {
  const { data: expenses = [], isLoading: loadingExpenses } = useExpenses();
  const { data: categories = [], isLoading: loadingCats } = useCategories();
  const { data: incomes = [] } = useIncomes();
  const { data: incomeSources = [] } = useIncomeSources();
  const { data: budget } = useBudget();
  const insights = useInsights();

  const now = new Date();

  const expenseStats = useMemo(() => {
    let today = 0, week = 0, month = 0, lastMonth = 0;
    expenses.forEach(e => {
      const d = parseISO(e.date);
      if (isSameDay(d, now)) today += e.amount;
      if (isSameWeek(d, now)) week += e.amount;
      if (isSameMonth(d, now)) month += e.amount;
      if (isSameMonth(d, subMonths(now, 1))) lastMonth += e.amount;
    });
    const monthDiff = lastMonth ? ((month - lastMonth) / lastMonth) * 100 : 0;
    return { today, week, month, monthDiff };
  }, [expenses]);

  const incomeStats = useMemo(() => {
    const month = incomes.filter(i => isSameMonth(parseISO(i.date), now)).reduce((s, i) => s + i.amount, 0);
    const lastMonth = incomes.filter(i => isSameMonth(parseISO(i.date), subMonths(now, 1))).reduce((s, i) => s + i.amount, 0);
    return { month, lastMonth };
  }, [incomes]);

  const netBalance = incomeStats.month - expenseStats.month;
  const savingsRate = incomeStats.month > 0 ? ((netBalance / incomeStats.month) * 100) : 0;

  const pieData = useMemo(() => {
    const monthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), now));
    const grouped: Record<string, number> = {};
    monthExpenses.forEach(e => { grouped[e.categoryId] = (grouped[e.categoryId] || 0) + e.amount; });
    return Object.entries(grouped).map(([catId, amount]) => {
      const cat = categories.find(c => c.id === catId);
      return { name: cat?.name || 'غير معروف', value: amount, color: cat?.color.replace('bg-', '') || 'gray-500' };
    }).sort((a, b) => b.value - a.value);
  }, [expenses, categories]);

  // Combined income vs expense per day
  const combinedDayData = useMemo(() => {
    const days = eachDayOfInterval({ start: startOfMonth(now), end: endOfMonth(now) });
    return days.map(d => {
      const dayStr = format(d, 'yyyy-MM-dd');
      const dayExpense = expenses.filter(e => e.date === dayStr).reduce((s, e) => s + e.amount, 0);
      const dayIncome = incomes.filter(i => i.date === dayStr).reduce((s, i) => s + i.amount, 0);
      return { day: d.getDate(), expense: dayExpense, income: dayIncome };
    });
  }, [expenses, incomes]);

  const recentExpenses = useMemo(() => {
    return [...expenses].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
  }, [expenses]);

  if (loadingExpenses || loadingCats) {
    return (
      <div className="p-8 flex items-center justify-center gap-3">
        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-muted-foreground">جاري التحميل...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">نظرة عامة</h1>
          <p className="text-muted-foreground mt-1">ملخص وضعك المالي الكامل</p>
        </div>
        <ExpenseFormDialog>
          <Button size="lg" className="shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-white rounded-xl gap-2 font-bold">
            + إضافة مصروف
          </Button>
        </ExpenseFormDialog>
      </div>

      {/* Smart Insights */}
      {insights.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2 text-foreground">
            <span className="text-yellow-500">✨</span> الذكاء المالي
          </h2>
          <div className="flex overflow-x-auto pb-3 gap-3 snap-x" style={{ scrollbarWidth: 'none' }}>
            {insights.map((insight, idx) => {
              const Icon = (LucideIcons as any)[insight.icon] || LucideIcons.Info;
              return (
                <motion.div key={idx} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="min-w-[260px] snap-center shrink-0 p-4 rounded-2xl bg-card border border-border/60 flex items-start gap-3 shadow-sm">
                  <div className={`p-2 rounded-xl ${insight.color} text-white flex-shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-sm">{insight.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{insight.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Financial Summary: Income vs Expense vs Net */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div custom={0} variants={cardVariants} initial="hidden" animate="visible">
          <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 border-none shadow-lg text-white">
            <div className="absolute top-0 right-0 opacity-10 p-2">
              <ArrowUpCircle className="w-24 h-24 translate-x-4 -translate-y-6" />
            </div>
            <CardContent className="p-5 relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <ArrowUpCircle className="w-4 h-4 text-emerald-100" />
                <p className="text-sm font-medium text-emerald-100">دخل الشهر</p>
              </div>
              <div className="text-2xl font-bold"><AnimatedNumber value={incomeStats.month} formatFn={formatTND} /></div>
              <p className="text-xs text-emerald-200 mt-1">
                {incomeStats.lastMonth > 0 ? `الشهر الماضي: ${formatTND(incomeStats.lastMonth)}` : 'لا توجد بيانات سابقة'}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible">
          <Card className="relative overflow-hidden bg-gradient-to-br from-red-500 to-orange-600 border-none shadow-lg text-white">
            <div className="absolute top-0 right-0 opacity-10 p-2">
              <ArrowDownCircle className="w-24 h-24 translate-x-4 -translate-y-6" />
            </div>
            <CardContent className="p-5 relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <ArrowDownCircle className="w-4 h-4 text-red-100" />
                <p className="text-sm font-medium text-red-100">مصاريف الشهر</p>
              </div>
              <div className="text-2xl font-bold"><AnimatedNumber value={expenseStats.month} formatFn={formatTND} /></div>
              <div className="flex items-center mt-1 text-xs">
                {expenseStats.monthDiff > 0 ? (
                  <span className="text-red-200 flex items-center gap-1"><TrendingUp className="w-3 h-3" />+{expenseStats.monthDiff.toFixed(1)}% عن الشهر الماضي</span>
                ) : expenseStats.monthDiff < 0 ? (
                  <span className="text-emerald-200 flex items-center gap-1"><TrendingDown className="w-3 h-3" />{expenseStats.monthDiff.toFixed(1)}% عن الشهر الماضي</span>
                ) : <span className="text-red-200">لا توجد بيانات مقارنة</span>}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div custom={2} variants={cardVariants} initial="hidden" animate="visible">
          <Card className={cn(
            "relative overflow-hidden border-none shadow-lg text-white",
            netBalance >= 0 ? "bg-gradient-to-br from-blue-500 to-indigo-600" : "bg-gradient-to-br from-rose-600 to-pink-700"
          )}>
            <div className="absolute top-0 right-0 opacity-10 p-2">
              <Scale className="w-24 h-24 translate-x-4 -translate-y-6" />
            </div>
            <CardContent className="p-5 relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <Scale className="w-4 h-4 opacity-80" />
                <p className="text-sm font-medium opacity-80">الرصيد الصافي</p>
              </div>
              <div className="text-2xl font-bold">
                {netBalance >= 0 ? '+' : ''}<AnimatedNumber value={netBalance} formatter={formatTND} />
              </div>
              <p className="text-xs opacity-80 mt-1">
                {incomeStats.month > 0
                  ? `نسبة الادخار: ${savingsRate.toFixed(1)}%`
                  : 'أضف دخلك لحساب الميزان'}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Secondary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "مصاريف اليوم", value: expenseStats.today, icon: <Clock className="w-4 h-4" />, color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20" },
          { label: "مصاريف الأسبوع", value: expenseStats.week, icon: <Calendar className="w-4 h-4" />, color: "text-violet-600 bg-violet-50 dark:bg-violet-900/20" },
          { label: "الميزانية المتبقية", value: (budget?.monthly || 0) - expenseStats.month, icon: <Wallet className="w-4 h-4" />, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20" },
          { label: "متوسط يومي", value: expenseStats.month / Math.max(1, new Date().getDate()), icon: <TrendingDown className="w-4 h-4" />, color: "text-orange-600 bg-orange-50 dark:bg-orange-900/20" },
        ].map((s, i) => (
          <motion.div key={i} custom={i + 3} variants={cardVariants} initial="hidden" animate="visible">
            <Card className="shadow-sm border-border/50">
              <CardContent className="p-4">
                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2", s.color)}>{s.icon}</div>
                <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                <p className="font-bold text-sm text-foreground">{formatTND(s.value)}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Combined income vs expense daily bar chart */}
        <motion.div custom={7} variants={cardVariants} initial="hidden" animate="visible" className="lg:col-span-2">
          <Card className="shadow-sm border-border/50 bg-card/50">
            <CardHeader>
              <CardTitle className="text-base">الدخل مقابل المصاريف (هذا الشهر)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={combinedDayData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }} barCategoryGap="30%">
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} width={40} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '10px', fontSize: '12px' }}
                      formatter={(val: number, name: string) => [formatTND(val), name === 'income' ? 'الدخل' : 'المصاريف']}
                      labelFormatter={v => `يوم ${v}`}
                    />
                    <Bar dataKey="income" fill="#10b981" radius={[3, 3, 0, 0]} name="income" />
                    <Bar dataKey="expense" fill="#f97316" radius={[3, 3, 0, 0]} name="expense" />
                    <Legend formatter={v => v === 'income' ? 'الدخل' : 'المصاريف'} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Expense pie */}
        <motion.div custom={8} variants={cardVariants} initial="hidden" animate="visible">
          <Card className="shadow-sm border-border/50 bg-card/50">
            <CardHeader><CardTitle className="text-base">توزيع المصاريف</CardTitle></CardHeader>
            <CardContent>
              {pieData.length > 0 ? (
                <div className="h-64 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="45%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" stroke="none">
                        {pieData.map((entry, index) => (
                          <Cell key={index} fill={getColorHex(entry.color)} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val: number) => formatTND(val)}
                        contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ top: '-20px' }}>
                    <span className="text-xs text-muted-foreground">الإجمالي</span>
                    <span className="text-base font-bold text-foreground">{formatTND(expenseStats.month)}</span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {pieData.slice(0, 3).map((d, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getColorHex(d.color) }} />
                          <span className="text-muted-foreground">{d.name}</span>
                        </div>
                        <span className="font-semibold">{formatTND(d.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">لا توجد بيانات</div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Expenses */}
      <motion.div custom={9} variants={cardVariants} initial="hidden" animate="visible">
        <Card className="shadow-sm border-border/50 overflow-hidden bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
            <CardTitle className="text-base">آخر المصاريف</CardTitle>
            <Button variant="ghost" asChild className="text-primary hover:bg-primary/10 text-sm h-8">
              <Link href="/transactions">عرض الكل</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {recentExpenses.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <div className="text-4xl mb-3">📭</div>
                <p>لا توجد مصاريف مسجلة حتى الآن</p>
              </div>
            ) : (
              <div className="divide-y divide-border/40">
                {recentExpenses.map((expense, idx) => {
                  const category = categories.find(c => c.id === expense.categoryId);
                  return (
                    <motion.div key={expense.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.08 }}
                      className="flex items-center justify-between p-4 hover:bg-muted/40 transition-colors group relative overflow-hidden">
                      <div className={cn("absolute right-0 top-0 bottom-0 w-1", category?.color || 'bg-gray-400')} />
                      <div className="flex items-center gap-4 pr-3">
                        <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform", category?.color || 'bg-gray-400')}>
                          <IconRenderer name={category?.icon || 'HelpCircle'} className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{category?.name}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{formatDate(expense.date)} {expense.note && `· ${expense.note}`}</p>
                        </div>
                      </div>
                      <p className="font-bold text-foreground">{formatTND(expense.amount)}</p>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

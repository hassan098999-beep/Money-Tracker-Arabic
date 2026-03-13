import { useMemo } from "react";
import { useExpenses, useCategories, useBudget } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Wallet, Calendar, TrendingDown, Clock, TrendingUp } from "lucide-react";
import { formatTND, formatDate } from "@/lib/format";
import { parseISO, isSameDay, isSameWeek, isSameMonth, subMonths } from "date-fns";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { IconRenderer } from "@/components/ui/IconRenderer";
import { Link } from "wouter";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { useInsights } from "@/hooks/use-insights";
import { motion } from "framer-motion";
import * as LucideIcons from "lucide-react";

export default function Dashboard() {
  const { data: expenses = [], isLoading: loadingExpenses } = useExpenses();
  const { data: categories = [], isLoading: loadingCats } = useCategories();
  const { data: budget } = useBudget();
  const insights = useInsights();

  const now = new Date();

  const stats = useMemo(() => {
    let today = 0;
    let week = 0;
    let month = 0;
    let total = 0;
    let lastMonth = 0;

    expenses.forEach(e => {
      const d = parseISO(e.date);
      total += e.amount;
      if (isSameDay(d, now)) today += e.amount;
      if (isSameWeek(d, now)) week += e.amount;
      if (isSameMonth(d, now)) month += e.amount;
      if (isSameMonth(d, subMonths(now, 1))) lastMonth += e.amount;
    });

    const monthDiff = lastMonth ? ((month - lastMonth) / lastMonth) * 100 : 0;

    return { today, week, month, total, monthDiff };
  }, [expenses]);

  const pieData = useMemo(() => {
    const monthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), now));
    const grouped: Record<string, number> = {};
    
    monthExpenses.forEach(e => {
      grouped[e.categoryId] = (grouped[e.categoryId] || 0) + e.amount;
    });

    return Object.entries(grouped).map(([catId, amount]) => {
      const cat = categories.find(c => c.id === catId);
      return {
        name: cat?.name || 'غير معروف',
        value: amount,
        color: cat?.color.replace('bg-', '') || 'gray-500' // Extract color for recharts
      };
    }).sort((a, b) => b.value - a.value);
  }, [expenses, categories]);

  // Transform tailwind color classes to hex for Recharts
  const getColorHex = (twColor: string) => {
    const map: Record<string, string> = {
      'orange-500': '#f97316', 'amber-700': '#b45309', 'blue-500': '#3b82f6',
      'emerald-500': '#10b981', 'yellow-500': '#eab308', 'purple-500': '#a855f7',
      'red-500': '#ef4444', 'slate-500': '#64748b'
    };
    return map[twColor] || '#94a3b8';
  };

  const lineData = useMemo(() => {
    const monthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), now));
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    
    const data = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      amount: 0
    }));

    monthExpenses.forEach(e => {
      const day = parseISO(e.date).getDate();
      data[day - 1].amount += e.amount;
    });

    return data;
  }, [expenses]);

  const recentExpenses = useMemo(() => {
    return [...expenses].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
  }, [expenses]);

  if (loadingExpenses || loadingCats) return <div className="p-8 text-center text-muted-foreground">جاري التحميل...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">نظرة عامة</h1>
          <p className="text-muted-foreground mt-1">تتبع وتحليل مصاريفك بسهولة</p>
        </div>
      </div>

      {insights.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-bold flex items-center gap-2 text-foreground">
            <span className="text-yellow-500">✨</span> الذكاء المالي
          </h2>
          <div className="flex overflow-x-auto pb-4 gap-4 snap-x hide-scrollbar" style={{ scrollbarWidth: 'none' }}>
            {insights.map((insight, idx) => {
              const Icon = (LucideIcons as any)[insight.icon] || LucideIcons.Info;
              return (
                <motion.div 
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1, duration: 0.5 }}
                  key={idx} 
                  className={`min-w-[280px] sm:min-w-[320px] snap-center shrink-0 p-4 rounded-2xl ${insight.color} bg-opacity-10 dark:bg-opacity-20 border border-${insight.color.split('-')[1]}-200 flex items-start gap-4`}
                >
                  <div className={`p-2 rounded-full ${insight.color} text-white`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className={`font-bold text-${insight.color.split('-')[1]}-700 dark:text-${insight.color.split('-')[1]}-400 text-sm`}>{insight.title}</h3>
                    <p className="text-sm font-medium text-foreground mt-1">{insight.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
          <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 border-none shadow-lg text-white">
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <Wallet className="w-24 h-24 transform rotate-12 translate-x-4 -translate-y-8" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-teal-50">الرصيد المتبقي</CardTitle>
              <Wallet className="w-4 h-4 text-teal-100" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold">
                <AnimatedNumber value={(budget?.monthly || 0) - stats.month} formatFn={formatTND} />
              </div>
              <p className="text-xs text-teal-100 mt-2">من أصل {formatTND(budget?.monthly || 0)}</p>
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
          <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 border-none shadow-lg text-white">
             <div className="absolute top-0 right-0 p-4 opacity-20">
              <Clock className="w-24 h-24 transform rotate-12 translate-x-4 -translate-y-8" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-blue-100">مصاريف اليوم</CardTitle>
              <Clock className="w-4 h-4 text-blue-100" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold">
                <AnimatedNumber value={stats.today} formatFn={formatTND} />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
          <Card className="relative overflow-hidden bg-gradient-to-br from-violet-500 to-purple-600 border-none shadow-lg text-white">
             <div className="absolute top-0 right-0 p-4 opacity-20">
              <Calendar className="w-24 h-24 transform rotate-12 translate-x-4 -translate-y-8" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-purple-100">مصاريف الأسبوع</CardTitle>
              <Calendar className="w-4 h-4 text-purple-100" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold">
                <AnimatedNumber value={stats.week} formatFn={formatTND} />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div whileHover={{ y: -5 }} transition={{ type: "spring", stiffness: 300 }}>
          <Card className="relative overflow-hidden bg-gradient-to-br from-orange-500 to-red-500 border-none shadow-lg text-white">
             <div className="absolute top-0 right-0 p-4 opacity-20">
              <TrendingDown className="w-24 h-24 transform rotate-12 translate-x-4 -translate-y-8" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-orange-100">مصاريف الشهر</CardTitle>
              <TrendingDown className="w-4 h-4 text-orange-100" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold">
                <AnimatedNumber value={stats.month} formatFn={formatTND} />
              </div>
              <div className="flex items-center mt-2 text-xs">
                {stats.monthDiff > 0 ? (
                  <span className="flex items-center text-red-200">
                    <TrendingUp className="w-3 h-3 ml-1" />
                    +{stats.monthDiff.toFixed(1)}% عن الشهر الماضي
                  </span>
                ) : (
                  <span className="flex items-center text-emerald-200">
                    <TrendingDown className="w-3 h-3 ml-1" />
                    {stats.monthDiff.toFixed(1)}% عن الشهر الماضي
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-sm border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>تطور المصروف خلال الشهر</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData} margin={{ top: 5, right: 5, left: 20, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                    formatter={(val: number) => [formatTND(val), 'المبلغ']}
                    labelFormatter={(val) => `يوم ${val}`}
                  />
                  <Line type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={3} dot={false} activeDot={{ r: 8, fill: "hsl(var(--primary))", strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>توزيع المصاريف (هذا الشهر)</CardTitle>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <div className="h-[300px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getColorHex(entry.color)} className="hover:opacity-80 transition-opacity duration-200" />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: number) => formatTND(val)}
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))' }}
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-sm text-muted-foreground font-medium">الإجمالي</span>
                  <span className="text-xl font-bold text-foreground">{formatTND(stats.month)}</span>
                </div>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                لا توجد بيانات لهذا الشهر
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-sm border-border/50 overflow-hidden bg-card/50 backdrop-blur-sm">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
          <CardTitle>آخر العمليات</CardTitle>
          <Button variant="ghost" asChild className="text-primary hover:text-primary hover:bg-primary/10">
            <Link href="/transactions">عرض الكل</Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {recentExpenses.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">لا توجد عمليات مسجلة حتى الآن</div>
          ) : (
            <div className="divide-y divide-border/50">
              {recentExpenses.map((expense, idx) => {
                const category = categories.find(c => c.id === expense.categoryId);
                return (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    key={expense.id} 
                    className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors relative overflow-hidden group"
                  >
                    <div className={`absolute right-0 top-0 bottom-0 w-1 ${category?.color || 'bg-gray-500'}`} />
                    <div className="flex items-center gap-4 pr-3">
                      <div className={`w-12 h-12 rounded-2xl ${category?.color || 'bg-gray-500'} flex items-center justify-center text-white shadow-md transform group-hover:scale-110 transition-transform duration-300`}>
                        <IconRenderer name={category?.icon || 'HelpCircle'} className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-foreground text-base">{category?.name}</p>
                        <p className="text-sm text-muted-foreground mt-0.5">{formatDate(expense.date)} • {expense.note || 'بدون ملاحظة'}</p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-lg text-foreground">{formatTND(expense.amount)}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

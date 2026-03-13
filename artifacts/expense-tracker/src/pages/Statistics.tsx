import { useMemo } from "react";
import { useExpenses, useCategories } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatTND } from "@/lib/format";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { parseISO, getDay, isSameMonth, subMonths } from "date-fns";
import { motion } from "framer-motion";
import { Trophy, TrendingUp, TrendingDown, Activity } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

export default function Statistics() {
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();
  
  const now = new Date();

  const categoryData = useMemo(() => {
    const grouped: Record<string, number> = {};
    expenses.forEach(e => {
      grouped[e.categoryId] = (grouped[e.categoryId] || 0) + e.amount;
    });

    return Object.entries(grouped).map(([catId, amount]) => {
      const cat = categories.find(c => c.id === catId);
      return {
        name: cat?.name || 'أخرى',
        amount,
        color: cat?.color.replace('bg-', '') || 'gray-500'
      };
    }).sort((a, b) => b.amount - a.amount);
  }, [expenses, categories]);

  const weekdayData = useMemo(() => {
    const days = [0,0,0,0,0,0,0]; // Sun-Sat
    expenses.forEach(e => {
      const dayIndex = getDay(parseISO(e.date));
      days[dayIndex] += e.amount;
    });

    const dayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    return days.map((amount, i) => ({
      name: dayNames[i],
      amount
    }));
  }, [expenses]);

  const velocityData = useMemo(() => {
    const currentMonthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), now));
    const lastMonthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), subMonths(now, 1)));
    
    const currentTotal = currentMonthExpenses.reduce((s, e) => s + e.amount, 0);
    const lastTotal = lastMonthExpenses.reduce((s, e) => s + e.amount, 0);

    const isAccelerating = currentTotal > lastTotal;
    const difference = Math.abs(currentTotal - lastTotal);
    const percentage = lastTotal > 0 ? (difference / lastTotal) * 100 : 0;

    return { isAccelerating, percentage, difference, currentTotal, lastTotal };
  }, [expenses, now]);

  const getColorHex = (twColor: string) => {
    const map: Record<string, string> = {
      'orange-500': '#f97316', 'amber-700': '#b45309', 'blue-500': '#3b82f6',
      'emerald-500': '#10b981', 'yellow-500': '#eab308', 'purple-500': '#a855f7',
      'red-500': '#ef4444', 'slate-500': '#64748b'
    };
    return map[twColor] || '#94a3b8';
  };

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const avgPerExpense = expenses.length > 0 ? total / expenses.length : 0;
  
  const mostExpensiveCat = categoryData.length > 0 ? categoryData[0] : null;

  // Heatmap generation (last 30 days)
  const heatmapData = useMemo(() => {
    const days: Record<string, number> = {};
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      return d.toISOString().split('T')[0];
    });

    last30Days.forEach(date => { days[date] = 0; });

    expenses.forEach(e => {
      const dateKey = e.date.split('T')[0];
      if (days[dateKey] !== undefined) {
        days[dateKey] += e.amount;
      }
    });

    const maxAmount = Math.max(...Object.values(days), 1); // avoid /0

    return last30Days.map(date => {
      const amt = days[date];
      const intensity = amt / maxAmount;
      let colorClass = "bg-muted";
      if (intensity > 0) {
        if (intensity < 0.25) colorClass = "bg-emerald-200 dark:bg-emerald-900";
        else if (intensity < 0.5) colorClass = "bg-emerald-400 dark:bg-emerald-700";
        else if (intensity < 0.75) colorClass = "bg-emerald-600 dark:bg-emerald-500";
        else colorClass = "bg-emerald-800 dark:bg-emerald-400";
      }
      return { date, amount: amt, colorClass };
    });
  }, [expenses]);


  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground">الإحصائيات والتحليلات</h1>
        <p className="text-muted-foreground mt-1">تحليل عميق لعاداتك المالية</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {mostExpensiveCat && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}>
            <Card className="border-none bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-lg relative overflow-hidden">
              <div className="absolute -right-4 -top-4 opacity-20">
                <Trophy className="w-32 h-32" />
              </div>
              <CardHeader className="pb-2 relative z-10">
                <CardTitle className="text-sm font-medium text-orange-100 flex items-center gap-2">
                  <Trophy className="w-4 h-4" /> بطل المصاريف
                </CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="text-2xl font-black">{mostExpensiveCat.name}</div>
                <p className="text-sm text-orange-100 font-bold mt-1">
                  <AnimatedNumber value={mostExpensiveCat.amount} formatFn={formatTND} />
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3, delay: 0.1 }}>
          <Card className="border-none shadow-sm relative overflow-hidden bg-card/50 backdrop-blur-sm">
             <CardHeader className="pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" /> سرعة الإنفاق (هذا الشهر)
              </CardTitle>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-full ${velocityData.isAccelerating ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                  {velocityData.isAccelerating ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
                </div>
                <div>
                  <div className={`text-xl font-bold ${velocityData.isAccelerating ? 'text-red-500' : 'text-emerald-500'}`}>
                    {velocityData.isAccelerating ? 'متسارع' : 'متباطئ'}
                  </div>
                  <p className="text-xs font-medium text-muted-foreground mt-0.5">
                    بنسبة {velocityData.percentage.toFixed(1)}% ({formatTND(velocityData.difference)})
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3, delay: 0.2 }}>
          <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-sm h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">متوسط المصروف الواحد</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-foreground">
                <AnimatedNumber value={avgPerExpense} formatFn={formatTND} />
              </div>
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3, delay: 0.3 }}>
          <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-sm h-full">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي العمليات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-foreground">
                <AnimatedNumber value={expenses.length} /> <span className="text-lg font-bold text-muted-foreground">عملية</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle>خريطة النشاط (آخر 30 يوم)</CardTitle>
          <CardDescription>كثافة الصرف يومياً</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-1.5 p-4 bg-muted/30 rounded-xl border border-border/50">
            {heatmapData.map((day, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.01 }}
                className={`w-5 h-5 rounded-sm ${day.colorClass} cursor-help transition-transform hover:scale-125`}
                title={`${day.date}: ${formatTND(day.amount)}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground justify-end">
            <span>أقل</span>
            <div className="flex gap-1">
              <div className="w-3 h-3 rounded-sm bg-muted" />
              <div className="w-3 h-3 rounded-sm bg-emerald-200 dark:bg-emerald-900" />
              <div className="w-3 h-3 rounded-sm bg-emerald-400 dark:bg-emerald-700" />
              <div className="w-3 h-3 rounded-sm bg-emerald-600 dark:bg-emerald-500" />
              <div className="w-3 h-3 rounded-sm bg-emerald-800 dark:bg-emerald-400" />
            </div>
            <span>أكثر</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>المصروف حسب الفئة (التاريخ الكامل)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 20, right: 0, left: 30, bottom: 5 }} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(val) => `${val}`} tickLine={false} axisLine={false} />
                  <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={80} tickLine={false} axisLine={false} fontWeight="bold" />
                  <Tooltip 
                    cursor={{fill: 'hsl(var(--muted))', opacity: 0.4}}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', color: 'hsl(var(--foreground))' }}
                    itemStyle={{ fontWeight: 'bold', color: 'hsl(var(--foreground))' }}
                    formatter={(val: number) => [formatTND(val), 'المبلغ']}
                  />
                  <Bar dataKey="amount" radius={[0, 6, 6, 0]} barSize={24} animationDuration={1500} animationEasing="ease-out">
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getColorHex(entry.color)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>متوسط الصرف حسب أيام الأسبوع</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekdayData} margin={{ top: 20, right: 5, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} fontWeight="bold" />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(val) => `${val}`} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{fill: 'hsl(var(--muted))', opacity: 0.4}}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', color: 'hsl(var(--foreground))' }}
                    itemStyle={{ fontWeight: 'bold', color: 'hsl(var(--foreground))' }}
                    formatter={(val: number) => [formatTND(val), 'المبلغ']}
                  />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={36} animationDuration={1500} animationEasing="ease-out" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

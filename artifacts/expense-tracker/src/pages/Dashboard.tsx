import { useMemo } from "react";
import { useExpenses, useCategories, useBudget } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Wallet, Calendar, TrendingDown, Clock } from "lucide-react";
import { formatTND, formatDate } from "@/lib/format";
import { parseISO, isSameDay, isSameWeek, isSameMonth } from "date-fns";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { IconRenderer } from "@/components/ui/IconRenderer";
import { Link } from "wouter";
import { ExpenseFormDialog } from "@/components/ExpenseFormDialog";

export default function Dashboard() {
  const { data: expenses = [], isLoading: loadingExpenses } = useExpenses();
  const { data: categories = [], isLoading: loadingCats } = useCategories();
  const { data: budget } = useBudget();

  const now = new Date();

  const stats = useMemo(() => {
    let today = 0;
    let week = 0;
    let month = 0;
    let total = 0;

    expenses.forEach(e => {
      const d = parseISO(e.date);
      total += e.amount;
      if (isSameDay(d, now)) today += e.amount;
      if (isSameWeek(d, now)) week += e.amount;
      if (isSameMonth(d, now)) month += e.amount;
    });

    return { today, week, month, total };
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
        <ExpenseFormDialog>
          <Button size="lg" className="shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-white rounded-xl gap-2 font-bold">
            <Plus className="w-5 h-5" />
            إضافة مصروف
          </Button>
        </ExpenseFormDialog>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-primary">الرصيد المتبقي (الميزانية)</CardTitle>
            <Wallet className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{formatTND((budget?.monthly || 0) - stats.month)}</div>
            <p className="text-xs text-muted-foreground mt-1">من أصل {formatTND(budget?.monthly || 0)}</p>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">مصاريف اليوم</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatTND(stats.today)}</div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">مصاريف الأسبوع</CardTitle>
            <Calendar className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatTND(stats.week)}</div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">مصاريف الشهر</CardTitle>
            <TrendingDown className="w-4 h-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatTND(stats.month)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-sm border-border/50">
          <CardHeader>
            <CardTitle>تطور المصروف خلال الشهر</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineData} margin={{ top: 5, right: 5, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                    formatter={(val: number) => [formatTND(val), 'المبلغ']}
                    labelFormatter={(val) => `يوم ${val}`}
                  />
                  <Line type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: "hsl(var(--primary))" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/50">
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
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={getColorHex(entry.color)} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: number) => formatTND(val)}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-sm text-muted-foreground">الإجمالي</span>
                  <span className="text-lg font-bold text-foreground">{formatTND(stats.month)}</span>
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

      <Card className="shadow-sm border-border/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>آخر العمليات</CardTitle>
          <Button variant="ghost" asChild className="text-primary">
            <Link href="/transactions">عرض الكل</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentExpenses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">لا توجد عمليات مسجلة حتى الآن</div>
          ) : (
            <div className="space-y-4">
              {recentExpenses.map(expense => {
                const category = categories.find(c => c.id === expense.categoryId);
                return (
                  <div key={expense.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl ${category?.color || 'bg-gray-500'} flex items-center justify-center text-white shadow-sm`}>
                        <IconRenderer name={category?.icon || 'HelpCircle'} className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-base">{category?.name}</p>
                        <p className="text-sm text-muted-foreground">{formatDate(expense.date)} • {expense.note || 'بدون ملاحظة'}</p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="font-bold text-lg text-foreground">{formatTND(expense.amount)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

import { useMemo } from "react";
import { useExpenses, useCategories } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatTND } from "@/lib/format";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { format, parseISO, getDay } from "date-fns";
import { ar } from "date-fns/locale";

export default function Statistics() {
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();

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

  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground">الإحصائيات والتحليلات</h1>
        <p className="text-muted-foreground mt-1">تحليل عميق لعاداتك المالية</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/50 bg-gradient-to-br from-primary/5 to-transparent">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">متوسط المصروف الواحد</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{formatTND(avgPerExpense)}</div>
          </CardContent>
        </Card>
        
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">أكثر فئة استهلاكاً</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{mostExpensiveCat?.name || '-'}</div>
            <p className="text-sm text-muted-foreground mt-1">{mostExpensiveCat ? formatTND(mostExpensiveCat.amount) : ''}</p>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي المصاريف المسجلة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{expenses.length} عملية</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>المصروف حسب الفئة (التاريخ الكامل)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 20, right: 0, left: 20, bottom: 5 }} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="hsl(var(--border))" />
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(val) => `${val}`} />
                  <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={80} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    formatter={(val: number) => [formatTND(val), 'المبلغ']}
                  />
                  <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={20}>
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getColorHex(entry.color)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle>متوسط الصرف حسب أيام الأسبوع</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekdayData} margin={{ top: 20, right: 5, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(val) => `${val}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    formatter={(val: number) => [formatTND(val), 'المبلغ']}
                  />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

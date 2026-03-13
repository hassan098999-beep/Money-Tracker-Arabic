import { useState, useEffect } from "react";
import { useBudget, useUpdateBudget, useExpenses, useCategories } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatTND } from "@/lib/format";
import { parseISO, isSameMonth } from "date-fns";
import { AlertCircle, CheckCircle2, TrendingUp, Settings } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { motion } from "framer-motion";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

export default function Budget() {
  const { data: budget } = useBudget();
  const updateBudget = useUpdateBudget();
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();

  const [editMode, setEditMode] = useState(false);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    if (budget) {
      setAmount(budget.monthly.toString());
    }
  }, [budget]);

  const handleSave = () => {
    if (amount && !isNaN(Number(amount))) {
      updateBudget.mutate({ monthly: Number(amount) }, {
        onSuccess: () => setEditMode(false)
      });
    }
  };

  const now = new Date();
  const monthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), now));
  const spent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const limit = budget?.monthly || 1000;
  
  const percentage = Math.min((spent / limit) * 100, 100);
  const rawPercentage = (spent / limit) * 100;
  const remaining = Math.max(limit - spent, 0);

  // Motivational message and colors
  let progressColor = "text-emerald-500";
  let ringColor = "stroke-emerald-500";
  let alert = null;
  let motivationalMessage = "";

  if (rawPercentage < 30) {
    motivationalMessage = "🌟 ممتاز! أنت توفر بشكل رائع";
  } else if (rawPercentage < 60) {
    motivationalMessage = "👍 جيد! أنت على المسار الصحيح";
    progressColor = "text-blue-500";
    ringColor = "stroke-blue-500";
  } else if (rawPercentage < 80) {
    motivationalMessage = "⚠️ تنبيه: تجاوزت نصف ميزانيتك";
    progressColor = "text-yellow-500";
    ringColor = "stroke-yellow-500";
  } else if (rawPercentage <= 100) {
    motivationalMessage = "🔴 تحذير: اقتربت من الحد الأقصى";
    progressColor = "text-orange-500";
    ringColor = "stroke-orange-500";
  } else {
    motivationalMessage = "❌ تجاوزت الميزانية!";
    progressColor = "text-destructive";
    ringColor = "stroke-destructive";
  }

  // Categories Breakdown
  const categorySpending = monthExpenses.reduce((acc, exp) => {
    acc[exp.categoryId] = (acc[exp.categoryId] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  const sortedCategories = Object.entries(categorySpending)
    .map(([catId, amt]) => {
      const cat = categories.find(c => c.id === catId);
      return {
        id: catId,
        name: cat?.name || 'غير معروف',
        color: cat?.color || 'bg-gray-500',
        amount: amt,
        percentage: (amt / limit) * 100
      };
    })
    .sort((a, b) => b.amount - a.amount);

  // Circle Math
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="space-y-6 animate-in fade-in max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-foreground">الميزانية الشهرية</h1>
        <p className="text-muted-foreground mt-1">تحديد ومتابعة هدف الإنفاق الشهري</p>
      </div>

      <div className="bg-card shadow-sm border border-border/50 rounded-2xl p-6 relative overflow-hidden mb-6 flex flex-col md:flex-row items-center gap-8 justify-around">
        <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
          <Settings className="w-64 h-64 rotate-12" />
        </div>
        
        <div className="relative w-[240px] h-[240px] flex-shrink-0 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
            {/* Background ring */}
            <circle
              className="text-muted stroke-current"
              strokeWidth="12"
              cx="100"
              cy="100"
              r="90"
              fill="transparent"
            />
            {/* Progress ring */}
            <motion.circle
              className={`${ringColor} transition-colors duration-500 ease-in-out`}
              strokeWidth="12"
              strokeLinecap="round"
              cx="100"
              cy="100"
              r="90"
              fill="transparent"
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashoffset }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              style={{
                strokeDasharray: circumference,
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className={`text-4xl font-black ${progressColor}`}>
              <AnimatedNumber value={percentage} formatFn={(v) => `${v.toFixed(0)}%`} />
            </span>
            <span className="text-sm text-muted-foreground font-medium mt-1">مستهلك</span>
          </div>
        </div>

        <div className="flex-1 w-full flex flex-col justify-center space-y-6 z-10">
          <div className="text-center md:text-right">
            <h2 className="text-2xl font-bold text-foreground">{motivationalMessage}</h2>
            <div className="flex justify-between items-center mt-6 p-4 rounded-xl bg-muted/40 border border-border/50">
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-1">المبلغ المتبقي</p>
                <p className="text-2xl font-black text-foreground">
                  <AnimatedNumber value={remaining} formatFn={formatTND} />
                </p>
              </div>
              <div className="text-left">
                <p className="text-sm text-muted-foreground font-medium mb-1">الميزانية</p>
                <p className="text-lg font-bold text-muted-foreground">{formatTND(limit)}</p>
              </div>
            </div>
          </div>

          {!editMode ? (
             <Button variant="outline" onClick={() => setEditMode(true)} className="w-full md:w-auto self-end rounded-xl border-dashed">
               تعديل مبلغ الميزانية
             </Button>
          ) : (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-end gap-3 bg-muted/30 p-4 rounded-xl border border-border/50">
              <div className="flex-1 space-y-2">
                <label className="text-sm font-medium text-foreground">المبلغ المستهدف (د.ت)</label>
                <Input 
                  type="number" 
                  value={amount} 
                  onChange={e => setAmount(e.target.value)}
                  className="text-lg py-5 bg-background"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setEditMode(false)} className="py-5">إلغاء</Button>
                <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 py-5 shadow-lg shadow-primary/20">حفظ</Button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {sortedCategories.length > 0 && (
        <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>تفصيل استهلاك الميزانية حسب الفئة</CardTitle>
            <CardDescription>نسبة الصرف من الميزانية الكلية لكل فئة</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {sortedCategories.map((cat, idx) => (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                key={cat.id} 
                className="space-y-2"
              >
                <div className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${cat.color}`} />
                    <span className="font-semibold text-foreground">{cat.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">{formatTND(cat.amount)}</span>
                    <span className="text-muted-foreground w-12 text-left">{cat.percentage.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(cat.percentage, 100)}%` }}
                    transition={{ duration: 1, delay: idx * 0.1 }}
                    className={`h-full ${cat.color.replace('bg-', 'bg-')} rounded-full`}
                  />
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

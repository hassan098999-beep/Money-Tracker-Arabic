import { useState, useEffect } from "react";
import { useBudget, useUpdateBudget, useExpenses } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { formatTND } from "@/lib/format";
import { parseISO, isSameMonth } from "date-fns";
import { AlertCircle, CheckCircle2, TrendingUp } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Budget() {
  const { data: budget } = useBudget();
  const updateBudget = useUpdateBudget();
  const { data: expenses = [] } = useExpenses();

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
  const remaining = Math.max(limit - spent, 0);

  let progressColor = "bg-primary";
  let alert = null;

  if (percentage >= 90) {
    progressColor = "bg-destructive";
    alert = (
      <Alert variant="destructive" className="border-destructive/50 bg-destructive/10">
        <AlertCircle className="h-5 w-5" />
        <AlertTitle>تحذير حرج!</AlertTitle>
        <AlertDescription>
          لقد تجاوزت 90% من ميزانيتك الشهرية. يرجى إيقاف المصاريف غير الضرورية.
        </AlertDescription>
      </Alert>
    );
  } else if (percentage >= 75) {
    progressColor = "bg-orange-500";
    alert = (
      <Alert className="border-orange-500/50 bg-orange-500/10 text-orange-600 dark:text-orange-400">
        <TrendingUp className="h-5 w-5" color="currentColor" />
        <AlertTitle>تنبيه</AlertTitle>
        <AlertDescription>
          أنت تقترب من الحد الأقصى للميزانية (أكثر من 75%).
        </AlertDescription>
      </Alert>
    );
  } else {
    alert = (
      <Alert className="border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="h-5 w-5" color="currentColor" />
        <AlertTitle>أداء ممتاز</AlertTitle>
        <AlertDescription>
          أنت تلتزم بميزانيتك بشكل جيد جداً هذا الشهر.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-foreground">الميزانية الشهرية</h1>
        <p className="text-muted-foreground mt-1">تحديد ومتابعة هدف الإنفاق الشهري</p>
      </div>

      {alert}

      <Card className="border-border/50 shadow-lg">
        <CardHeader>
          <CardTitle>ميزانية هذا الشهر</CardTitle>
          <CardDescription>الحد الأقصى للمصاريف المسموح بها شهرياً</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {editMode ? (
            <div className="flex items-end gap-4 bg-muted/30 p-6 rounded-xl border border-border">
              <div className="flex-1 space-y-2">
                <label className="text-sm font-medium text-foreground">المبلغ الشهري المستهدف (د.ت)</label>
                <Input 
                  type="number" 
                  value={amount} 
                  onChange={e => setAmount(e.target.value)}
                  className="text-xl py-6"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setEditMode(false)} className="py-6">إلغاء</Button>
                <Button onClick={handleSave} className="bg-primary hover:bg-primary/90 py-6">حفظ</Button>
              </div>
            </div>
          ) : (
            <div className="flex justify-between items-center bg-muted/30 p-6 rounded-xl border border-border">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">الحد الشهري</p>
                <p className="text-4xl font-bold text-foreground">{formatTND(limit)}</p>
              </div>
              <Button variant="outline" onClick={() => setEditMode(true)}>تعديل الميزانية</Button>
            </div>
          )}

          <div className="space-y-4 pt-4 border-t border-border">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">تم صرف: <strong className="text-foreground">{formatTND(spent)}</strong></span>
              <span className="text-muted-foreground">متبقي: <strong className="text-foreground">{formatTND(remaining)}</strong></span>
            </div>
            
            <div className="relative h-4 rounded-full bg-muted overflow-hidden">
              <div 
                className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ${progressColor}`} 
                style={{ width: `${percentage}%` }}
              />
            </div>
            
            <p className="text-center text-sm font-medium text-muted-foreground">
              تم استهلاك {percentage.toFixed(1)}% من الميزانية
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

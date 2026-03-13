import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCategories, useCreateExpense, useUpdateExpense } from "@/hooks/use-finance";
import { Expense } from "@/lib/types";
import { format } from "date-fns";
import { IconRenderer } from "./ui/IconRenderer";
import { useToast } from "@/hooks/use-toast";

interface ExpenseFormDialogProps {
  children?: React.ReactNode;
  expense?: Expense | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ExpenseFormDialog({ children, expense, open: controlledOpen, onOpenChange }: ExpenseFormDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? onOpenChange! : setInternalOpen;

  const { data: categories = [] } = useCategories();
  const createMutation = useCreateExpense();
  const updateMutation = useUpdateExpense();
  const { toast } = useToast();

  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "transfer">("cash");

  useEffect(() => {
    if (open && expense) {
      setAmount(expense.amount.toString());
      setCategoryId(expense.categoryId);
      setDate(expense.date);
      setNote(expense.note);
      setPaymentMethod(expense.paymentMethod);
    } else if (open && !expense) {
      setAmount("");
      setCategoryId(categories[0]?.id || "");
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setNote("");
      setPaymentMethod("cash");
    }
  }, [open, expense, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast({ title: "يرجى إدخال مبلغ صحيح", variant: "destructive" });
      return;
    }
    if (!categoryId) {
      toast({ title: "يرجى اختيار فئة", variant: "destructive" });
      return;
    }

    const expenseData = {
      amount: Number(amount),
      categoryId,
      date,
      note,
      paymentMethod
    };

    if (expense) {
      updateMutation.mutate({ id: expense.id, ...expenseData }, {
        onSuccess: () => {
          toast({ title: "تم التعديل بنجاح" });
          setOpen(false);
        }
      });
    } else {
      createMutation.mutate(expenseData, {
        onSuccess: () => {
          toast({ title: "تم إضافة المصروف بنجاح" });
          setOpen(false);
        }
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="sm:max-w-[500px] rtl text-right border-border bg-card">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">
            {expense ? "تعديل المصروف" : "إضافة مصروف جديد"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <Label className="text-base text-foreground">المبلغ (د.ت)</Label>
            <Input 
              type="number" 
              step="0.001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="مثال: 50.000"
              className="text-lg py-6"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-foreground">الفئة</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger className="py-6">
                  <SelectValue placeholder="اختر الفئة" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(c => (
                    <SelectItem key={c.id} value={c.id}>
                      <div className="flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full ${c.color} flex items-center justify-center text-white`}>
                          <IconRenderer name={c.icon} className="w-3 h-3" />
                        </div>
                        {c.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-foreground">طريقة الدفع</Label>
              <Select value={paymentMethod} onValueChange={(val: any) => setPaymentMethod(val)}>
                <SelectTrigger className="py-6">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">نقد</SelectItem>
                  <SelectItem value="card">بطاقة</SelectItem>
                  <SelectItem value="transfer">تحويل</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">التاريخ</Label>
            <Input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="py-6"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-foreground">ملاحظة (اختياري)</Label>
            <Textarea 
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="تفاصيل إضافية..."
              className="resize-none"
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="w-full sm:w-auto">
              إلغاء
            </Button>
            <Button type="submit" disabled={isPending} className="w-full sm:w-auto font-bold bg-primary hover:bg-primary/90 text-primary-foreground">
              {isPending ? "جاري الحفظ..." : "حفظ المصروف"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

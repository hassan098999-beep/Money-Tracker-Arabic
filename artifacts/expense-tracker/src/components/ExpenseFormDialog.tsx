import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCategories, useCreateExpense, useUpdateExpense } from "@/hooks/use-finance";
import { Expense } from "@/lib/types";
import { format } from "date-fns";
import { IconRenderer } from "./ui/IconRenderer";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Check, CreditCard, Banknote, Landmark } from "lucide-react";
import confetti from "canvas-confetti";

interface ExpenseFormDialogProps {
  children?: React.ReactNode;
  expense?: Expense | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const QUICK_AMOUNTS = [5, 10, 20, 50];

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
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (open && expense) {
      setAmount(expense.amount.toString());
      setCategoryId(expense.categoryId);
      setDate(expense.date);
      setNote(expense.note);
      setPaymentMethod(expense.paymentMethod);
      setIsSuccess(false);
    } else if (open && !expense) {
      setAmount("");
      setCategoryId(categories[0]?.id || "");
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setNote("");
      setPaymentMethod("cash");
      setIsSuccess(false);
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

    const triggerSuccess = () => {
      setIsSuccess(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#3b82f6', '#f59e0b']
      });
      setTimeout(() => {
        setOpen(false);
        setIsSuccess(false);
      }, 1500);
    };

    if (expense) {
      updateMutation.mutate({ id: expense.id, ...expenseData }, {
        onSuccess: () => {
          toast({ title: "تم التعديل بنجاح" });
          triggerSuccess();
        }
      });
    } else {
      createMutation.mutate(expenseData, {
        onSuccess: () => {
          toast({ title: "تم إضافة المصروف بنجاح" });
          triggerSuccess();
        }
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <AnimatePresence>
        {open && (
          <DialogContent forceMount className="sm:max-w-[550px] rtl text-right border-border bg-card shadow-2xl p-0 overflow-hidden">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="p-6"
            >
              {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <motion.div 
                    initial={{ scale: 0 }} 
                    animate={{ scale: 1 }} 
                    transition={{ type: "spring", stiffness: 200, damping: 10 }}
                    className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center"
                  >
                    <Check className="w-12 h-12" />
                  </motion.div>
                  <h2 className="text-2xl font-bold text-foreground">تم الحفظ بنجاح!</h2>
                </div>
              ) : (
                <>
                  <DialogHeader className="mb-6">
                    <DialogTitle className="text-2xl font-bold text-foreground">
                      {expense ? "تعديل المصروف" : "إضافة مصروف جديد"}
                    </DialogTitle>
                  </DialogHeader>
                  
                  <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Amount Input */}
                    <div className="space-y-4 text-center">
                      <div className="relative inline-block max-w-[250px] mx-auto">
                        <Input 
                          type="number" 
                          step="0.001"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="0.000"
                          className="text-5xl py-8 font-bold text-center border-none bg-transparent shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-0 h-auto"
                          autoFocus
                        />
                        <span className="absolute left-[-40px] top-1/2 -translate-y-1/2 text-2xl text-muted-foreground font-bold">د.ت</span>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/0 via-primary to-primary/0 opacity-30" />
                      </div>

                      <div className="flex justify-center gap-2">
                        {QUICK_AMOUNTS.map(amt => (
                          <Button 
                            key={amt} 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            className="rounded-full px-4 hover:bg-primary hover:text-primary-foreground transition-colors"
                            onClick={() => setAmount(amt.toString())}
                          >
                            +{amt}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Category Selection (Grid) */}
                    <div className="space-y-3">
                      <Label className="text-foreground font-semibold">الفئة</Label>
                      <div className="grid grid-cols-4 gap-3">
                        {categories.map(c => {
                          const isSelected = categoryId === c.id;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setCategoryId(c.id)}
                              className={`flex flex-col items-center gap-2 p-2 rounded-xl transition-all duration-200 ${
                                isSelected ? 'bg-muted scale-105 shadow-sm' : 'hover:bg-muted/50 hover:scale-105'
                              }`}
                            >
                              <div className={`w-12 h-12 rounded-full ${c.color} flex items-center justify-center text-white relative ${isSelected ? 'ring-4 ring-primary/30 ring-offset-2 ring-offset-card' : ''}`}>
                                <IconRenderer name={c.icon} className="w-5 h-5" />
                                {isSelected && (
                                  <motion.div 
                                    layoutId="category-check"
                                    className="absolute -top-1 -right-1 bg-card rounded-full"
                                  >
                                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center text-white border-2 border-card">
                                      <Check className="w-3 h-3" />
                                    </div>
                                  </motion.div>
                                )}
                              </div>
                              <span className={`text-xs font-medium ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>{c.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Payment Method & Date */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <Label className="text-foreground font-semibold">طريقة الدفع</Label>
                        <div className="flex bg-muted p-1 rounded-xl">
                          {(['cash', 'card', 'transfer'] as const).map(method => {
                            const isSelected = paymentMethod === method;
                            return (
                              <button
                                key={method}
                                type="button"
                                onClick={() => setPaymentMethod(method)}
                                className={`flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-lg text-xs font-medium transition-all duration-200 relative z-10 ${
                                  isSelected ? 'text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'
                                }`}
                              >
                                {isSelected && (
                                  <motion.div 
                                    layoutId="payment-bg" 
                                    className="absolute inset-0 bg-card rounded-lg shadow-sm -z-10"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                  />
                                )}
                                {method === 'cash' && <Banknote className="w-4 h-4 mb-1" />}
                                {method === 'card' && <CreditCard className="w-4 h-4 mb-1" />}
                                {method === 'transfer' && <Landmark className="w-4 h-4 mb-1" />}
                                {method === 'cash' ? 'نقد' : method === 'card' ? 'بطاقة' : 'تحويل'}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-foreground font-semibold">التاريخ</Label>
                        <Input 
                          type="date" 
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="py-5 bg-muted border-none rounded-xl"
                        />
                      </div>
                    </div>

                    {/* Note */}
                    <div className="space-y-3">
                      <Label className="text-foreground font-semibold">ملاحظة (اختياري)</Label>
                      <Textarea 
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="تفاصيل إضافية..."
                        className="resize-none bg-muted border-none rounded-xl focus-visible:ring-1 focus-visible:ring-primary"
                        rows={2}
                      />
                    </div>

                    <DialogFooter className="pt-2 sm:justify-between gap-3">
                      <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="w-full sm:w-auto rounded-xl">
                        إلغاء
                      </Button>
                      <Button type="submit" disabled={isPending} className="w-full sm:w-auto font-bold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-8 py-6 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all">
                        {isPending ? "جاري الحفظ..." : "حفظ المصروف"}
                      </Button>
                    </DialogFooter>
                  </form>
                </>
              )}
            </motion.div>
          </DialogContent>
        )}
      </AnimatePresence>
    </Dialog>
  );
}

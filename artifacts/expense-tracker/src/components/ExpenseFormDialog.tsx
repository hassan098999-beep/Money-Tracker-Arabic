import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useCategories, useCreateExpense, useUpdateExpense } from "@/hooks/use-finance";
import { Expense } from "@/lib/types";
import { format } from "date-fns";
import { IconRenderer } from "./ui/IconRenderer";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check, CreditCard, Banknote, Landmark, Delete,
  ChevronLeft, CalendarDays, StickyNote, ArrowLeft
} from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";

interface ExpenseFormDialogProps {
  children?: React.ReactNode;
  expense?: Expense | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

type Step = "amount" | "category" | "details";

const PAYMENT_METHODS = [
  { id: "cash" as const,     label: "نقد",    icon: Banknote,    color: "from-emerald-500 to-green-600",   glow: "rgba(16,185,129,.35)" },
  { id: "card" as const,     label: "بطاقة",  icon: CreditCard,  color: "from-blue-500 to-indigo-600",     glow: "rgba(59,130,246,.35)" },
  { id: "transfer" as const, label: "تحويل",  icon: Landmark,    color: "from-violet-500 to-purple-600",   glow: "rgba(139,92,246,.35)" },
];

const NUMPAD = [
  ["7","8","9"],
  ["4","5","6"],
  ["1","2","3"],
  [".","0","⌫"],
];

const QUICK_AMOUNTS = [5, 10, 20, 50, 100, 200];

const STEP_CONFIG: Record<Step, { label: string; index: number }> = {
  amount:   { label: "المبلغ",  index: 0 },
  category: { label: "الفئة",   index: 1 },
  details:  { label: "التفاصيل", index: 2 },
};

export function ExpenseFormDialog({
  children, expense, open: controlledOpen, onOpenChange,
}: ExpenseFormDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled  = controlledOpen !== undefined;
  const open    = isControlled ? controlledOpen! : internalOpen;
  const setOpen = isControlled ? onOpenChange!   : setInternalOpen;

  const { data: categories = [] } = useCategories();
  const createMutation = useCreateExpense();
  const updateMutation = useUpdateExpense();
  const { toast } = useToast();

  const [step, setStep]       = useState<Step>("amount");
  const [amount, setAmount]   = useState("0");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate]       = useState(format(new Date(), "yyyy-MM-dd"));
  const [note, setNote]       = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "transfer">("cash");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (expense) {
      setAmount(expense.amount.toString());
      setCategoryId(expense.categoryId);
      setDate(expense.date);
      setNote(expense.note);
      setPaymentMethod(expense.paymentMethod);
      setStep("amount");
    } else {
      setAmount("0");
      setCategoryId(categories[0]?.id || "");
      setDate(format(new Date(), "yyyy-MM-dd"));
      setNote("");
      setPaymentMethod("cash");
      setStep("amount");
    }
    setIsSuccess(false);
  }, [open]);

  // Numpad handler
  const handleNumpad = useCallback((key: string) => {
    if (key === "⌫") {
      setAmount(v => (v.length <= 1 ? "0" : v.slice(0, -1)));
      return;
    }
    if (key === ".") {
      setAmount(v => (v.includes(".") ? v : v + "."));
      return;
    }
    setAmount(v => {
      if (v === "0") return key;
      if (v.includes(".") && v.split(".")[1].length >= 3) return v;
      if (v.replace(".", "").length >= 8) return v;
      return v + key;
    });
  }, []);

  const canProceedAmount = parseFloat(amount) > 0;

  const handleSave = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { toast({ title: "أدخل مبلغاً صحيحاً", variant: "destructive" }); return; }
    if (!categoryId) { toast({ title: "اختر الفئة", variant: "destructive" }); return; }

    const payload = { amount: amt, categoryId, date, note, paymentMethod };
    const onSuccess = () => {
      setIsSuccess(true);
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.55 }, colors: ["#10b981","#3b82f6","#f59e0b","#ec4899"] });
      setTimeout(() => { setOpen(false); setIsSuccess(false); }, 1400);
    };

    if (expense) {
      updateMutation.mutate({ id: expense.id, ...payload }, { onSuccess });
    } else {
      createMutation.mutate(payload, { onSuccess });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;
  const selectedCategory = categories.find(c => c.id === categoryId);
  const selectedPayment  = PAYMENT_METHODS.find(p => p.id === paymentMethod)!;
  const stepIndex = STEP_CONFIG[step].index;

  // Gradient based on amount size
  const amountVal = parseFloat(amount) || 0;
  const headerGradient =
    amountVal === 0    ? "from-slate-800 to-slate-900" :
    amountVal > 200    ? "from-red-700 to-rose-900" :
    amountVal > 50     ? "from-orange-600 to-amber-800" :
                         "from-emerald-700 to-teal-900";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}

      <AnimatePresence>
        {open && (
          <DialogContent
            forceMount
            dir="rtl"
            className="p-0 border-0 bg-transparent shadow-none max-w-sm w-full overflow-visible"
            style={{ boxShadow: "none" }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 30 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl overflow-hidden shadow-2xl"
              style={{ boxShadow: "0 30px 80px -10px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)" }}
            >
              {/* ── SUCCESS STATE ── */}
              <AnimatePresence>
                {isSuccess && (
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-3xl"
                    style={{ background: "linear-gradient(135deg, #065f46, #0d9488)" }}
                  >
                    <motion.div
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 18 }}
                      className="w-24 h-24 rounded-full bg-white/15 flex items-center justify-center mb-5 backdrop-blur-sm"
                    >
                      <Check className="w-12 h-12 text-white" strokeWidth={3} />
                    </motion.div>
                    <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                      className="text-2xl font-black text-white">تم الحفظ! 🎉</motion.p>
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
                      className="text-white/60 text-sm mt-1">{amountVal.toFixed(3)} د.ت</motion.p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ── HEADER ── */}
              <div className={cn("relative px-6 pt-7 pb-8 bg-gradient-to-br text-white transition-all duration-500", headerGradient)}>
                {/* Top row */}
                <div className="flex items-center justify-between mb-6">
                  <span className="text-white/50 text-sm font-semibold">
                    {expense ? "✏️ تعديل المصروف" : "➕ مصروف جديد"}
                  </span>
                  {/* Step dots */}
                  <div className="flex gap-1.5">
                    {["amount","category","details"].map((s, i) => (
                      <motion.div key={s}
                        animate={{ width: stepIndex === i ? 20 : 6, opacity: stepIndex >= i ? 1 : 0.3 }}
                        className={cn("h-1.5 rounded-full transition-all", stepIndex >= i ? "bg-white" : "bg-white/30")}
                      />
                    ))}
                  </div>
                </div>

                {/* Big amount display */}
                <div className="text-center mb-2">
                  <motion.div key={amount} animate={{ scale: [0.97, 1] }} transition={{ duration: 0.08 }}>
                    <div className="flex items-end justify-center gap-2">
                      <span className={cn(
                        "font-black transition-all duration-200 leading-none",
                        amount.length > 6 ? "text-4xl" : amount.length > 4 ? "text-5xl" : "text-6xl"
                      )}>
                        {amount === "0" ? <span className="opacity-30">0</span> : amount}
                      </span>
                      <span className="text-white/50 text-xl font-bold mb-1">د.ت</span>
                    </div>
                  </motion.div>
                </div>

                {/* Selected category pill (shown after step 1) */}
                <AnimatePresence>
                  {selectedCategory && step !== "amount" && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                      className="flex items-center justify-center gap-2 mt-3">
                      <div className={cn("w-6 h-6 rounded-lg flex items-center justify-center text-white", selectedCategory.color)}>
                        <IconRenderer name={selectedCategory.icon} className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-white/70 text-sm font-semibold">{selectedCategory.name}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Glow orb */}
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-48 h-12 rounded-full blur-2xl opacity-30 bg-white pointer-events-none" />
              </div>

              {/* ── BODY ── */}
              <div className="bg-card">
                <AnimatePresence mode="wait">

                  {/* STEP 1: NUMPAD */}
                  {step === "amount" && (
                    <motion.div key="amount"
                      initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.2 }}>

                      {/* Quick amounts */}
                      <div className="flex gap-2 px-4 pt-4 pb-3 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
                        {QUICK_AMOUNTS.map(q => (
                          <motion.button key={q} whileTap={{ scale: 0.9 }}
                            onClick={() => setAmount(q.toString())}
                            className={cn(
                              "flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-bold border transition-all duration-150",
                              parseFloat(amount) === q
                                ? "bg-primary text-white border-primary"
                                : "border-border/60 text-muted-foreground hover:border-primary/40 bg-muted/40"
                            )}>
                            {q}
                          </motion.button>
                        ))}
                      </div>

                      {/* Numpad grid */}
                      <div className="grid grid-cols-3 gap-2 px-4 pb-4">
                        {NUMPAD.flat().map(key => (
                          <motion.button
                            key={key}
                            whileTap={{ scale: 0.88 }}
                            onClick={() => handleNumpad(key)}
                            className={cn(
                              "h-14 rounded-2xl flex items-center justify-center font-bold text-xl transition-all duration-100 select-none",
                              key === "⌫"
                                ? "bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30"
                                : "bg-muted/60 hover:bg-muted text-foreground active:bg-primary/20"
                            )}
                          >
                            {key === "⌫"
                              ? <Delete className="w-5 h-5" />
                              : key}
                          </motion.button>
                        ))}
                      </div>

                      {/* Next button */}
                      <div className="px-4 pb-5">
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={() => canProceedAmount && setStep("category")}
                          disabled={!canProceedAmount}
                          className={cn(
                            "w-full h-13 py-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 transition-all duration-200",
                            canProceedAmount
                              ? "text-white shadow-lg"
                              : "bg-muted text-muted-foreground cursor-not-allowed"
                          )}
                          style={canProceedAmount ? {
                            background: "linear-gradient(135deg, #10b981, #0d9488)",
                            boxShadow: "0 8px 24px rgba(16,185,129,0.4)"
                          } : {}}
                        >
                          <span>اختيار الفئة</span>
                          <ChevronLeft className="w-5 h-5" />
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 2: CATEGORY */}
                  {step === "category" && (
                    <motion.div key="category"
                      initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.2 }}>

                      <div className="px-4 pt-4 pb-2">
                        <p className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider mb-3">اختر الفئة</p>
                        <div className="grid grid-cols-4 gap-2.5">
                          {categories.map(c => {
                            const sel = categoryId === c.id;
                            return (
                              <motion.button key={c.id} type="button"
                                whileTap={{ scale: 0.9 }}
                                onClick={() => setCategoryId(c.id)}
                                className={cn(
                                  "flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all duration-150",
                                  sel
                                    ? "border-primary/60 bg-primary/5 dark:bg-primary/10"
                                    : "border-transparent bg-muted/40 hover:bg-muted/70"
                                )}
                              >
                                <div className={cn(
                                  "w-11 h-11 rounded-xl flex items-center justify-center text-white shadow-sm transition-all",
                                  c.color,
                                  sel && "shadow-md scale-105"
                                )}>
                                  <IconRenderer name={c.icon} className="w-5 h-5" />
                                  {sel && (
                                    <motion.div layoutId="cat-check"
                                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-md border-2 border-card">
                                      <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                                    </motion.div>
                                  )}
                                </div>
                                <span className={cn("text-[10px] font-bold text-center leading-tight",
                                  sel ? "text-primary" : "text-muted-foreground"
                                )}>{c.name}</span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex gap-2 px-4 pb-5 pt-3">
                        <button onClick={() => setStep("amount")}
                          className="h-12 px-5 rounded-2xl bg-muted/60 text-muted-foreground font-bold hover:bg-muted transition-colors flex items-center gap-1.5 text-sm">
                          <ArrowLeft className="w-4 h-4" /> رجوع
                        </button>
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={() => categoryId && setStep("details")}
                          disabled={!categoryId}
                          className={cn(
                            "flex-1 h-12 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all",
                            categoryId
                              ? "text-white"
                              : "bg-muted text-muted-foreground cursor-not-allowed"
                          )}
                          style={categoryId ? {
                            background: "linear-gradient(135deg, #10b981, #0d9488)",
                            boxShadow: "0 6px 20px rgba(16,185,129,0.35)"
                          } : {}}
                        >
                          التفاصيل <ChevronLeft className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 3: DETAILS */}
                  {step === "details" && (
                    <motion.div key="details"
                      initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.2 }}>

                      <div className="px-4 pt-4 space-y-4">
                        {/* Payment method */}
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider mb-2">طريقة الدفع</p>
                          <div className="grid grid-cols-3 gap-2">
                            {PAYMENT_METHODS.map(p => {
                              const sel = paymentMethod === p.id;
                              return (
                                <motion.button key={p.id} type="button" whileTap={{ scale: 0.92 }}
                                  onClick={() => setPaymentMethod(p.id)}
                                  className={cn(
                                    "flex flex-col items-center gap-1.5 py-3 rounded-2xl border-2 transition-all duration-150 relative overflow-hidden",
                                    sel ? "border-transparent" : "border-border/50 bg-muted/30 hover:bg-muted/60"
                                  )}
                                  style={sel ? {
                                    background: `linear-gradient(135deg, ${p.glow.replace("0.35","0.12")}, ${p.glow.replace("0.35","0.06")})`,
                                    borderColor: p.glow.replace("rgba(","rgba(").replace(",0.35",",.5"),
                                  } : {}}
                                >
                                  <div className={cn(
                                    "w-9 h-9 rounded-xl flex items-center justify-center text-white bg-gradient-to-br",
                                    sel ? p.color : "from-muted-foreground/30 to-muted-foreground/20"
                                  )}>
                                    <p.icon className="w-4 h-4" />
                                  </div>
                                  <span className={cn("text-[11px] font-bold", sel ? "text-foreground" : "text-muted-foreground")}>
                                    {p.label}
                                  </span>
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Date */}
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider mb-2">التاريخ</p>
                          <div className="relative">
                            <CalendarDays className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                            <input type="date" value={date}
                              onChange={e => setDate(e.target.value)}
                              className="w-full h-11 pr-9 pl-3 rounded-2xl bg-muted/50 border border-border/50 text-sm font-semibold text-foreground outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                              dir="rtl"
                            />
                          </div>
                        </div>

                        {/* Note */}
                        <div>
                          <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider mb-2">ملاحظة</p>
                          <div className="relative">
                            <StickyNote className="absolute right-3 top-3 w-4 h-4 text-muted-foreground pointer-events-none" />
                            <textarea
                              value={note}
                              onChange={e => setNote(e.target.value)}
                              placeholder="تفاصيل إضافية (اختياري)..."
                              rows={2}
                              className="w-full pr-9 pl-3 py-2.5 rounded-2xl bg-muted/50 border border-border/50 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all resize-none"
                              dir="rtl"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Summary row */}
                      <div className="mx-4 mt-3 px-4 py-3 rounded-2xl flex items-center justify-between"
                        style={{ background: "hsl(var(--muted) / 0.4)" }}>
                        <div className="flex items-center gap-2">
                          {selectedCategory && (
                            <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center text-white", selectedCategory.color)}>
                              <IconRenderer name={selectedCategory.icon} className="w-4 h-4" />
                            </div>
                          )}
                          <span className="text-sm font-bold text-foreground">{selectedCategory?.name}</span>
                        </div>
                        <span className="text-base font-black text-foreground">{parseFloat(amount).toFixed(3)} د.ت</span>
                      </div>

                      {/* Buttons */}
                      <div className="flex gap-2 px-4 pt-3 pb-5">
                        <button onClick={() => setStep("category")}
                          className="h-12 px-5 rounded-2xl bg-muted/60 text-muted-foreground font-bold hover:bg-muted transition-colors flex items-center gap-1.5 text-sm">
                          <ArrowLeft className="w-4 h-4" /> رجوع
                        </button>
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          onClick={handleSave}
                          disabled={isPending}
                          className="flex-1 h-12 rounded-2xl font-black text-sm text-white flex items-center justify-center gap-2 transition-all"
                          style={{
                            background: "linear-gradient(135deg, #10b981, #0d9488)",
                            boxShadow: "0 8px 24px rgba(16,185,129,0.4)"
                          }}
                        >
                          {isPending
                            ? <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> جاري الحفظ...</>
                            : <><Check className="w-4 h-4" /> حفظ المصروف</>
                          }
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>
            </motion.div>
          </DialogContent>
        )}
      </AnimatePresence>
    </Dialog>
  );
}

import { useState, useEffect, useCallback } from "react";
import { Drawer } from "vaul";
import { motion, AnimatePresence } from "framer-motion";
import { useCategories, useCreateExpense } from "@/hooks/use-finance";
import { IconRenderer } from "./ui/IconRenderer";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Delete, Check, ChevronLeft, SlidersHorizontal } from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import { ExpenseFormDialog } from "./ExpenseFormDialog";

const NUMPAD = [["7","8","9"],["4","5","6"],["1","2","3"],[".","0","⌫"]];
const LAST_CATEGORY_KEY = "quick_last_category";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function QuickExpenseSheet({ open, onOpenChange }: Props) {
  const { data: categories = [] } = useCategories();
  const createMutation = useCreateExpense();
  const { toast } = useToast();

  const [amount, setAmount]       = useState("0");
  const [categoryId, setCategoryId] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [fullOpen, setFullOpen]   = useState(false);

  /* restore last used category */
  useEffect(() => {
    if (open && categories.length) {
      const last = localStorage.getItem(LAST_CATEGORY_KEY);
      setCategoryId(last && categories.find(c => c.id === last) ? last : categories[0].id);
      setAmount("0");
      setIsSuccess(false);
    }
  }, [open, categories]);

  const handleNumpad = useCallback((key: string) => {
    if (key === "⌫") { setAmount(v => v.length <= 1 ? "0" : v.slice(0, -1)); return; }
    if (key === ".") { setAmount(v => v.includes(".") ? v : v + "."); return; }
    setAmount(v => {
      if (v === "0") return key;
      if (v.includes(".") && v.split(".")[1].length >= 3) return v;
      if (v.replace(".", "").length >= 8) return v;
      return v + key;
    });
  }, []);

  const canSave = parseFloat(amount) > 0 && !!categoryId;

  const handleSave = () => {
    if (!canSave) return;
    const amt = parseFloat(amount);
    localStorage.setItem(LAST_CATEGORY_KEY, categoryId);

    createMutation.mutate({
      amount: amt,
      categoryId,
      date: format(new Date(), "yyyy-MM-dd"),
      note: "",
      paymentMethod: "cash",
    }, {
      onSuccess: () => {
        setIsSuccess(true);
        confetti({ particleCount: 90, spread: 65, origin: { y: 0.7 }, colors: ["#10b981","#3b82f6","#f59e0b"] });
        setTimeout(() => { onOpenChange(false); setIsSuccess(false); }, 1200);
      },
      onError: () => toast({ title: "حدث خطأ", variant: "destructive" }),
    });
  };

  const selectedCategory = categories.find(c => c.id === categoryId);
  const amountNum = parseFloat(amount) || 0;

  /* gradient header color based on amount */
  const headerGrad =
    amountNum === 0  ? "from-slate-800 to-slate-900" :
    amountNum > 200  ? "from-red-700 to-rose-900" :
    amountNum > 50   ? "from-orange-600 to-amber-800" :
                       "from-emerald-700 to-teal-900";

  return (
    <>
      <ExpenseFormDialog open={fullOpen} onOpenChange={setFullOpen} />

      <Drawer.Root open={open} onOpenChange={onOpenChange} shouldScaleBackground>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm" />

          <Drawer.Content
            dir="rtl"
            className="fixed bottom-0 left-0 right-0 z-50 outline-none flex flex-col"
            style={{ maxHeight: "93dvh" }}
          >
            <div className="rounded-t-3xl overflow-hidden flex flex-col shadow-2xl"
              style={{ boxShadow: "0 -20px 60px -5px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.06)" }}>

              {/* ── SUCCESS OVERLAY ── */}
              <AnimatePresence>
                {isSuccess && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-t-3xl"
                    style={{ background: "linear-gradient(135deg,#065f46,#0d9488)" }}>
                    <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 18 }}
                      className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center mb-4">
                      <Check className="w-10 h-10 text-white" strokeWidth={3} />
                    </motion.div>
                    <p className="text-2xl font-black text-white">تم الحفظ! 🎉</p>
                    <p className="text-white/60 text-sm mt-1">{amountNum.toFixed(3)} د.ت</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ── HEADER ── */}
              <div className={cn("relative px-5 pt-5 pb-6 bg-gradient-to-br text-white transition-colors duration-500", headerGrad)}>
                {/* Drag handle */}
                <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-white/20" />

                {/* Title row */}
                <div className="flex items-center justify-between mb-4">
                  <Drawer.Title className="text-white/60 text-sm font-bold">⚡ إضافة سريعة</Drawer.Title>
                  <button onClick={() => { onOpenChange(false); setTimeout(() => setFullOpen(true), 200); }}
                    className="flex items-center gap-1.5 text-white/50 hover:text-white/90 text-xs font-bold transition-colors bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-xl">
                    <SlidersHorizontal className="w-3 h-3" />
                    تفاصيل أكثر
                  </button>
                </div>

                {/* Big amount */}
                <div className="text-center">
                  <motion.div key={amount} animate={{ scale: [0.97, 1] }} transition={{ duration: 0.07 }}>
                    <div className="flex items-end justify-center gap-2">
                      <span className={cn("font-black leading-none transition-all duration-150",
                        amount.length > 6 ? "text-4xl" : amount.length > 4 ? "text-5xl" : "text-6xl")}>
                        {amount === "0" ? <span className="opacity-30">0</span> : amount}
                      </span>
                      <span className="text-white/40 text-xl font-bold mb-1">د.ت</span>
                    </div>
                  </motion.div>

                  {/* Selected category chip */}
                  {selectedCategory && (
                    <div className="flex items-center justify-center gap-2 mt-2.5">
                      <div className={cn("w-5 h-5 rounded-md flex items-center justify-center text-white", selectedCategory.color)}>
                        <IconRenderer name={selectedCategory.icon} className="w-3 h-3" />
                      </div>
                      <span className="text-white/60 text-xs font-semibold">{selectedCategory.name}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* ── BODY ── */}
              <div className="bg-card flex flex-col overflow-y-auto">

                {/* Category horizontal scroll */}
                <div className="flex gap-2 px-4 pt-3.5 pb-2 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
                  {categories.map(c => {
                    const sel = categoryId === c.id;
                    return (
                      <motion.button key={c.id} whileTap={{ scale: 0.88 }}
                        onClick={() => { setCategoryId(c.id); localStorage.setItem(LAST_CATEGORY_KEY, c.id); }}
                        className={cn(
                          "flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 transition-all duration-150 text-xs font-bold",
                          sel
                            ? "border-primary/50 bg-primary/8 text-primary dark:bg-primary/15"
                            : "border-border/40 bg-muted/40 text-muted-foreground hover:border-border"
                        )}>
                        <div className={cn("w-5 h-5 rounded-md flex items-center justify-center text-white flex-shrink-0", c.color)}>
                          <IconRenderer name={c.icon} className="w-3 h-3" />
                        </div>
                        {c.name}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Numpad */}
                <div className="grid grid-cols-3 gap-2 px-4 pt-2 pb-2">
                  {NUMPAD.flat().map(key => (
                    <motion.button key={key} whileTap={{ scale: 0.85 }}
                      onClick={() => handleNumpad(key)}
                      className={cn(
                        "h-12 rounded-2xl flex items-center justify-center font-bold text-xl select-none transition-colors duration-100",
                        key === "⌫"
                          ? "bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30"
                          : "bg-muted/60 hover:bg-muted text-foreground active:bg-primary/15"
                      )}>
                      {key === "⌫" ? <Delete className="w-5 h-5" /> : key}
                    </motion.button>
                  ))}
                </div>

                {/* Save button */}
                <div className="px-4 pb-5 pt-1">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleSave}
                    disabled={!canSave || createMutation.isPending}
                    className={cn(
                      "w-full h-14 rounded-2xl font-black text-base flex items-center justify-center gap-2.5 transition-all duration-200",
                      canSave
                        ? "text-white"
                        : "bg-muted text-muted-foreground cursor-not-allowed"
                    )}
                    style={canSave ? {
                      background: "linear-gradient(135deg,#10b981,#0d9488)",
                      boxShadow: "0 8px 28px rgba(16,185,129,0.45)"
                    } : {}}>
                    {createMutation.isPending ? (
                      <><div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> جاري الحفظ...</>
                    ) : (
                      <><Check className="w-5 h-5" strokeWidth={3} /> حفظ المصروف <ChevronLeft className="w-4 h-4 opacity-60" /></>
                    )}
                  </motion.button>
                </div>
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </>
  );
}

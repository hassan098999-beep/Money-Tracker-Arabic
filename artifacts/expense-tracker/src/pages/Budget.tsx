import { useState, useMemo } from "react";
import { useBudget, useUpdateBudget, useExpenses, useCategories, useIncomes } from "@/hooks/use-finance";
import { formatTND } from "@/lib/format";
import { parseISO, isSameMonth, getDaysInMonth, getDate, endOfMonth, differenceInDays } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { IconRenderer } from "@/components/ui/IconRenderer";
import { cn } from "@/lib/utils";
import {
  Target, Lightbulb, TrendingUp, TrendingDown, AlertTriangle,
  CheckCircle2, ChevronDown, ChevronUp, Edit3, X, Check,
  Calendar, Zap, Shield, Coffee, Home, Car
} from "lucide-react";
import { CategoryBudget } from "@/lib/types";

/* ─── helpers ─────────────────────────────────────────────────── */
const BG_TO_RING: Record<string, string> = {
  "bg-orange-500": "#f97316", "bg-amber-700": "#b45309", "bg-blue-500": "#3b82f6",
  "bg-emerald-500": "#10b981", "bg-yellow-500": "#eab308", "bg-purple-500": "#a855f7",
  "bg-red-500": "#ef4444", "bg-slate-500": "#64748b", "bg-pink-500": "#ec4899",
  "bg-violet-500": "#8b5cf6", "bg-cyan-500": "#06b6d4",
};
const toHex = (tw: string) => BG_TO_RING[tw] || "#94a3b8";

/* smart allocations preset (% of total) */
const SMART_PRESETS = [
  { id: "1", pct: 0.35, label: "طعام" },
  { id: "3", pct: 0.15, label: "نقل" },
  { id: "4", pct: 0.20, label: "بيت" },
  { id: "5", pct: 0.10, label: "فواتير" },
  { id: "6", pct: 0.10, label: "ترفيه" },
  { id: "7", pct: 0.10, label: "صحة" },
];

/* ─── component ───────────────────────────────────────────────── */
export default function Budget() {
  const { data: budget } = useBudget();
  const updateBudget = useUpdateBudget();
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();
  const { data: incomes = [] } = useIncomes();

  const [editTotal, setEditTotal]       = useState(false);
  const [totalInput, setTotalInput]     = useState("");
  const [editCatId, setEditCatId]       = useState<string | null>(null);
  const [catLimitInput, setCatLimitInput] = useState("");
  const [showInsights, setShowInsights] = useState(true);

  const now         = new Date();
  const dayOfMonth  = getDate(now);
  const daysInMonth = getDaysInMonth(now);
  const daysLeft    = differenceInDays(endOfMonth(now), now) + 1;

  const monthExpenses = useMemo(
    () => expenses.filter(e => isSameMonth(parseISO(e.date), now)),
    [expenses]
  );
  const monthIncome = useMemo(
    () => incomes.filter(i => isSameMonth(parseISO(i.date), now)).reduce((s, i) => s + i.amount, 0),
    [incomes]
  );

  const totalSpent   = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const limit        = budget?.monthly || 1000;
  const catBudgets   = budget?.categoryBudgets || [];
  const pct          = Math.min((totalSpent / limit) * 100, 100);
  const rawPct       = (totalSpent / limit) * 100;
  const remaining    = Math.max(limit - totalSpent, 0);

  /* daily stats */
  const dailyAvg      = dayOfMonth > 0 ? totalSpent / dayOfMonth : 0;
  const projected     = dailyAvg * daysInMonth;
  const dailyBudget   = daysLeft > 0 ? remaining / daysLeft : 0;

  /* category spending map */
  const catSpend: Record<string, number> = {};
  monthExpenses.forEach(e => { catSpend[e.categoryId] = (catSpend[e.categoryId] || 0) + e.amount; });

  /* ring */
  const R = 80; const C = 2 * Math.PI * R;
  const ringColor =
    rawPct < 60  ? "#10b981" :
    rawPct < 80  ? "#f59e0b" :
    rawPct < 100 ? "#f97316" : "#ef4444";

  /* status */
  const statusMsg =
    rawPct < 30  ? { icon: "🌟", text: "أداء رائع! الادخار في أفضل حالاته", color: "text-emerald-500" } :
    rawPct < 60  ? { icon: "👍", text: "على المسار الصحيح تماماً", color: "text-blue-500" } :
    rawPct < 80  ? { icon: "⚡", text: "تجاوزت نصف الميزانية", color: "text-amber-500" } :
    rawPct < 100 ? { icon: "⚠️", text: "اقتربت من الحد الأقصى", color: "text-orange-500" } :
                   { icon: "🔴", text: "تجاوزت الميزانية!", color: "text-red-500" };

  /* insights */
  const insights = useMemo(() => {
    const tips: { icon: string; text: string; type: "good" | "warn" | "danger" }[] = [];
    if (projected <= limit)
      tips.push({ icon: "✅", text: `بهذا المعدل ستوفر ${formatTND(limit - projected)} بنهاية الشهر`, type: "good" });
    else
      tips.push({ icon: "⚠️", text: `بهذا المعدل ستتجاوز الميزانية بـ ${formatTND(projected - limit)}`, type: "warn" });

    if (dailyBudget > 0)
      tips.push({ icon: "📅", text: `يمكنك صرف ${formatTND(dailyBudget)} يومياً حتى نهاية الشهر`, type: "good" });

    if (monthIncome > 0) {
      const savingsRate = ((monthIncome - totalSpent) / monthIncome) * 100;
      if (savingsRate > 20)
        tips.push({ icon: "💰", text: `نسبة ادخارك ${savingsRate.toFixed(0)}% — ممتازة! اعتمد قاعدة 20%`, type: "good" });
      else if (savingsRate > 0)
        tips.push({ icon: "💡", text: `نسبة ادخارك ${savingsRate.toFixed(0)}% — حاول رفعها إلى 20%`, type: "warn" });
      else
        tips.push({ icon: "🚨", text: `مصاريفك تتجاوز دخلك بـ ${formatTND(totalSpent - monthIncome)}!`, type: "danger" });
    }

    /* top overspent category */
    const topCat = [...categories]
      .filter(c => catBudgets.find(cb => cb.categoryId === c.id))
      .map(c => {
        const cb = catBudgets.find(cb => cb.categoryId === c.id)!;
        const spent = catSpend[c.id] || 0;
        return { name: c.name, pct: (spent / cb.limit) * 100 };
      })
      .sort((a, b) => b.pct - a.pct)[0];

    if (topCat && topCat.pct > 90)
      tips.push({ icon: "🔥", text: `فئة "${topCat.name}" استهلكت ${topCat.pct.toFixed(0)}% من ميزانيتها`, type: "danger" });

    return tips;
  }, [projected, limit, dailyBudget, monthIncome, totalSpent, categories, catBudgets, catSpend]);

  /* handlers */
  const saveTotalBudget = () => {
    const v = parseFloat(totalInput);
    if (v > 0) {
      updateBudget.mutate({ monthly: v, categoryBudgets: catBudgets });
      setEditTotal(false);
    }
  };

  const getCatLimit = (catId: string) =>
    catBudgets.find(cb => cb.categoryId === catId)?.limit ?? 0;

  const saveCatBudget = (catId: string) => {
    const v = parseFloat(catLimitInput);
    if (isNaN(v) || v < 0) return;
    let updated: CategoryBudget[];
    if (v === 0) {
      updated = catBudgets.filter(cb => cb.categoryId !== catId);
    } else {
      const exists = catBudgets.find(cb => cb.categoryId === catId);
      updated = exists
        ? catBudgets.map(cb => cb.categoryId === catId ? { ...cb, limit: v } : cb)
        : [...catBudgets, { categoryId: catId, limit: v }];
    }
    updateBudget.mutate({ monthly: limit, categoryBudgets: updated });
    setEditCatId(null);
  };

  const applySmartAllocation = () => {
    const newCatBudgets: CategoryBudget[] = SMART_PRESETS
      .filter(p => categories.find(c => c.id === p.id))
      .map(p => ({ categoryId: p.id, limit: Math.round(limit * p.pct) }));
    updateBudget.mutate({ monthly: limit, categoryBudgets: newCatBudgets });
  };

  /* sorted categories for display */
  const sortedCats = [...categories].map(c => ({
    ...c,
    spent:  catSpend[c.id] || 0,
    catLimit: getCatLimit(c.id),
  })).sort((a, b) => b.spent - a.spent);

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-8" dir="rtl">

      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-foreground">الميزانية الذكية</h1>
          <p className="text-muted-foreground mt-1 text-sm">تحكّم في مصاريفك بذكاء ودقة</p>
        </div>
        <button
          onClick={() => { setTotalInput(limit.toString()); setEditTotal(true); }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground text-sm font-semibold transition-colors"
        >
          <Edit3 className="w-3.5 h-3.5" /> تعديل الميزانية
        </button>
      </div>

      {/* edit total budget */}
      <AnimatePresence>
        {editTotal && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 p-4 rounded-2xl bg-muted/50 border border-border/60">
            <div className="flex-1">
              <p className="text-xs font-bold text-muted-foreground mb-1">الميزانية الشهرية الإجمالية (د.ت)</p>
              <input type="number" value={totalInput} onChange={e => setTotalInput(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-background border border-border/60 text-foreground font-bold text-lg outline-none focus:border-primary/60"
                autoFocus />
            </div>
            <button onClick={saveTotalBudget}
              className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
              <Check className="w-4 h-4" />
            </button>
            <button onClick={() => setEditTotal(false)}
              className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main stats card ── */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Ring */}
        <div className="md:col-span-2 bg-card border border-border/40 rounded-3xl p-6 flex flex-col items-center justify-center relative overflow-hidden shadow-sm">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{ background: `radial-gradient(circle at 50% 40%, ${ringColor}, transparent)` }} />

          <div className="relative w-48 h-48">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 180 180">
              <circle cx="90" cy="90" r={R} fill="none" strokeWidth="14" className="stroke-muted" />
              <motion.circle cx="90" cy="90" r={R} fill="none" strokeWidth="14"
                strokeLinecap="round" stroke={ringColor}
                initial={{ strokeDashoffset: C }}
                animate={{ strokeDashoffset: C - (pct / 100) * C }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                style={{ strokeDasharray: C }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-4xl font-black" style={{ color: ringColor }}>
                <AnimatedNumber value={pct} formatFn={v => `${v.toFixed(0)}%`} />
              </span>
              <span className="text-xs text-muted-foreground font-semibold mt-1">مستهلك</span>
            </div>
          </div>

          <p className={cn("text-center font-bold text-sm mt-3", statusMsg.color)}>
            {statusMsg.icon} {statusMsg.text}
          </p>
        </div>

        {/* Stats grid */}
        <div className="md:col-span-3 grid grid-cols-2 gap-3">
          {[
            { label: "المصروف", value: totalSpent, icon: TrendingDown, color: "text-red-500", bg: "bg-red-500/10" },
            { label: "المتبقي",  value: remaining,  icon: Shield,      color: "text-emerald-500", bg: "bg-emerald-500/10" },
            { label: "الميزانية الكلية", value: limit, icon: Target, color: "text-blue-500", bg: "bg-blue-500/10" },
            { label: "دخل الشهر",  value: monthIncome, icon: TrendingUp, color: "text-violet-500", bg: "bg-violet-500/10" },
          ].map((s, i) => (
            <motion.div key={s.label}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="bg-card border border-border/40 rounded-2xl p-4 shadow-sm">
              <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center mb-2", s.bg)}>
                <s.icon className={cn("w-4 h-4", s.color)} />
              </div>
              <p className="text-xs text-muted-foreground font-semibold">{s.label}</p>
              <p className={cn("text-lg font-black mt-0.5", s.color)}>
                <AnimatedNumber value={s.value} formatFn={formatTND} />
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Daily Meter ── */}
      <div className="bg-card border border-border/40 rounded-3xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center">
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <p className="font-bold text-foreground text-sm">عداد اليوم</p>
            <p className="text-xs text-muted-foreground">اليوم {dayOfMonth} من {daysInMonth} يوماً · {daysLeft} يوم متبقٍ</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "متوسط يومي", val: dailyAvg, color: "text-foreground" },
            { label: "يمكنك اليوم", val: dailyBudget, color: dailyBudget > 0 ? "text-emerald-500" : "text-red-500" },
            { label: "توقع الشهر",  val: projected,  color: projected > limit ? "text-red-500" : "text-blue-500" },
          ].map(s => (
            <div key={s.label} className="text-center p-3 rounded-2xl bg-muted/40">
              <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wide mb-1">{s.label}</p>
              <p className={cn("text-base font-black", s.color)}>{formatTND(s.val)}</p>
            </div>
          ))}
        </div>

        {/* month progress bar */}
        <div className="mt-4">
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
            <span>بداية الشهر</span>
            <span>{dayOfMonth}/{daysInMonth}</span>
            <span>نهاية الشهر</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden relative">
            <motion.div className="absolute h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
              initial={{ width: 0 }}
              animate={{ width: `${(dayOfMonth / daysInMonth) * 100}%` }}
              transition={{ duration: 1 }}
            />
            {/* spending progress */}
            <motion.div className="absolute h-full rounded-full opacity-60"
              style={{ background: `linear-gradient(90deg, ${ringColor}, transparent)` }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(pct, 100)}%` }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div className="flex justify-between text-[10px] mt-1">
            <span className="text-blue-500 font-bold">{((dayOfMonth / daysInMonth) * 100).toFixed(0)}% من الشهر</span>
            <span style={{ color: ringColor }} className="font-bold">{pct.toFixed(0)}% من الميزانية</span>
          </div>
        </div>
      </div>

      {/* ── Smart Insights ── */}
      {insights.length > 0 && (
        <div className="bg-card border border-border/40 rounded-3xl shadow-sm overflow-hidden">
          <button
            onClick={() => setShowInsights(v => !v)}
            className="w-full flex items-center justify-between p-5 text-right"
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-violet-500/15 flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-violet-500" />
              </div>
              <span className="font-bold text-foreground text-sm">رؤى ذكية</span>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{insights.length}</span>
            </div>
            {showInsights ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </button>

          <AnimatePresence>
            {showInsights && (
              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                className="overflow-hidden">
                <div className="px-5 pb-5 space-y-2.5">
                  {insights.map((ins, i) => (
                    <motion.div key={i}
                      initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={cn(
                        "flex items-center gap-3 p-3 rounded-2xl text-sm",
                        ins.type === "good"   ? "bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200/50 dark:border-emerald-700/30" :
                        ins.type === "warn"   ? "bg-amber-50 dark:bg-amber-900/20 border border-amber-200/50 dark:border-amber-700/30" :
                                                "bg-red-50 dark:bg-red-900/20 border border-red-200/50 dark:border-red-700/30"
                      )}>
                      <span className="text-base">{ins.icon}</span>
                      <span className={cn("font-semibold",
                        ins.type === "good" ? "text-emerald-700 dark:text-emerald-300" :
                        ins.type === "warn" ? "text-amber-700 dark:text-amber-300" :
                                             "text-red-700 dark:text-red-300"
                      )}>{ins.text}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── Category Budgets ── */}
      <div className="bg-card border border-border/40 rounded-3xl shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-border/30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/15 flex items-center justify-center">
              <Target className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-bold text-foreground text-sm">ميزانية الفئات</p>
              <p className="text-[11px] text-muted-foreground">حدّد سقف لكل فئة</p>
            </div>
          </div>
          <button onClick={applySmartAllocation}
            className="flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/15 px-3 py-1.5 rounded-xl transition-colors">
            <Zap className="w-3 h-3" /> توزيع ذكي
          </button>
        </div>

        <div className="p-4 space-y-2">
          {sortedCats.map((cat, idx) => {
            const hasBudget = cat.catLimit > 0;
            const catPct    = hasBudget ? Math.min((cat.spent / cat.catLimit) * 100, 100) : 0;
            const isEditing = editCatId === cat.id;
            const isOver    = hasBudget && cat.spent > cat.catLimit;
            const hex       = toHex(cat.color);

            return (
              <motion.div key={cat.id}
                initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
                className={cn(
                  "rounded-2xl border transition-all",
                  isOver ? "border-red-200 dark:border-red-800/50 bg-red-50/50 dark:bg-red-900/10" :
                  hasBudget ? "border-border/30 bg-muted/20" : "border-border/20 bg-muted/10"
                )}>
                <div className="flex items-center gap-3 p-3">
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center text-white flex-shrink-0", cat.color)}>
                    <IconRenderer name={cat.icon} className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-bold text-foreground">{cat.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-foreground">{formatTND(cat.spent)}</span>
                        {hasBudget && (
                          <span className="text-[10px] text-muted-foreground">/ {formatTND(cat.catLimit)}</span>
                        )}
                        {isOver && <AlertTriangle className="w-3.5 h-3.5 text-red-500" />}
                        {hasBudget && !isOver && catPct >= 90 && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
                        {hasBudget && !isOver && catPct < 90 && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                      </div>
                    </div>
                    {hasBudget ? (
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <motion.div className="h-full rounded-full"
                          style={{ background: isOver ? "#ef4444" : hex }}
                          initial={{ width: 0 }}
                          animate={{ width: `${catPct}%` }}
                          transition={{ duration: 0.8, delay: idx * 0.04 }}
                        />
                      </div>
                    ) : (
                      <p className="text-[11px] text-muted-foreground/60">لا توجد ميزانية محددة</p>
                    )}
                  </div>

                  <button
                    onClick={() => { setEditCatId(isEditing ? null : cat.id); setCatLimitInput(cat.catLimit > 0 ? cat.catLimit.toString() : ""); }}
                    className="w-7 h-7 rounded-lg bg-muted/60 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
                  >
                    {isEditing ? <X className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <AnimatePresence>
                  {isEditing && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden">
                      <div className="flex items-center gap-2 px-3 pb-3">
                        <input
                          type="number"
                          value={catLimitInput}
                          onChange={e => setCatLimitInput(e.target.value)}
                          placeholder="0 = بدون سقف"
                          className="flex-1 h-9 px-3 rounded-xl bg-background border border-border/60 text-sm font-semibold text-foreground outline-none focus:border-primary/60"
                          autoFocus
                        />
                        <span className="text-xs text-muted-foreground font-bold">د.ت</span>
                        <button onClick={() => saveCatBudget(cat.id)}
                          className="h-9 px-4 rounded-xl bg-primary text-white text-xs font-black shadow">
                          حفظ
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── Smart tips ── */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/10 border border-emerald-200/60 dark:border-emerald-700/30 rounded-3xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-4 h-4 text-emerald-600" />
          <p className="font-bold text-emerald-700 dark:text-emerald-300 text-sm">نصيحة مالية</p>
        </div>
        <p className="text-sm text-emerald-600 dark:text-emerald-400 leading-relaxed">
          طبّق <strong>قاعدة 50/30/20</strong>: خصّص 50% من دخلك للاحتياجات (طعام، بيت، نقل)، و30% للرغبات (ترفيه، مطاعم)، و20% للادخار والأهداف.
          {monthIncome > 0 && ` بناءً على دخلك ${formatTND(monthIncome)} يجب أن تدّخر ${formatTND(monthIncome * 0.2)} شهرياً.`}
        </p>
      </div>
    </div>
  );
}

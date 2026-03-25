import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "wouter";
import {
  X, Target, Flag, Settings2, Moon, Sun, ChevronLeft,
  PiggyBank, TrendingDown, Shield, Zap, Edit3, Check,
  Tags, FileText, BarChart2, LayoutDashboard, Lightbulb,
  Bell, Palette, Info, AlertTriangle, Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useBudget, useUpdateBudget, useGoals, useSettings, useUpdateSettings, useExpenses, useIncomes } from "@/hooks/use-finance";
import { formatTND } from "@/lib/format";
import { parseISO, isSameMonth, getDaysInMonth, getDate, differenceInDays, endOfMonth } from "date-fns";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { IconRenderer } from "@/components/ui/IconRenderer";

/* ── helpers ──────────────────────────────────────────────────── */
const BG_TO_HEX: Record<string, string> = {
  "bg-blue-500": "#3b82f6", "bg-emerald-500": "#10b981", "bg-violet-500": "#8b5cf6",
  "bg-orange-500": "#f97316", "bg-pink-500": "#ec4899", "bg-amber-500": "#f59e0b",
  "bg-red-500": "#ef4444", "bg-teal-500": "#14b8a6",
};

function MiniRing({ pct, hex, size = 44 }: { pct: number; hex: string; size?: number }) {
  const R = size / 2 - 4;
  const C = 2 * Math.PI * R;
  return (
    <svg width={size} height={size} className="-rotate-90 flex-shrink-0">
      <circle cx={size / 2} cy={size / 2} r={R} fill="none" strokeWidth="4" className="stroke-muted" />
      <motion.circle cx={size / 2} cy={size / 2} r={R} fill="none" strokeWidth="4"
        strokeLinecap="round" stroke={hex}
        initial={{ strokeDashoffset: C }}
        animate={{ strokeDashoffset: C - (pct / 100) * C }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        style={{ strokeDasharray: C }} />
    </svg>
  );
}

/* ── section header ───────────────────────────────────────────── */
function SectionHeader({
  icon: Icon, title, subtitle, iconBg, href, onClose,
}: {
  icon: any; title: string; subtitle?: string; iconBg: string; href: string; onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2.5">
        <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center", iconBg)}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-black text-foreground leading-none">{title}</p>
          {subtitle && <p className="text-[10px] text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <Link href={href} onClick={onClose}>
        <div className="flex items-center gap-1 text-[11px] font-bold text-primary hover:text-primary/80 transition-colors">
          عرض الكل <ChevronLeft className="w-3.5 h-3.5" />
        </div>
      </Link>
    </div>
  );
}

/* ── main panel ───────────────────────────────────────────────── */
export function AppMenuPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [location, navigate] = useLocation();

  const { data: budget } = useBudget();
  const { data: goals = [] } = useGoals();
  const { data: settings } = useSettings();
  const { data: expenses = [] } = useExpenses();
  const { data: incomes = [] } = useIncomes();
  const updateBudget  = useUpdateBudget();
  const updateSettings = useUpdateSettings();

  const [editBudget, setEditBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");

  const now         = new Date();
  const dayOfMonth  = getDate(now);
  const daysInMonth = getDaysInMonth(now);
  const daysLeft    = differenceInDays(endOfMonth(now), now) + 1;

  const monthExpenses = useMemo(
    () => expenses.filter(e => isSameMonth(parseISO(e.date), now)),
    [expenses]
  );
  const totalSpent = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const limit      = budget?.monthly || 1000;
  const pct        = Math.min((totalSpent / limit) * 100, 100);
  const remaining  = Math.max(limit - totalSpent, 0);
  const dailyLeft  = daysLeft > 0 ? remaining / daysLeft : 0;

  const ringHex =
    pct < 60 ? "#10b981" : pct < 80 ? "#f59e0b" : pct < 100 ? "#f97316" : "#ef4444";

  const activeGoals    = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);

  const saveBudget = () => {
    const v = parseFloat(budgetInput);
    if (v > 0) {
      updateBudget.mutate({ monthly: v, categoryBudgets: budget?.categoryBudgets || [] });
      setEditBudget(false);
    }
  };

  const NAV_LINKS = [
    { href: "/",             label: "لوحة التحكم",  icon: LayoutDashboard, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { href: "/income",       label: "الدخل",        icon: TrendingDown,    color: "text-blue-500",    bg: "bg-blue-500/10" },
    { href: "/transactions", label: "سجل المصاريف", icon: BarChart2,       color: "text-orange-500",  bg: "bg-orange-500/10" },
    { href: "/statistics",   label: "الإحصائيات",   icon: BarChart2,       color: "text-violet-500",  bg: "bg-violet-500/10" },
    { href: "/categories",   label: "الفئات",       icon: Tags,            color: "text-pink-500",    bg: "bg-pink-500/10" },
    { href: "/reports",      label: "التقارير",     icon: FileText,        color: "text-cyan-500",    bg: "bg-cyan-500/10" },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-sm shadow-2xl flex flex-col"
            style={{
              background: "hsl(var(--background))",
              borderLeft: "1px solid hsl(var(--border) / 0.6)",
            }}
            dir="rtl"
          >
            {/* ── Panel header ── */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border/40"
              style={{ background: "hsl(var(--card))" }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg,#10b981,#0d9488)" }}>
                  <Settings2 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="font-black text-foreground text-sm">الإدارة والإعدادات</p>
                  <p className="text-[11px] text-muted-foreground">الميزانية · الأهداف · التخصيص</p>
                </div>
              </div>
              <motion.button whileTap={{ scale: 0.9 }} onClick={onClose}
                className="w-9 h-9 rounded-xl bg-muted/70 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            {/* ── Scrollable content ── */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4" style={{ scrollbarWidth: "none" }}>

              {/* ═══════════════ BUDGET ═══════════════ */}
              <div className="bg-card border border-border/40 rounded-3xl p-4 shadow-sm">
                <SectionHeader
                  icon={Target} title="الميزانية الذكية"
                  subtitle={`${((dayOfMonth / daysInMonth) * 100).toFixed(0)}% من الشهر مضى`}
                  iconBg="bg-amber-500" href="/budget" onClose={onClose}
                />

                {/* Ring + stats */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="relative flex-shrink-0">
                    <MiniRing pct={pct} hex={ringHex} size={72} />
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-base font-black leading-none" style={{ color: ringHex }}>
                        {pct.toFixed(0)}%
                      </span>
                      <span className="text-[9px] text-muted-foreground">مستهلك</span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-muted-foreground font-semibold">المصروف</span>
                      <span className="text-sm font-black text-red-500">{formatTND(totalSpent)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-muted-foreground font-semibold">المتبقي</span>
                      <span className="text-sm font-black text-emerald-500">{formatTND(remaining)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] text-muted-foreground font-semibold">يومياً</span>
                      <span className="text-sm font-black text-blue-500">{formatTND(dailyLeft)}</span>
                    </div>
                  </div>
                </div>

                {/* Budget bar */}
                <div className="h-2 rounded-full bg-muted overflow-hidden mb-3">
                  <motion.div className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${ringHex}, ${ringHex}99)` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>

                {/* Edit budget */}
                <AnimatePresence>
                  {editBudget ? (
                    <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                      className="flex items-center gap-2">
                      <input type="number" value={budgetInput} onChange={e => setBudgetInput(e.target.value)}
                        placeholder="الميزانية الشهرية"
                        className="flex-1 h-9 px-3 rounded-xl bg-muted/60 border border-border/50 text-sm font-bold text-foreground outline-none focus:border-primary/60"
                        autoFocus />
                      <button onClick={saveBudget}
                        className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white">
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setEditBudget(false)}
                        className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ) : (
                    <button onClick={() => { setBudgetInput(limit.toString()); setEditBudget(true); }}
                      className="w-full flex items-center justify-center gap-1.5 h-8 rounded-xl bg-muted/60 hover:bg-muted text-xs font-bold text-muted-foreground hover:text-foreground transition-colors border border-dashed border-border/50">
                      <Edit3 className="w-3 h-3" />
                      تعديل الميزانية · الحالية: {formatTND(limit)}
                    </button>
                  )}
                </AnimatePresence>

                {/* Status insight */}
                <div className={cn("mt-3 p-2.5 rounded-xl text-[11px] font-semibold flex items-center gap-2",
                  pct < 60 ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300" :
                  pct < 80 ? "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300" :
                             "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300"
                )}>
                  <Lightbulb className="w-3.5 h-3.5 flex-shrink-0" />
                  {pct < 60 ? `يمكنك صرف ${formatTND(dailyLeft)} يومياً حتى نهاية الشهر ✅` :
                   pct < 80 ? `تجاوزت نصف الميزانية — ${daysLeft} يوم متبقٍ ⚡` :
                   pct < 100 ? `تنبيه: اقتربت من الحد الأقصى — المتبقي ${formatTND(remaining)} ⚠️` :
                               `تجاوزت الميزانية بـ ${formatTND(totalSpent - limit)} 🔴`}
                </div>
              </div>

              {/* ═══════════════ GOALS ═══════════════ */}
              <div className="bg-card border border-border/40 rounded-3xl p-4 shadow-sm">
                <SectionHeader
                  icon={Flag} title="أهدافي المالية"
                  subtitle={activeGoals.length > 0 ? `${activeGoals.length} هدف قيد التنفيذ` : "لا توجد أهداف بعد"}
                  iconBg="bg-emerald-500" href="/goals" onClose={onClose}
                />

                {goals.length === 0 ? (
                  <div className="flex flex-col items-center py-5 text-center gap-2">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                      <Flag className="w-6 h-6 text-emerald-500" />
                    </div>
                    <p className="text-sm font-bold text-foreground">لا توجد أهداف بعد</p>
                    <p className="text-xs text-muted-foreground">ضع هدفاً مالياً وابدأ الادخار</p>
                    <Link href="/goals" onClick={onClose}>
                      <motion.div whileTap={{ scale: 0.95 }}
                        className="mt-1 flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-black"
                        style={{ background: "linear-gradient(135deg,#10b981,#0d9488)" }}>
                        <Plus className="w-3.5 h-3.5" /> أضف هدفاً
                      </motion.div>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeGoals.slice(0, 4).map(goal => {
                      const gpct = Math.min((goal.savedAmount / goal.targetAmount) * 100, 100);
                      const hex  = BG_TO_HEX[goal.color] || "#10b981";
                      const rem  = goal.targetAmount - goal.savedAmount;
                      return (
                        <div key={goal.id} className="flex items-center gap-3 p-2.5 rounded-2xl bg-muted/30 hover:bg-muted/50 transition-colors">
                          <div className="relative flex-shrink-0">
                            <MiniRing pct={gpct} hex={hex} size={40} />
                            <div className={cn("absolute inset-0 flex items-center justify-center rounded-full text-white", goal.color)}
                              style={{ margin: "4px" }}>
                              <IconRenderer name={goal.icon} className="w-3.5 h-3.5" />
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-foreground truncate">{goal.name}</p>
                            <p className="text-[10px] text-muted-foreground">
                              {gpct.toFixed(0)}% · متبقٍ {formatTND(rem)}
                            </p>
                          </div>
                          <span className="text-[10px] font-black flex-shrink-0" style={{ color: hex }}>
                            {formatTND(goal.savedAmount)}
                          </span>
                        </div>
                      );
                    })}

                    {completedGoals.length > 0 && (
                      <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
                        <Check className="w-3.5 h-3.5" />
                        {completedGoals.length} هدف تم تحقيقه 🎉
                      </div>
                    )}

                    {activeGoals.length > 4 && (
                      <p className="text-center text-[11px] text-muted-foreground">
                        و{activeGoals.length - 4} أهداف أخرى
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* ═══════════════ SETTINGS ═══════════════ */}
              <div className="bg-card border border-border/40 rounded-3xl p-4 shadow-sm">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="w-8 h-8 rounded-xl bg-slate-500 flex items-center justify-center">
                    <Settings2 className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-foreground leading-none">الإعدادات</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">تخصيص التطبيق</p>
                  </div>
                </div>

                <div className="space-y-2">
                  {/* Dark mode */}
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/40">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-indigo-500/15 flex items-center justify-center">
                        {settings?.darkMode
                          ? <Moon className="w-3.5 h-3.5 text-indigo-400" />
                          : <Sun className="w-3.5 h-3.5 text-yellow-500" />}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground">
                          {settings?.darkMode ? "الوضع الليلي" : "الوضع النهاري"}
                        </p>
                        <p className="text-[10px] text-muted-foreground">تبديل المظهر</p>
                      </div>
                    </div>
                    <button
                      onClick={() => updateSettings.mutate({ darkMode: !settings?.darkMode })}
                      className={cn(
                        "relative w-11 h-6 rounded-full transition-colors duration-300",
                        settings?.darkMode ? "bg-indigo-500" : "bg-muted"
                      )}
                    >
                      <motion.div
                        animate={{ x: settings?.darkMode ? 22 : 2 }}
                        transition={{ type: "spring", stiffness: 400, damping: 28 }}
                        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
                      />
                    </button>
                  </div>

                  {/* Currency */}
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/40">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-teal-500/15 flex items-center justify-center">
                        <span className="text-xs font-black text-teal-500">د.ت</span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground">العملة</p>
                        <p className="text-[10px] text-muted-foreground">الدينار التونسي TND</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-teal-500/10 text-teal-600 dark:text-teal-400 font-black px-2 py-1 rounded-lg">TND</span>
                  </div>

                  {/* Budget alert threshold */}
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/40">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-orange-500/15 flex items-center justify-center">
                        <Bell className="w-3.5 h-3.5 text-orange-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground">تنبيه الميزانية</p>
                        <p className="text-[10px] text-muted-foreground">عند الوصول لـ 80%</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-orange-500/10 text-orange-600 font-black px-2 py-1 rounded-lg">مفعّل</span>
                  </div>

                  {/* App info */}
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-muted/40">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-blue-500/15 flex items-center justify-center">
                        <Info className="w-3.5 h-3.5 text-blue-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-foreground">مدير المصاريف</p>
                        <p className="text-[10px] text-muted-foreground">النسخة الاحترافية v2.0</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground">جميع البيانات محلية</span>
                  </div>
                </div>
              </div>

              {/* ═══════════════ QUICK NAV ═══════════════ */}
              <div className="bg-card border border-border/40 rounded-3xl p-4 shadow-sm">
                <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest mb-3">تصفح سريع</p>
                <div className="grid grid-cols-3 gap-2">
                  {NAV_LINKS.map(link => (
                    <Link key={link.href} href={link.href} onClick={onClose}>
                      <motion.div whileTap={{ scale: 0.92 }}
                        className={cn(
                          "flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all cursor-pointer",
                          location === link.href
                            ? "border-primary/30 bg-primary/5"
                            : "border-border/30 bg-muted/30 hover:bg-muted/60"
                        )}>
                        <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center", link.bg)}>
                          <link.icon className={cn("w-4 h-4", link.color)} />
                        </div>
                        <span className="text-[10px] font-bold text-muted-foreground text-center leading-tight">{link.label}</span>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

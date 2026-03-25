import { useState, useMemo } from "react";
import { useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal, useAddGoalContribution } from "@/hooks/use-finance";
import { Goal } from "@/lib/types";
import { formatTND } from "@/lib/format";
import { format, parseISO, differenceInDays, differenceInMonths, isPast } from "date-fns";
import { ar } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { IconRenderer } from "@/components/ui/IconRenderer";
import { cn } from "@/lib/utils";
import {
  Plus, Target, Trash2, PiggyBank, Calendar, TrendingUp,
  CheckCircle2, Clock, AlertTriangle, X, Check, ChevronDown,
  ChevronUp, Sparkles, Flag
} from "lucide-react";
import confetti from "canvas-confetti";

/* ── icon presets ─────────────────────────────────────────────── */
const GOAL_ICONS = [
  { icon: "Car",         label: "سيارة" },
  { icon: "Home",        label: "منزل" },
  { icon: "Plane",       label: "سفر" },
  { icon: "GraduationCap", label: "تعليم" },
  { icon: "Heart",       label: "زواج" },
  { icon: "Laptop",      label: "تقنية" },
  { icon: "PiggyBank",   label: "ادخار" },
  { icon: "Briefcase",   label: "عمل" },
  { icon: "ShoppingBag", label: "تسوق" },
  { icon: "Dumbbell",    label: "رياضة" },
  { icon: "Baby",        label: "طفل" },
  { icon: "Star",        label: "أخرى" },
];

const GOAL_COLORS = [
  { cls: "bg-blue-500",    hex: "#3b82f6" },
  { cls: "bg-emerald-500", hex: "#10b981" },
  { cls: "bg-violet-500",  hex: "#8b5cf6" },
  { cls: "bg-orange-500",  hex: "#f97316" },
  { cls: "bg-pink-500",    hex: "#ec4899" },
  { cls: "bg-amber-500",   hex: "#f59e0b" },
  { cls: "bg-red-500",     hex: "#ef4444" },
  { cls: "bg-teal-500",    hex: "#14b8a6" },
];

const BG_TO_HEX: Record<string, string> = Object.fromEntries(GOAL_COLORS.map(c => [c.cls, c.hex]));

/* ── helpers ──────────────────────────────────────────────────── */
function progressPct(goal: Goal) {
  return Math.min((goal.savedAmount / goal.targetAmount) * 100, 100);
}

function daysLeft(goal: Goal) {
  return Math.max(differenceInDays(parseISO(goal.targetDate), new Date()), 0);
}

function monthsLeft(goal: Goal) {
  return Math.max(differenceInMonths(parseISO(goal.targetDate), new Date()), 1);
}

function neededPerMonth(goal: Goal) {
  const remaining = goal.targetAmount - goal.savedAmount;
  const m = monthsLeft(goal);
  return remaining > 0 ? remaining / m : 0;
}

/* ── mini ring ────────────────────────────────────────────────── */
function GoalRing({ pct, hex, size = 72 }: { pct: number; hex: string; size?: number }) {
  const R = size / 2 - 6;
  const C = 2 * Math.PI * R;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={R} fill="none" strokeWidth="6" className="stroke-muted" />
      <motion.circle cx={size / 2} cy={size / 2} r={R} fill="none" strokeWidth="6"
        strokeLinecap="round" stroke={hex}
        initial={{ strokeDashoffset: C }}
        animate={{ strokeDashoffset: C - (pct / 100) * C }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{ strokeDasharray: C }}
      />
    </svg>
  );
}

/* ── goal card ────────────────────────────────────────────────── */
function GoalCard({
  goal, onContribute, onDelete, onComplete,
}: {
  goal: Goal;
  onContribute: (g: Goal) => void;
  onDelete: (id: string) => void;
  onComplete: (g: Goal) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const pct  = progressPct(goal);
  const hex  = BG_TO_HEX[goal.color] || "#10b981";
  const dl   = daysLeft(goal);
  const npm  = neededPerMonth(goal);
  const over = isPast(parseISO(goal.targetDate)) && !goal.completed;
  const remaining = goal.targetAmount - goal.savedAmount;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "bg-card border rounded-3xl shadow-sm overflow-hidden",
        goal.completed ? "border-emerald-300/60 dark:border-emerald-700/50" :
        over           ? "border-red-200/60 dark:border-red-800/50" :
                         "border-border/40"
      )}
    >
      {/* Completed banner */}
      {goal.completed && (
        <div className="flex items-center justify-center gap-2 py-2 text-xs font-black text-white"
          style={{ background: "linear-gradient(90deg,#10b981,#0d9488)" }}>
          <CheckCircle2 className="w-3.5 h-3.5" /> تم تحقيق الهدف! 🎉
        </div>
      )}
      {over && !goal.completed && (
        <div className="flex items-center justify-center gap-2 py-1.5 text-xs font-bold text-white bg-red-500">
          <AlertTriangle className="w-3.5 h-3.5" /> انتهى الموعد المحدد
        </div>
      )}

      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Ring + icon */}
          <div className="relative flex-shrink-0">
            <GoalRing pct={pct} hex={hex} size={72} />
            <div className={cn("absolute inset-0 flex items-center justify-center text-white rounded-full", goal.color)}
              style={{ margin: "6px" }}>
              <IconRenderer name={goal.icon} className="w-5 h-5" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-black text-foreground text-base leading-tight">{goal.name}</h3>
                {goal.description && (
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{goal.description}</p>
                )}
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {!goal.completed && (
                  <button onClick={() => onComplete(goal)}
                    className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-500 hover:bg-emerald-100 transition-colors">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button onClick={() => onDelete(goal.id)}
                  className="w-7 h-7 rounded-lg bg-muted/60 flex items-center justify-center text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Progress text */}
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm font-black" style={{ color: hex }}>
                {pct.toFixed(0)}%
              </span>
              <div className="text-left">
                <span className="text-xs text-muted-foreground">{formatTND(goal.savedAmount)} / </span>
                <span className="text-xs font-bold text-foreground">{formatTND(goal.targetAmount)}</span>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-1.5 h-1.5 rounded-full bg-muted overflow-hidden">
              <motion.div className="h-full rounded-full"
                style={{ background: hex }}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1.2 }}
              />
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="text-center p-2.5 rounded-2xl bg-muted/40">
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide">متبقٍ</p>
            <p className="text-sm font-black text-foreground mt-0.5">{formatTND(remaining)}</p>
          </div>
          <div className="text-center p-2.5 rounded-2xl bg-muted/40">
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide">الموعد</p>
            <p className="text-xs font-black text-foreground mt-0.5 leading-tight">
              {dl > 0 ? `${dl} يوم` : "انتهى"}
            </p>
          </div>
          <div className="text-center p-2.5 rounded-2xl bg-muted/40">
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide">شهرياً</p>
            <p className="text-sm font-black mt-0.5" style={{ color: hex }}>{formatTND(npm)}</p>
          </div>
        </div>

        {/* Action buttons */}
        {!goal.completed && (
          <div className="flex gap-2 mt-4">
            <motion.button whileTap={{ scale: 0.96 }}
              onClick={() => onContribute(goal)}
              className="flex-1 h-10 rounded-2xl text-white text-sm font-black flex items-center justify-center gap-1.5 shadow-sm"
              style={{ background: `linear-gradient(135deg, ${hex}, ${hex}cc)` }}>
              <PiggyBank className="w-4 h-4" /> إضافة ادخار
            </motion.button>
            <button onClick={() => setExpanded(v => !v)}
              className="h-10 px-3 rounded-2xl bg-muted/60 text-muted-foreground hover:bg-muted transition-colors">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        )}

        {/* Contribution history */}
        <AnimatePresence>
          {expanded && goal.contributions.length > 0 && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden">
              <div className="mt-4 border-t border-border/30 pt-4 space-y-2">
                <p className="text-xs font-bold text-muted-foreground/70 uppercase tracking-wide">سجل الادخار</p>
                {goal.contributions.slice(0, 5).map(c => (
                  <div key={c.id} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: hex }} />
                      <span className="text-xs text-muted-foreground">
                        {format(parseISO(c.date), "d MMM yyyy", { locale: ar })}
                      </span>
                      {c.note && <span className="text-xs text-muted-foreground/60">· {c.note}</span>}
                    </div>
                    <span className="text-xs font-black" style={{ color: hex }}>+{formatTND(c.amount)}</span>
                  </div>
                ))}
                {goal.contributions.length > 5 && (
                  <p className="text-[11px] text-muted-foreground/60 text-center">
                    و{goal.contributions.length - 5} عملية أخرى
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/* ── create goal dialog ───────────────────────────────────────── */
function CreateGoalDialog({ onClose }: { onClose: () => void }) {
  const createGoal = useCreateGoal();
  const [name,        setName]        = useState("");
  const [description, setDescription] = useState("");
  const [target,      setTarget]      = useState("");
  const [savedInit,   setSavedInit]   = useState("0");
  const [targetDate,  setTargetDate]  = useState(() => {
    const d = new Date(); d.setFullYear(d.getFullYear() + 1);
    return format(d, "yyyy-MM-dd");
  });
  const [icon,  setIcon]  = useState("PiggyBank");
  const [color, setColor] = useState("bg-emerald-500");

  const handleCreate = () => {
    if (!name.trim() || !target || parseFloat(target) <= 0) return;
    createGoal.mutate({
      name: name.trim(),
      description: description.trim(),
      targetAmount: parseFloat(target),
      savedAmount: parseFloat(savedInit) || 0,
      targetDate,
      icon,
      color,
    }, { onSuccess: onClose });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ y: 40, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40, scale: 0.96 }}
        className="w-full max-w-md bg-card rounded-3xl shadow-2xl overflow-hidden"
        dir="rtl">

        {/* header */}
        <div className="flex items-center justify-between p-5 border-b border-border/30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/15 flex items-center justify-center">
              <Target className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="font-black text-foreground text-sm">هدف مالي جديد</p>
              <p className="text-[11px] text-muted-foreground">ضع هدفك وابدأ الادخار</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-muted/60 flex items-center justify-center text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* icon picker */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wide mb-2">الأيقونة</p>
            <div className="flex flex-wrap gap-2">
              {GOAL_ICONS.map(gi => (
                <button key={gi.icon} onClick={() => setIcon(gi.icon)}
                  className={cn("flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all",
                    icon === gi.icon ? "border-primary/60 bg-primary/5" : "border-transparent bg-muted/40 hover:bg-muted/70"
                  )}>
                  <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-white", color)}>
                    <IconRenderer name={gi.icon} className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] text-muted-foreground font-bold">{gi.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* color picker */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wide mb-2">اللون</p>
            <div className="flex gap-2 flex-wrap">
              {GOAL_COLORS.map(c => (
                <button key={c.cls} onClick={() => setColor(c.cls)}
                  className={cn("w-8 h-8 rounded-xl transition-all", c.cls,
                    color === c.cls ? "ring-2 ring-offset-2 ring-offset-card ring-current scale-110" : "opacity-70 hover:opacity-100"
                  )} />
              ))}
            </div>
          </div>

          {/* name */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wide mb-1.5">اسم الهدف</p>
            <input value={name} onChange={e => setName(e.target.value)}
              placeholder="مثال: شراء سيارة، رحلة أوروبا..."
              className="w-full h-10 px-3 rounded-xl bg-muted/50 border border-border/50 text-sm font-semibold text-foreground outline-none focus:border-primary/60"
            />
          </div>

          {/* description */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wide mb-1.5">ملاحظة (اختياري)</p>
            <input value={description} onChange={e => setDescription(e.target.value)}
              placeholder="لماذا هذا الهدف مهم لك..."
              className="w-full h-10 px-3 rounded-xl bg-muted/50 border border-border/50 text-sm text-foreground outline-none focus:border-primary/60"
            />
          </div>

          {/* amounts */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wide mb-1.5">المبلغ المستهدف (د.ت)</p>
              <input type="number" value={target} onChange={e => setTarget(e.target.value)}
                placeholder="0.000"
                className="w-full h-10 px-3 rounded-xl bg-muted/50 border border-border/50 text-sm font-bold text-foreground outline-none focus:border-primary/60"
              />
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wide mb-1.5">لديّ الآن (د.ت)</p>
              <input type="number" value={savedInit} onChange={e => setSavedInit(e.target.value)}
                placeholder="0.000"
                className="w-full h-10 px-3 rounded-xl bg-muted/50 border border-border/50 text-sm font-bold text-foreground outline-none focus:border-primary/60"
              />
            </div>
          </div>

          {/* date */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wide mb-1.5">الموعد المستهدف</p>
            <input type="date" value={targetDate} onChange={e => setTargetDate(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-muted/50 border border-border/50 text-sm font-semibold text-foreground outline-none focus:border-primary/60"
            />
          </div>

          {/* preview */}
          {name && parseFloat(target) > 0 && (
            <div className="p-3 rounded-2xl border border-border/30 bg-muted/30">
              <p className="text-xs font-bold text-muted-foreground mb-1">معاينة</p>
              <p className="text-sm font-black text-foreground">{name}</p>
              <p className="text-xs text-muted-foreground mt-1">
                تحتاج إلى ادخار <strong className="text-foreground">{formatTND((parseFloat(target) - (parseFloat(savedInit) || 0)) / Math.max(differenceInMonths(parseISO(targetDate), new Date()), 1))}</strong> شهرياً لتحقيق هدفك
              </p>
            </div>
          )}
        </div>

        {/* footer */}
        <div className="flex gap-3 p-5 border-t border-border/30">
          <button onClick={onClose}
            className="flex-1 h-11 rounded-2xl bg-muted text-muted-foreground font-bold text-sm">
            إلغاء
          </button>
          <motion.button whileTap={{ scale: 0.97 }}
            onClick={handleCreate}
            disabled={!name.trim() || !target || parseFloat(target) <= 0 || createGoal.isPending}
            className="flex-1 h-11 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-1.5 shadow-lg disabled:opacity-50"
            style={{ background: "linear-gradient(135deg,#10b981,#0d9488)" }}>
            <Check className="w-4 h-4" /> إنشاء الهدف
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── contribute dialog ────────────────────────────────────────── */
function ContributeDialog({ goal, onClose }: { goal: Goal; onClose: () => void }) {
  const addContrib = useAddGoalContribution();
  const [amount, setAmount] = useState("");
  const [note,   setNote]   = useState("");
  const hex = BG_TO_HEX[goal.color] || "#10b981";

  const handleSave = () => {
    const a = parseFloat(amount);
    if (!a || a <= 0) return;
    addContrib.mutate({
      goalId: goal.id,
      contribution: { amount: a, date: format(new Date(), "yyyy-MM-dd"), note },
    }, {
      onSuccess: () => {
        const newTotal = goal.savedAmount + a;
        if (newTotal >= goal.targetAmount) {
          confetti({ particleCount: 200, spread: 100, origin: { y: 0.5 }, colors: ["#10b981","#f59e0b","#3b82f6","#ec4899"] });
        }
        onClose();
      },
    });
  };

  const QUICK = [10, 20, 50, 100, 200];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }}
        className="w-full max-w-sm bg-card rounded-3xl shadow-2xl overflow-hidden" dir="rtl">

        {/* header gradient */}
        <div className="p-5 text-white" style={{ background: `linear-gradient(135deg, ${hex}, ${hex}cc)` }}>
          <div className="flex items-center justify-between mb-3">
            <p className="font-black text-base">{goal.name}</p>
            <button onClick={onClose} className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-lg font-black">{((goal.savedAmount / goal.targetAmount) * 100).toFixed(0)}%</div>
            <div className="flex-1 h-1.5 rounded-full bg-white/30 overflow-hidden">
              <div className="h-full rounded-full bg-white" style={{ width: `${(goal.savedAmount / goal.targetAmount) * 100}%` }} />
            </div>
            <div className="text-xs opacity-80">{formatTND(goal.targetAmount)}</div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wide mb-2">مبلغ الادخار (د.ت)</p>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
              placeholder="0.000" autoFocus
              className="w-full h-12 px-4 rounded-2xl bg-muted/50 border border-border/50 text-xl font-black text-foreground outline-none focus:border-primary/60 text-center"
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            {QUICK.map(q => (
              <button key={q} onClick={() => setAmount(q.toString())}
                className={cn("px-3 py-1.5 rounded-xl text-xs font-bold border transition-all",
                  parseFloat(amount) === q
                    ? "border-primary/60 text-primary bg-primary/5"
                    : "border-border/50 text-muted-foreground bg-muted/40 hover:border-border"
                )}>
                {q} د.ت
              </button>
            ))}
          </div>

          <div>
            <p className="text-[10px] font-bold text-muted-foreground/70 uppercase tracking-wide mb-1.5">ملاحظة (اختياري)</p>
            <input value={note} onChange={e => setNote(e.target.value)}
              placeholder="مصدر الادخار..."
              className="w-full h-10 px-3 rounded-xl bg-muted/50 border border-border/50 text-sm text-foreground outline-none focus:border-primary/60"
            />
          </div>

          <motion.button whileTap={{ scale: 0.97 }}
            onClick={handleSave}
            disabled={!amount || parseFloat(amount) <= 0 || addContrib.isPending}
            className="w-full h-12 rounded-2xl text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            style={{ background: `linear-gradient(135deg, ${hex}, ${hex}cc)` }}>
            <PiggyBank className="w-4 h-4" /> تأكيد الادخار
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── main page ────────────────────────────────────────────────── */
export default function Goals() {
  const { data: goals = [], isLoading } = useGoals();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  const [showCreate,     setShowCreate]     = useState(false);
  const [contributeGoal, setContributeGoal] = useState<Goal | null>(null);

  const activeGoals    = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);

  const totalSaved  = goals.reduce((s, g) => s + g.savedAmount, 0);
  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);

  const handleDelete = (id: string) => deleteGoal.mutate(id);

  const handleComplete = (goal: Goal) => {
    updateGoal.mutate({ id: goal.id, completed: true });
    confetti({ particleCount: 150, spread: 80, origin: { y: 0.5 }, colors: ["#10b981","#f59e0b","#3b82f6"] });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-8" dir="rtl">

      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-foreground">أهدافي المالية</h1>
          <p className="text-muted-foreground mt-1 text-sm">ضع أهدافك وادّخر بخطوات ثابتة</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }}
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-white text-sm font-black shadow-lg"
          style={{ background: "linear-gradient(135deg,#10b981,#0d9488)" }}>
          <Plus className="w-4 h-4" /> هدف جديد
        </motion.button>
      </div>

      {/* ── Summary ── */}
      {goals.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "أهدافي",     value: goals.length.toString(),              icon: Flag,         color: "text-primary",    bg: "bg-primary/10" },
            { label: "تم تحقيقه", value: formatTND(totalSaved),               icon: PiggyBank,    color: "text-emerald-500", bg: "bg-emerald-500/10" },
            { label: "المستهدف",  value: formatTND(totalTarget),              icon: Target,       color: "text-blue-500",    bg: "bg-blue-500/10" },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="bg-card border border-border/40 rounded-2xl p-4 shadow-sm">
              <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center mb-2", s.bg)}>
                <s.icon className={cn("w-3.5 h-3.5", s.color)} />
              </div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wide">{s.label}</p>
              <p className={cn("font-black text-sm mt-0.5", s.color)}>{s.value}</p>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── Empty state ── */}
      {!isLoading && goals.length === 0 && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-5 shadow-xl shadow-emerald-500/30">
            <Target className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-black text-foreground mb-2">لا توجد أهداف بعد</h2>
          <p className="text-muted-foreground max-w-xs leading-relaxed mb-6 text-sm">
            ضع أهدافك المالية وتابع تقدمك بذكاء. سيساعدك التطبيق على معرفة كم تحتاج لادخاره شهرياً.
          </p>
          <motion.button whileTap={{ scale: 0.96 }}
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-black shadow-lg"
            style={{ background: "linear-gradient(135deg,#10b981,#0d9488)" }}>
            <Plus className="w-5 h-5" /> أضف هدفك الأول
          </motion.button>
        </motion.div>
      )}

      {/* ── Active goals ── */}
      {activeGoals.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <p className="text-xs font-bold text-muted-foreground/70 uppercase tracking-wide">
              قيد التنفيذ ({activeGoals.length})
            </p>
          </div>
          <AnimatePresence>
            {activeGoals.map(g => (
              <GoalCard key={g.id} goal={g}
                onContribute={setContributeGoal}
                onDelete={handleDelete}
                onComplete={handleComplete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* ── Completed goals ── */}
      {completedGoals.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <p className="text-xs font-bold text-muted-foreground/70 uppercase tracking-wide">
              تم تحقيقها ({completedGoals.length})
            </p>
          </div>
          <AnimatePresence>
            {completedGoals.map(g => (
              <GoalCard key={g.id} goal={g}
                onContribute={setContributeGoal}
                onDelete={handleDelete}
                onComplete={handleComplete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* ── Modals ── */}
      <AnimatePresence>
        {showCreate && <CreateGoalDialog onClose={() => setShowCreate(false)} />}
        {contributeGoal && <ContributeDialog goal={contributeGoal} onClose={() => setContributeGoal(null)} />}
      </AnimatePresence>
    </div>
  );
}

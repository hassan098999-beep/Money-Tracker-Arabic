import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useIncomes, useIncomeSources, useCreateIncome, useUpdateIncome, useDeleteIncome,
} from "@/hooks/use-finance";
import { Income, IncomeRecurrence } from "@/lib/types";
import { formatTND, formatDate } from "@/lib/format";
import { parseISO, isSameDay, isSameWeek, isSameMonth, format, startOfMonth, eachDayOfInterval, endOfMonth } from "date-fns";
import { ar } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { IconRenderer } from "@/components/ui/IconRenderer";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import {
  Plus, Pencil, Trash2, TrendingUp, Calendar, Wallet,
  ArrowUpCircle, RefreshCw, Clock, Filter, Search, ChevronDown
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, LineChart, Line
} from "recharts";

const PAYMENT_METHODS = [
  { value: 'cash', label: 'نقد', icon: '💵' },
  { value: 'card', label: 'بطاقة', icon: '💳' },
  { value: 'transfer', label: 'تحويل', icon: '🏦' },
];

const RECURRENCE_OPTIONS: { value: IncomeRecurrence; label: string; icon: string }[] = [
  { value: 'once', label: 'مرة واحدة', icon: '1️⃣' },
  { value: 'monthly', label: 'شهري', icon: '📅' },
  { value: 'weekly', label: 'أسبوعي', icon: '📆' },
  { value: 'yearly', label: 'سنوي', icon: '🗓️' },
];

const RECURRENCE_LABELS: Record<IncomeRecurrence, string> = {
  once: 'مرة واحدة',
  monthly: 'شهري',
  weekly: 'أسبوعي',
  yearly: 'سنوي',
};

const COLOR_HEX: Record<string, string> = {
  'bg-emerald-500': '#10b981',
  'bg-blue-500': '#3b82f6',
  'bg-violet-500': '#8b5cf6',
  'bg-orange-500': '#f97316',
  'bg-pink-500': '#ec4899',
  'bg-amber-500': '#f59e0b',
  'bg-yellow-500': '#eab308',
  'bg-slate-500': '#64748b',
  'bg-red-500': '#ef4444',
  'bg-purple-500': '#a855f7',
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const } }),
};

const listVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: (i: number) => ({ opacity: 1, x: 0, transition: { delay: i * 0.05, duration: 0.3 } }),
};

function IncomeFormDialog({
  open, onOpenChange, income, onClose,
}: {
  open: boolean; onOpenChange: (v: boolean) => void; income?: Income | null; onClose: () => void;
}) {
  const { data: sources = [] } = useIncomeSources();
  const createMutation = useCreateIncome();
  const updateMutation = useUpdateIncome();
  const { toast } = useToast();

  const [amount, setAmount] = useState(income?.amount?.toString() || "");
  const [sourceId, setSourceId] = useState(income?.sourceId || sources[0]?.id || "");
  const [date, setDate] = useState(income?.date || new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState(income?.note || "");
  const [paymentMethod, setPaymentMethod] = useState<string>(income?.paymentMethod || "transfer");
  const [recurrence, setRecurrence] = useState<IncomeRecurrence>(income?.recurrence || "monthly");

  const handleSave = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { toast({ title: "خطأ", description: "أدخل مبلغاً صحيحاً", variant: "destructive" }); return; }
    if (!sourceId) { toast({ title: "خطأ", description: "اختر مصدر الدخل", variant: "destructive" }); return; }

    const payload = { amount: amt, sourceId, date, note, paymentMethod: paymentMethod as Income['paymentMethod'], recurrence };
    if (income) {
      await updateMutation.mutateAsync({ id: income.id, ...payload });
      toast({ title: "✅ تم التعديل", description: "تم تعديل الدخل بنجاح" });
    } else {
      await createMutation.mutateAsync(payload);
      toast({ title: "✅ تم الحفظ", description: "تم إضافة الدخل بنجاح" });
    }
    onClose();
  };

  const quickAmounts = [100, 500, 1000, 2000];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-right">
            {income ? "✏️ تعديل الدخل" : "➕ إضافة دخل جديد"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Amount */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">المبلغ (د.ت)</Label>
            <Input
              type="number" placeholder="0.000" value={amount}
              onChange={e => setAmount(e.target.value)}
              className="text-2xl font-bold text-center h-14 border-2 focus:border-emerald-500"
              autoFocus
            />
            <div className="flex gap-2">
              {quickAmounts.map(q => (
                <button key={q} onClick={() => setAmount(q.toString())}
                  className="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 transition-colors">
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Source */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">مصدر الدخل</Label>
            <div className="grid grid-cols-4 gap-2">
              {sources.map(s => (
                <button key={s.id} onClick={() => setSourceId(s.id)}
                  className={cn(
                    "flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all duration-200",
                    sourceId === s.id
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 scale-105 shadow-md"
                      : "border-border hover:border-emerald-300 bg-card"
                  )}>
                  <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center text-white", s.color)}>
                    <IconRenderer name={s.icon} className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-semibold text-center leading-tight">{s.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Recurrence */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">التكرار</Label>
            <div className="grid grid-cols-2 gap-2">
              {RECURRENCE_OPTIONS.map(r => (
                <button key={r.value} onClick={() => setRecurrence(r.value)}
                  className={cn(
                    "flex items-center gap-2 p-3 rounded-xl border-2 transition-all text-sm font-medium",
                    recurrence === r.value
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700"
                      : "border-border bg-card text-muted-foreground hover:border-emerald-300"
                  )}>
                  <span>{r.icon}</span> {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">طريقة الاستلام</Label>
            <div className="flex gap-2">
              {PAYMENT_METHODS.map(p => (
                <button key={p.value} onClick={() => setPaymentMethod(p.value)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 text-sm font-medium transition-all",
                    paymentMethod === p.value
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700"
                      : "border-border bg-card text-muted-foreground hover:border-emerald-300"
                  )}>
                  <span>{p.icon}</span> {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Date & Note */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-sm font-semibold">التاريخ</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-semibold">ملاحظة</Label>
              <Input placeholder="اختياري..." value={note} onChange={e => setNote(e.target.value)} />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>إلغاء</Button>
          <Button onClick={handleSave}
            disabled={createMutation.isPending || updateMutation.isPending}
            className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-24">
            {(createMutation.isPending || updateMutation.isPending) ? "جاري الحفظ..." : "💾 حفظ"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function IncomePage() {
  const { data: incomes = [] } = useIncomes();
  const { data: sources = [] } = useIncomeSources();
  const deleteMutation = useDeleteIncome();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [filterSource, setFilterSource] = useState("all");
  const [filterRecurrence, setFilterRecurrence] = useState("all");
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const now = new Date();

  const stats = useMemo(() => {
    const today = incomes.filter(i => isSameDay(parseISO(i.date), now)).reduce((s, i) => s + i.amount, 0);
    const week = incomes.filter(i => isSameWeek(parseISO(i.date), now)).reduce((s, i) => s + i.amount, 0);
    const month = incomes.filter(i => isSameMonth(parseISO(i.date), now)).reduce((s, i) => s + i.amount, 0);
    const total = incomes.reduce((s, i) => s + i.amount, 0);
    const recurring = incomes.filter(i => i.recurrence !== 'once').length;
    return { today, week, month, total, recurring };
  }, [incomes]);

  // Pie chart data by source
  const pieData = useMemo(() => {
    const monthIncomes = incomes.filter(i => isSameMonth(parseISO(i.date), now));
    const grouped: Record<string, number> = {};
    monthIncomes.forEach(i => { grouped[i.sourceId] = (grouped[i.sourceId] || 0) + i.amount; });
    return Object.entries(grouped).map(([sid, amount]) => {
      const src = sources.find(s => s.id === sid);
      return { name: src?.name || 'أخرى', value: amount, color: src?.color || 'bg-slate-500' };
    }).sort((a, b) => b.value - a.value);
  }, [incomes, sources]);

  // Bar chart: income vs expenses per day in the month
  const barData = useMemo(() => {
    const days = eachDayOfInterval({ start: startOfMonth(now), end: endOfMonth(now) });
    return days.map(d => {
      const dayStr = format(d, 'yyyy-MM-dd');
      const dayIncome = incomes.filter(i => i.date === dayStr).reduce((s, i) => s + i.amount, 0);
      return { day: format(d, 'd', { locale: ar }), income: dayIncome };
    });
  }, [incomes]);

  // Line chart: monthly totals (last 6 months)
  const monthlyTrend = useMemo(() => {
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthIncome = incomes.filter(inc => isSameMonth(parseISO(inc.date), d)).reduce((s, inc) => s + inc.amount, 0);
      result.push({ month: format(d, 'MMM', { locale: ar }), amount: monthIncome });
    }
    return result;
  }, [incomes]);

  const filtered = useMemo(() => {
    return incomes.filter(i => {
      if (filterSource !== 'all' && i.sourceId !== filterSource) return false;
      if (filterRecurrence !== 'all' && i.recurrence !== filterRecurrence) return false;
      if (search) {
        const src = sources.find(s => s.id === i.sourceId);
        const text = `${src?.name || ''} ${i.note}`.toLowerCase();
        if (!text.includes(search.toLowerCase())) return false;
      }
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [incomes, filterSource, filterRecurrence, search, sources]);

  // Group by date
  const grouped = useMemo(() => {
    const groups: Record<string, Income[]> = {};
    filtered.forEach(i => {
      const d = i.date;
      if (!groups[d]) groups[d] = [];
      groups[d].push(i);
    });
    return Object.entries(groups).sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime());
  }, [filtered]);

  const getDateLabel = (dateStr: string) => {
    const d = parseISO(dateStr);
    if (isSameDay(d, now)) return "اليوم";
    const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
    if (isSameDay(d, yesterday)) return "أمس";
    return format(d, 'EEEE، d MMMM yyyy', { locale: ar });
  };

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id);
    toast({ title: "🗑️ تم الحذف", description: "تم حذف الدخل" });
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">إدارة الدخل</h1>
          <p className="text-muted-foreground mt-1">تتبع مصادر دخلك وحلّل توزيعها</p>
        </div>
        <Button onClick={() => { setEditingIncome(null); setDialogOpen(true); }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20 rounded-xl gap-2 font-bold">
          <Plus className="w-5 h-5" /> إضافة دخل
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "دخل اليوم", value: stats.today, icon: <Clock className="w-5 h-5" />, gradient: "from-emerald-500 to-teal-600", delay: 0 },
          { label: "دخل الأسبوع", value: stats.week, icon: <Calendar className="w-5 h-5" />, gradient: "from-blue-500 to-indigo-600", delay: 1 },
          { label: "دخل الشهر", value: stats.month, icon: <TrendingUp className="w-5 h-5" />, gradient: "from-violet-500 to-purple-600", delay: 2 },
          { label: "إجمالي الدخل", value: stats.total, icon: <Wallet className="w-5 h-5" />, gradient: "from-amber-500 to-orange-600", delay: 3 },
        ].map((s, i) => (
          <motion.div key={i} custom={s.delay} variants={cardVariants} initial="hidden" animate="visible">
            <Card className={`bg-gradient-to-br ${s.gradient} border-0 text-white shadow-lg overflow-hidden relative`}>
              <div className="absolute inset-0 opacity-10">
                <div className="absolute -top-4 -left-4 w-20 h-20 rounded-full bg-white/30" />
                <div className="absolute -bottom-2 -right-2 w-16 h-16 rounded-full bg-white/20" />
              </div>
              <CardContent className="p-4 relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-white/80 text-xs font-medium">{s.label}</p>
                  <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">{s.icon}</div>
                </div>
                <div className="text-xl font-bold">
                  <AnimatedNumber value={s.value} formatFn={formatTND} />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend */}
        <motion.div custom={0} variants={cardVariants} initial="hidden" animate="visible" className="lg:col-span-2">
          <Card className="shadow-sm border-border/50 h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="w-5 h-5 text-emerald-500" /> تطور الدخل الشهري (آخر 6 أشهر)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrend} margin={{ top: 5, right: 5, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `${v}`} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      formatter={(v: number) => [formatTND(v), 'الدخل']}
                    />
                    <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 5 }} activeDot={{ r: 7 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Pie by Source */}
        <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible">
          <Card className="shadow-sm border-border/50 h-full">
            <CardHeader>
              <CardTitle className="text-base">توزيع مصادر الدخل</CardTitle>
            </CardHeader>
            <CardContent>
              {pieData.length > 0 ? (
                <>
                  <div className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                          {pieData.map((entry, idx) => (
                            <Cell key={idx} fill={COLOR_HEX[entry.color] || '#64748b'} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v: number) => formatTND(v)} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-1.5 mt-2">
                    {pieData.slice(0, 4).map((d, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLOR_HEX[d.color] || '#64748b' }} />
                          <span className="text-muted-foreground">{d.name}</span>
                        </div>
                        <span className="font-semibold text-foreground">{formatTND(d.value)}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-44 flex items-center justify-center text-muted-foreground text-sm">
                  لا توجد بيانات لهذا الشهر
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recurring Income summary */}
      {stats.recurring > 0 && (
        <motion.div custom={2} variants={cardVariants} initial="hidden" animate="visible">
          <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-900/10 dark:border-emerald-900/30 shadow-sm">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-md flex-shrink-0">
                <RefreshCw className="w-6 h-6" />
              </div>
              <div>
                <p className="font-bold text-foreground">دخل متكرر نشط: {stats.recurring} مصدر</p>
                <p className="text-sm text-muted-foreground">لديك مصادر دخل متكررة مسجّلة — تأكد من تحديثها كل فترة</p>
              </div>
              <Badge className="mr-auto bg-emerald-500 text-white">نشط</Badge>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Filters & Search */}
      <Card className="shadow-sm border-border/50">
        <CardContent className="p-4 space-y-3">
          <div className="flex gap-3 items-center">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input placeholder="بحث في الدخل..." value={search} onChange={e => setSearch(e.target.value)} className="pr-9" />
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowFilters(v => !v)} className="gap-2 shrink-0">
              <Filter className="w-4 h-4" /> تصفية
              <ChevronDown className={cn("w-3 h-3 transition-transform", showFilters && "rotate-180")} />
            </Button>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-2 gap-3 overflow-hidden">
                <div>
                  <Label className="text-xs mb-1 block">المصدر</Label>
                  <Select value={filterSource} onValueChange={setFilterSource}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">كل المصادر</SelectItem>
                      {sources.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs mb-1 block">التكرار</Label>
                  <Select value={filterRecurrence} onValueChange={setFilterRecurrence}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">الكل</SelectItem>
                      {RECURRENCE_OPTIONS.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Income List grouped by date */}
      <div className="space-y-4">
        {grouped.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <div className="text-6xl mb-4">💰</div>
            <p className="text-xl font-bold text-foreground mb-2">لا توجد إيرادات مسجّلة</p>
            <p className="text-muted-foreground mb-6">ابدأ بإضافة مصادر دخلك لتتبّع وضعك المالي</p>
            <Button onClick={() => { setEditingIncome(null); setDialogOpen(true); }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
              <Plus className="w-4 h-4" /> إضافة دخل أول
            </Button>
          </motion.div>
        ) : (
          grouped.map(([dateStr, dayIncomes]) => (
            <div key={dateStr}>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-sm font-bold text-muted-foreground">{getDateLabel(dateStr)}</span>
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-full">
                  +{formatTND(dayIncomes.reduce((s, i) => s + i.amount, 0))}
                </span>
              </div>
              <Card className="shadow-sm border-border/50 overflow-hidden">
                <CardContent className="p-0">
                  {dayIncomes.map((income, idx) => {
                    const source = sources.find(s => s.id === income.sourceId);
                    return (
                      <motion.div key={income.id} custom={idx} variants={listVariants} initial="hidden" animate="visible"
                        className={cn(
                          "flex items-center gap-4 p-4 transition-colors hover:bg-muted/30 group",
                          idx < dayIncomes.length - 1 && "border-b border-border/50"
                        )}>
                        {/* Icon */}
                        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-sm flex-shrink-0", source?.color || 'bg-slate-500')}>
                          <IconRenderer name={source?.icon || 'CircleDollarSign'} className="w-6 h-6" />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-foreground">{source?.name || 'دخل'}</p>
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                              {RECURRENCE_LABELS[income.recurrence]}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                            <p className="text-xs text-muted-foreground">{formatDate(income.date)}</p>
                            {income.note && <><span className="text-muted-foreground/50">•</span><p className="text-xs text-muted-foreground truncate max-w-[120px]">{income.note}</p></>}
                            <span className="text-muted-foreground/50">•</span>
                            <p className="text-xs text-muted-foreground">
                              {PAYMENT_METHODS.find(p => p.value === income.paymentMethod)?.icon}{' '}
                              {PAYMENT_METHODS.find(p => p.value === income.paymentMethod)?.label}
                            </p>
                          </div>
                        </div>

                        {/* Amount */}
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-right">
                            <p className="font-bold text-lg text-emerald-600">+{formatTND(income.amount)}</p>
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600"
                              onClick={() => { setEditingIncome(income); setDialogOpen(true); }}>
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-red-50 hover:text-red-500"
                              onClick={() => handleDelete(income.id)}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          ))
        )}
      </div>

      <IncomeFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        income={editingIncome}
        onClose={() => { setDialogOpen(false); setEditingIncome(null); }}
      />
    </div>
  );
}

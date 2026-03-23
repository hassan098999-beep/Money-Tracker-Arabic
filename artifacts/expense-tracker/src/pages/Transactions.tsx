import { useState, useMemo } from "react";
import { useExpenses, useCategories, useDeleteExpense } from "@/hooks/use-finance";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatTND, formatDate, getPaymentMethodLabel } from "@/lib/format";
import { IconRenderer } from "@/components/ui/IconRenderer";
import { Edit2, Trash2, Search as SearchIcon, SlidersHorizontal, Ghost, Plus, TrendingDown, Calendar, CalendarDays, CalendarRange, ChevronDown, X } from "lucide-react";
import { ExpenseFormDialog } from "@/components/ExpenseFormDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Expense } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO, isToday, isYesterday, isSameWeek, isSameMonth, startOfMonth, endOfMonth } from "date-fns";
import { ar } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type QuickFilter = "all" | "today" | "week" | "month";

const QUICK_FILTERS: { id: QuickFilter; label: string; icon: React.ReactNode }[] = [
  { id: "all", label: "الكل", icon: <CalendarRange className="w-3.5 h-3.5" /> },
  { id: "today", label: "اليوم", icon: <Calendar className="w-3.5 h-3.5" /> },
  { id: "week", label: "الأسبوع", icon: <CalendarDays className="w-3.5 h-3.5" /> },
  { id: "month", label: "الشهر", icon: <TrendingDown className="w-3.5 h-3.5" /> },
];

export default function Transactions() {
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();
  const deleteMutation = useDeleteExpense();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [quickFilter, setQuickFilter] = useState<QuickFilter>("all");
  const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const now = new Date();

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter(e => {
        const d = parseISO(e.date);
        if (quickFilter === "today" && !isToday(d)) return false;
        if (quickFilter === "week" && !isSameWeek(d, now)) return false;
        if (quickFilter === "month" && !isSameMonth(d, now)) return false;
        if (filterCategory !== "all" && e.categoryId !== filterCategory) return false;
        if (searchTerm) {
          const cat = categories.find(c => c.id === e.categoryId);
          const text = `${cat?.name || ""} ${e.note || ""}`.toLowerCase();
          if (!text.includes(searchTerm.toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const diff = new Date(b.date).getTime() - new Date(a.date).getTime();
        return sortOrder === "desc" ? diff : -diff;
      });
  }, [expenses, quickFilter, filterCategory, searchTerm, sortOrder, categories]);

  const totalFiltered = filteredExpenses.reduce((s, e) => s + e.amount, 0);
  const activeFilters = (quickFilter !== "all" ? 1 : 0) + (filterCategory !== "all" ? 1 : 0) + (searchTerm ? 1 : 0);

  // Group by date
  const grouped = useMemo(() => {
    const groups: Record<string, Expense[]> = {};
    filteredExpenses.forEach(e => {
      const d = parseISO(e.date);
      const label = isToday(d) ? "اليوم" : isYesterday(d) ? "أمس" : format(d, "d MMMM yyyy", { locale: ar });
      if (!groups[label]) groups[label] = [];
      groups[label].push(e);
    });
    return Object.entries(groups);
  }, [filteredExpenses]);

  const resetFilters = () => { setQuickFilter("all"); setFilterCategory("all"); setSearchTerm(""); };

  return (
    <div className="space-y-5" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground title-underline">سجل المصاريف</h1>
          <p className="text-muted-foreground text-sm mt-1.5">
            {filteredExpenses.length} عملية — إجمالي <span className="font-bold text-foreground">{formatTND(totalFiltered)}</span>
          </p>
        </div>
        <ExpenseFormDialog>
          <Button className="bg-primary hover:bg-primary/90 text-white gap-2 rounded-xl shadow-md shadow-primary/20 font-bold text-sm h-9 px-4">
            <Plus className="w-4 h-4" /> مصروف جديد
          </Button>
        </ExpenseFormDialog>
      </div>

      {/* Quick filter chips */}
      <div className="flex items-center gap-2 flex-wrap">
        {QUICK_FILTERS.map(f => (
          <motion.button
            key={f.id}
            onClick={() => setQuickFilter(f.id)}
            whileTap={{ scale: 0.95 }}
            className={cn(
              "flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all duration-200",
              quickFilter === f.id
                ? "bg-primary text-white border-primary shadow-md shadow-primary/25"
                : "bg-card border-border/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
            )}
          >
            {f.icon} {f.label}
          </motion.button>
        ))}

        <div className="h-4 w-px bg-border/70 mx-1" />

        {/* Filters toggle */}
        <button
          onClick={() => setShowFilters(v => !v)}
          className={cn(
            "flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all duration-200 relative",
            showFilters || activeFilters > 0
              ? "bg-violet-50 dark:bg-violet-900/20 border-violet-300 dark:border-violet-700 text-violet-700 dark:text-violet-400"
              : "bg-card border-border/70 text-muted-foreground hover:border-violet-300"
          )}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          تصفية متقدمة
          {activeFilters > 0 && (
            <span className="w-4 h-4 rounded-full bg-violet-500 text-white text-[9px] flex items-center justify-center font-black">
              {activeFilters}
            </span>
          )}
          <ChevronDown className={cn("w-3 h-3 transition-transform", showFilters && "rotate-180")} />
        </button>

        {/* Reset */}
        <AnimatePresence>
          {activeFilters > 0 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={resetFilters}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-bold border border-red-200 dark:border-red-900 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <X className="w-3 h-3" /> مسح
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Advanced filters panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <Card className="border-border/50 shadow-sm">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Search */}
                  <div className="relative flex-1">
                    <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input
                      placeholder="بحث في الفئة أو الملاحظة..."
                      className="pr-9 h-10 rounded-xl bg-muted/40 border-border/50"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <button className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setSearchTerm("")}>
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Category filter */}
                  <Select value={filterCategory} onValueChange={setFilterCategory}>
                    <SelectTrigger className="w-full sm:w-44 h-10 rounded-xl bg-muted/40 border-border/50">
                      <SelectValue placeholder="كل الفئات" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="all">كل الفئات</SelectItem>
                      {categories.map(c => (
                        <SelectItem key={c.id} value={c.id}>
                          <span className="flex items-center gap-2">{c.name}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Sort */}
                  <Select value={sortOrder} onValueChange={v => setSortOrder(v as "asc" | "desc")}>
                    <SelectTrigger className="w-full sm:w-40 h-10 rounded-xl bg-muted/40 border-border/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="desc">الأحدث أولاً</SelectItem>
                      <SelectItem value="asc">الأقدم أولاً</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transactions list */}
      <AnimatePresence mode="wait">
        {filteredExpenses.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 bg-muted/60 rounded-full flex items-center justify-center mx-auto mb-4">
              <Ghost className="w-10 h-10 text-muted-foreground/40" />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-1">لا توجد عمليات</h3>
            <p className="text-muted-foreground text-sm mb-5">
              {activeFilters > 0 ? "جرّب تغيير عوامل التصفية" : "أضف مصروفك الأول الآن"}
            </p>
            {activeFilters > 0 ? (
              <Button variant="outline" onClick={resetFilters} className="rounded-xl gap-2">
                <X className="w-4 h-4" /> مسح الفلاتر
              </Button>
            ) : (
              <ExpenseFormDialog>
                <Button className="bg-primary text-white rounded-xl gap-2">
                  <Plus className="w-4 h-4" /> إضافة مصروف
                </Button>
              </ExpenseFormDialog>
            )}
          </motion.div>
        ) : (
          <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {grouped.map(([dateLabel, dateExpenses], gIdx) => (
              <motion.div
                key={dateLabel}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: gIdx * 0.06 }}
              >
                {/* Date header */}
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-bold text-muted-foreground">{dateLabel}</span>
                  <div className="flex-1 h-px bg-border/60" />
                  <Badge variant="secondary" className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted/80">
                    {formatTND(dateExpenses.reduce((s, e) => s + e.amount, 0))}
                  </Badge>
                </div>

                {/* Expense cards */}
                <Card className="shadow-sm border-border/50 overflow-hidden">
                  <CardContent className="p-0">
                    {dateExpenses.map((expense, idx) => {
                      const category = categories.find(c => c.id === expense.categoryId);
                      return (
                        <motion.div
                          key={expense.id}
                          initial={{ opacity: 0, x: 16 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -40, height: 0 }}
                          transition={{ delay: idx * 0.04 }}
                          className={cn(
                            "flex items-center gap-3 px-4 py-3.5 transition-all group transaction-row",
                            idx < dateExpenses.length - 1 && "border-b border-border/40"
                          )}
                        >
                          {/* Color accent left border */}
                          <div className={cn("absolute right-0 top-3 bottom-3 w-0.5 rounded-l opacity-60", category?.color)} />

                          {/* Category icon */}
                          <div className={cn(
                            "w-11 h-11 rounded-2xl flex items-center justify-center text-white flex-shrink-0 shadow-sm group-hover:scale-110 transition-transform duration-200",
                            category?.color || "bg-slate-500"
                          )}>
                            <IconRenderer name={category?.icon || "HelpCircle"} className="w-5 h-5" />
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-bold text-sm text-foreground">{category?.name || "مصروف"}</p>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                                {getPaymentMethodLabel(expense.paymentMethod)}
                              </span>
                            </div>
                            {expense.note && (
                              <p className="text-xs text-muted-foreground truncate mt-0.5">{expense.note}</p>
                            )}
                          </div>

                          {/* Amount */}
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <p className={cn(
                              "font-black text-base",
                              expense.amount > 100 ? "text-red-500" :
                              expense.amount > 50  ? "text-orange-500" : "text-foreground"
                            )}>
                              {formatTND(expense.amount)}
                            </p>

                            {/* Actions */}
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                              <Button
                                variant="ghost" size="icon"
                                className="h-8 w-8 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20"
                                onClick={() => { setExpenseToEdit(expense); setIsEditDialogOpen(true); }}
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost" size="icon"
                                    className="h-8 w-8 rounded-lg hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rounded-2xl border-border text-right" dir="rtl">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      سيتم حذف "{category?.name}" بقيمة {formatTND(expense.amount)} نهائياً.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter className="flex-row-reverse gap-2">
                                    <AlertDialogCancel className="rounded-xl">إلغاء</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteMutation.mutate(expense.id)}
                                      className="bg-destructive text-white rounded-xl"
                                    >
                                      حذف
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <ExpenseFormDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        expense={expenseToEdit}
      />
    </div>
  );
}

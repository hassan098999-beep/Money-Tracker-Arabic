import { useState } from "react";
import { useExpenses, useCategories, useDeleteExpense } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatTND, formatDate, getPaymentMethodLabel } from "@/lib/format";
import { IconRenderer } from "@/components/ui/IconRenderer";
import { Edit2, Trash2, Search as SearchIcon, Filter, Ghost } from "lucide-react";
import { ExpenseFormDialog } from "@/components/ExpenseFormDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Expense } from "@/lib/types";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO, isToday, isYesterday } from "date-fns";
import { ar } from "date-fns/locale";

export default function Transactions() {
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();
  const deleteMutation = useDeleteExpense();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [expenseToEdit, setExpenseToEdit] = useState<Expense | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const filteredExpenses = expenses
    .filter(e => {
      if (filterCategory !== "all" && e.categoryId !== filterCategory) return false;
      if (searchTerm && !e.note.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Group by date
  const groupedTransactions: Record<string, Expense[]> = {};
  filteredExpenses.forEach(e => {
    const d = parseISO(e.date);
    let label = "";
    if (isToday(d)) {
      label = "اليوم";
    } else if (isYesterday(d)) {
      label = "أمس";
    } else {
      label = format(d, 'd MMMM yyyy', { locale: ar });
    }
    if (!groupedTransactions[label]) groupedTransactions[label] = [];
    groupedTransactions[label].push(e);
  });

  const handleEdit = (expense: Expense) => {
    setExpenseToEdit(expense);
    setIsEditDialogOpen(true);
  };

  const getAmountColor = (amount: number) => {
    if (amount > 100) return "text-red-500 font-bold";
    if (amount > 50) return "text-orange-500 font-semibold";
    return "text-emerald-500 font-semibold";
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">سجل العمليات</h1>
          <p className="text-muted-foreground mt-1">تتبع كل مصاريفك السابقة</p>
        </div>
      </div>

      <Card className="border-border/50 shadow-sm bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-4 border-b border-border/50">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input 
                placeholder="ابحث في الملاحظات..." 
                className="pr-10 py-5 rounded-xl bg-muted/50 border-none shadow-inner"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="bg-primary/10 p-2.5 rounded-xl">
                <Filter className="w-5 h-5 text-primary" />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-[180px] py-5 rounded-xl bg-muted/50 border-none">
                  <SelectValue placeholder="كل الفئات" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-xl">
                  <SelectItem value="all">كل الفئات</SelectItem>
                  {categories.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredExpenses.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center">
                <Ghost className="w-12 h-12 text-muted-foreground opacity-50" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">لا توجد عمليات</h3>
                <p className="text-muted-foreground text-sm">جرب تغيير عوامل التصفية أو أضف مصروفاً جديداً.</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {Object.entries(groupedTransactions).map(([dateLabel, dateExpenses]) => (
                <div key={dateLabel} className="bg-card">
                  <div className="sticky top-[64px] z-10 bg-muted/80 backdrop-blur-md px-4 py-2 text-sm font-bold text-foreground border-y border-border/50 shadow-sm flex items-center justify-between">
                    <span>{dateLabel}</span>
                    <span className="text-xs font-medium text-muted-foreground bg-background px-2 py-1 rounded-md">
                      {formatTND(dateExpenses.reduce((s, e) => s + e.amount, 0))}
                    </span>
                  </div>
                  <div className="divide-y divide-border/20">
                    <AnimatePresence>
                      {dateExpenses.map((expense, idx) => {
                        const category = categories.find(c => c.id === expense.categoryId);
                        return (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -50 }}
                            transition={{ delay: idx * 0.05 }}
                            key={expense.id} 
                            className="px-4 py-4 grid grid-cols-12 gap-4 items-center hover:bg-muted/30 transition-colors group relative overflow-hidden"
                          >
                            {/* Swipe hint */}
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-destructive opacity-0 group-hover:opacity-10 transition-opacity" />

                            <div className="col-span-6 md:col-span-5 flex items-center gap-3">
                              <div className={`w-12 h-12 rounded-2xl ${category?.color || 'bg-gray-500'} flex items-center justify-center text-white flex-shrink-0 shadow-md transform group-hover:rotate-6 transition-transform`}>
                                <IconRenderer name={category?.icon || 'HelpCircle'} className="w-6 h-6" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-foreground text-base truncate">{category?.name}</p>
                                <p className="text-sm text-muted-foreground truncate">{expense.note || 'بدون ملاحظة'}</p>
                              </div>
                            </div>

                            <div className="col-span-3 md:col-span-2 hidden md:flex items-center">
                              <span className="bg-secondary text-secondary-foreground text-xs font-medium px-2.5 py-1 rounded-lg">
                                {getPaymentMethodLabel(expense.paymentMethod)}
                              </span>
                            </div>

                            <div className="col-span-3 md:col-span-3 text-left">
                              <p className={`text-lg ${getAmountColor(expense.amount)}`}>
                                {formatTND(expense.amount)}
                              </p>
                            </div>

                            <div className="col-span-3 md:col-span-2 flex justify-end gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button variant="ghost" size="icon" className="w-9 h-9 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-xl" onClick={() => handleEdit(expense)}>
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="w-9 h-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl">
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rtl text-right border-border bg-card rounded-2xl">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="text-xl">هل أنت متأكد من الحذف؟</AlertDialogTitle>
                                    <AlertDialogDescription className="text-base">
                                      سيتم حذف المصروف "{category?.name}" بقيمة {formatTND(expense.amount)} نهائياً.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter className="flex-row-reverse sm:flex-row-reverse justify-start gap-2 pt-4">
                                    <AlertDialogCancel className="rounded-xl">إلغاء</AlertDialogCancel>
                                    <AlertDialogAction 
                                      onClick={() => deleteMutation.mutate(expense.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-bold rounded-xl"
                                    >
                                      حذف
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ExpenseFormDialog 
        open={isEditDialogOpen} 
        onOpenChange={setIsEditDialogOpen} 
        expense={expenseToEdit} 
      />
    </div>
  );
}

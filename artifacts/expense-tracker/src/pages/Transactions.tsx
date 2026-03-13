import { useState } from "react";
import { useExpenses, useCategories, useDeleteExpense } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatTND, formatDate, getPaymentMethodLabel } from "@/lib/format";
import { IconRenderer } from "@/components/ui/IconRenderer";
import { Edit2, Trash2, Search as SearchIcon, Filter } from "lucide-react";
import { ExpenseFormDialog } from "@/components/ExpenseFormDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Expense } from "@/lib/types";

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

  const handleEdit = (expense: Expense) => {
    setExpenseToEdit(expense);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">سجل العمليات</h1>
          <p className="text-muted-foreground mt-1">تتبع كل مصاريفك السابقة</p>
        </div>
      </div>

      <Card className="border-border/50 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <SearchIcon className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="ابحث في الملاحظات..." 
                className="pr-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="كل الفئات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل الفئات</SelectItem>
                  {categories.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border overflow-hidden">
            <div className="bg-muted px-4 py-3 grid grid-cols-12 gap-4 text-sm font-semibold text-muted-foreground">
              <div className="col-span-5 md:col-span-4">الفئة والملاحظة</div>
              <div className="col-span-4 md:col-span-3 hidden md:block">التاريخ</div>
              <div className="col-span-3 md:col-span-2 hidden md:block">طريقة الدفع</div>
              <div className="col-span-4 md:col-span-2 text-left">المبلغ</div>
              <div className="col-span-3 md:col-span-1 text-center">إجراء</div>
            </div>
            
            <div className="divide-y">
              {filteredExpenses.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">لا توجد نتائج مطابقة لبحثك</div>
              ) : (
                filteredExpenses.map(expense => {
                  const category = categories.find(c => c.id === expense.categoryId);
                  return (
                    <div key={expense.id} className="px-4 py-4 grid grid-cols-12 gap-4 items-center hover:bg-muted/30 transition-colors">
                      <div className="col-span-5 md:col-span-4 flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full ${category?.color || 'bg-gray-500'} flex items-center justify-center text-white flex-shrink-0`}>
                          <IconRenderer name={category?.icon || 'HelpCircle'} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground truncate">{category?.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{expense.note || '-'}</p>
                          {/* Mobile view date */}
                          <p className="text-xs text-muted-foreground md:hidden mt-1">{formatDate(expense.date)}</p>
                        </div>
                      </div>
                      <div className="col-span-4 md:col-span-3 hidden md:block text-sm">
                        {formatDate(expense.date)}
                      </div>
                      <div className="col-span-3 md:col-span-2 hidden md:block">
                        <span className="bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded-md">
                          {getPaymentMethodLabel(expense.paymentMethod)}
                        </span>
                      </div>
                      <div className="col-span-4 md:col-span-2 text-left font-bold text-foreground">
                        {formatTND(expense.amount)}
                      </div>
                      <div className="col-span-3 md:col-span-1 flex justify-center gap-1">
                        <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-primary" onClick={() => handleEdit(expense)}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-destructive">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rtl text-right">
                            <AlertDialogHeader>
                              <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                              <AlertDialogDescription>
                                سيتم حذف هذا المصروف نهائياً. لا يمكن التراجع عن هذا الإجراء.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="flex-row-reverse sm:flex-row-reverse justify-start gap-2">
                              <AlertDialogCancel>إلغاء</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => deleteMutation.mutate(expense.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                حذف
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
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

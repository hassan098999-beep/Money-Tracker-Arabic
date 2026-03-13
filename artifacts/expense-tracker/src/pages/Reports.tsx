import { useState } from "react";
import { useExpenses, useCategories } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileText, Download, FileSpreadsheet } from "lucide-react";
import { formatTND, formatDate, getPaymentMethodLabel } from "@/lib/format";
import * as XLSX from "xlsx";
import { format, subDays, startOfMonth, endOfMonth } from "date-fns";

export default function Reports() {
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();

  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));

  const filteredExpenses = expenses.filter(e => {
    return e.date >= startDate && e.date <= endDate;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const handleExportExcel = () => {
    const dataForExcel = filteredExpenses.map(e => ({
      'التاريخ': formatDate(e.date),
      'الفئة': categories.find(c => c.id === e.categoryId)?.name || 'غير معروف',
      'المبلغ (د.ت)': e.amount,
      'طريقة الدفع': getPaymentMethodLabel(e.paymentMethod),
      'ملاحظة': e.note
    }));

    const ws = XLSX.utils.json_to_sheet(dataForExcel);
    // Setting RTL in Excel requires advanced options, but simple json_to_sheet is sufficient for data
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "المصاريف");
    XLSX.writeFile(wb, `تقرير-مصاريف-${startDate}-الى-${endDate}.xlsx`);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-foreground">التقارير</h1>
          <p className="text-muted-foreground mt-1">تصدير وطباعة تقارير المصاريف</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrintPDF} className="gap-2 bg-card">
            <FileText className="w-4 h-4" />
            طباعة PDF
          </Button>
          <Button onClick={handleExportExcel} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
            <FileSpreadsheet className="w-4 h-4" />
            تصدير Excel
          </Button>
        </div>
      </div>

      <Card className="border-border/50 print:border-none print:shadow-none">
        <CardHeader className="print:hidden">
          <CardTitle>تحديد فترة التقرير</CardTitle>
          <CardDescription>اختر التواريخ لعرض وتصدير البيانات</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end mb-8 print:hidden bg-muted/30 p-4 rounded-xl border border-border">
            <div className="space-y-2 flex-1 min-w-[200px]">
              <label className="text-sm font-medium">من تاريخ</label>
              <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2 flex-1 min-w-[200px]">
              <label className="text-sm font-medium">إلى تاريخ</label>
              <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => {
                const today = format(new Date(), 'yyyy-MM-dd');
                setStartDate(format(subDays(new Date(), 7), 'yyyy-MM-dd'));
                setEndDate(today);
              }}>آخر أسبوع</Button>
              <Button variant="secondary" onClick={() => {
                setStartDate(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
                setEndDate(format(endOfMonth(new Date()), 'yyyy-MM-dd'));
              }}>هذا الشهر</Button>
            </div>
          </div>

          <div className="print:block">
            <div className="hidden print:block text-center mb-8">
              <h2 className="text-2xl font-bold">تقرير المصاريف الشخصية</h2>
              <p className="text-muted-foreground mt-2">الفترة من {formatDate(startDate)} إلى {formatDate(endDate)}</p>
            </div>

            <div className="bg-primary/10 p-4 rounded-lg mb-6 flex justify-between items-center border border-primary/20">
              <span className="font-semibold text-primary">إجمالي المصاريف للفترة المحددة:</span>
              <span className="text-2xl font-bold text-primary">{formatTND(total)}</span>
            </div>

            <div className="border rounded-md overflow-hidden">
              <table className="w-full text-sm text-right">
                <thead className="bg-muted text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">التاريخ</th>
                    <th className="px-4 py-3 font-semibold">الفئة</th>
                    <th className="px-4 py-3 font-semibold">طريقة الدفع</th>
                    <th className="px-4 py-3 font-semibold">الملاحظة</th>
                    <th className="px-4 py-3 font-semibold">المبلغ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                        لا توجد بيانات لهذه الفترة
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map(expense => (
                      <tr key={expense.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3">{formatDate(expense.date)}</td>
                        <td className="px-4 py-3">
                          {categories.find(c => c.id === expense.categoryId)?.name || '-'}
                        </td>
                        <td className="px-4 py-3">{getPaymentMethodLabel(expense.paymentMethod)}</td>
                        <td className="px-4 py-3 text-muted-foreground">{expense.note || '-'}</td>
                        <td className="px-4 py-3 font-medium text-foreground">{formatTND(expense.amount)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

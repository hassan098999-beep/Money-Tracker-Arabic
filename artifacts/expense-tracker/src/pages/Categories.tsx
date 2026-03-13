import { useState } from "react";
import { useCategories, useExpenses, useCreateCategory, useUpdateCategory, useDeleteCategory } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { IconRenderer } from "@/components/ui/IconRenderer";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { formatTND } from "@/lib/format";
import { Category } from "@/lib/types";

const AVAILABLE_COLORS = [
  "bg-red-500", "bg-orange-500", "bg-amber-500", "bg-yellow-500", 
  "bg-lime-500", "bg-emerald-500", "bg-teal-500", "bg-cyan-500", 
  "bg-blue-500", "bg-indigo-500", "bg-violet-500", "bg-purple-500", 
  "bg-fuchsia-500", "bg-pink-500", "bg-rose-500", "bg-slate-500"
];

const AVAILABLE_ICONS = [
  "Utensils", "Coffee", "Car", "Home", "Receipt", "Gamepad2", "Activity", "Package",
  "ShoppingCart", "Gift", "Plane", "Book", "Music", "Smartphone", "Heart", "Briefcase"
];

export default function Categories() {
  const { data: categories = [] } = useCategories();
  const { data: expenses = [] } = useExpenses();
  
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(AVAILABLE_ICONS[0]);
  const [color, setColor] = useState(AVAILABLE_COLORS[0]);

  const handleOpenDialog = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setName(category.name);
      setIcon(category.icon);
      setColor(category.color);
    } else {
      setEditingCategory(null);
      setName("");
      setIcon(AVAILABLE_ICONS[0]);
      setColor(AVAILABLE_COLORS[0]);
    }
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!name) return;
    
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory.id, name, icon, color }, {
        onSuccess: () => setIsDialogOpen(false)
      });
    } else {
      createMutation.mutate({ name, icon, color }, {
        onSuccess: () => setIsDialogOpen(false)
      });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">إدارة الفئات</h1>
          <p className="text-muted-foreground mt-1">تنظيم وتصنيف مصاريفك</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 rounded-xl gap-2 font-bold">
          <Plus className="w-5 h-5" />
          إضافة فئة
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map(category => {
          const categoryExpenses = expenses.filter(e => e.categoryId === category.id);
          const totalSpent = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);

          return (
            <Card key={category.id} className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-all group">
              <div className={`h-2 w-full ${category.color}`} />
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className={`w-12 h-12 rounded-xl ${category.color} flex items-center justify-center text-white shadow-sm`}>
                    <IconRenderer name={category.icon} className="w-6 h-6" />
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenDialog(category)}>
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-destructive" onClick={() => deleteMutation.mutate(category.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <CardTitle className="mt-4 text-xl">{category.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">إجمالي الصرف</div>
                <div className="text-lg font-bold text-foreground">{formatTND(totalSpent)}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rtl text-right border-border">
          <DialogHeader>
            <DialogTitle>{editingCategory ? "تعديل فئة" : "إنشاء فئة جديدة"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 mt-4">
            <div className="space-y-2">
              <Label>اسم الفئة</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: تسوق" />
            </div>
            
            <div className="space-y-2">
              <Label>اللون</Label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_COLORS.map(c => (
                  <button 
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full ${c} ${color === c ? 'ring-2 ring-offset-2 ring-primary scale-110' : 'opacity-80 hover:opacity-100'} transition-all`}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>الأيقونة</Label>
              <div className="grid grid-cols-8 gap-2 max-h-[150px] overflow-y-auto p-2 border rounded-md">
                {AVAILABLE_ICONS.map(i => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIcon(i)}
                    className={`p-2 flex items-center justify-center rounded-md hover:bg-muted ${icon === i ? 'bg-primary/20 text-primary ring-1 ring-primary' : 'text-muted-foreground'}`}
                  >
                    <IconRenderer name={i} className="w-5 h-5" />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="mt-6 gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button>
            <Button onClick={handleSave} className="bg-primary text-primary-foreground">{editingCategory ? "حفظ التعديلات" : "إنشاء"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

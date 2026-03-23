import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, ArrowUpCircle, ArrowDownCircle, PieChart, Target,
  Tags, FileText, Search, Plus, TrendingUp, Command, X,
  ChevronLeft, Keyboard, ArrowLeft
} from "lucide-react";
import { useExpenses, useCategories, useIncomes } from "@/hooks/use-finance";
import { formatTND } from "@/lib/format";
import { parseISO, isSameMonth } from "date-fns";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  iconBg: string;
  action: () => void;
  keywords?: string;
  shortcut?: string;
}

interface CommandPaletteProps {
  onOpenAddExpense: () => void;
  onOpenAddIncome: () => void;
}

export function CommandPalette({ onOpenAddExpense, onOpenAddIncome }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const [, navigate] = useLocation();
  const { data: expenses = [] } = useExpenses();
  const { data: categories = [] } = useCategories();
  const { data: incomes = [] } = useIncomes();

  const now = new Date();
  const monthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), now)).reduce((s, e) => s + e.amount, 0);
  const monthIncomes = incomes.filter(i => isSameMonth(parseISO(i.date), now)).reduce((s, i) => s + i.amount, 0);

  const close = useCallback(() => { setOpen(false); setQuery(""); setSelected(0); }, []);

  const COMMANDS: CommandItem[] = [
    {
      id: "add-expense", label: "إضافة مصروف جديد", description: "سجّل مصروفاً الآن",
      icon: <Plus className="w-4 h-4" />, iconBg: "bg-gradient-to-br from-orange-500 to-red-500",
      shortcut: "N", keywords: "اضف مصروف جديد",
      action: () => { close(); setTimeout(onOpenAddExpense, 100); },
    },
    {
      id: "add-income", label: "إضافة دخل جديد", description: "سجّل مصدر دخل",
      icon: <ArrowUpCircle className="w-4 h-4" />, iconBg: "bg-gradient-to-br from-emerald-500 to-teal-600",
      shortcut: "I", keywords: "اضف دخل جديد",
      action: () => { close(); setTimeout(onOpenAddIncome, 100); },
    },
    {
      id: "dashboard", label: "لوحة التحكم", description: "نظرة عامة على وضعك المالي",
      icon: <LayoutDashboard className="w-4 h-4" />, iconBg: "bg-gradient-to-br from-emerald-500 to-teal-600",
      keywords: "الرئيسية dashboard",
      action: () => { navigate("/"); close(); },
    },
    {
      id: "income", label: "إدارة الدخل", description: `هذا الشهر: ${formatTND(monthIncomes)}`,
      icon: <ArrowUpCircle className="w-4 h-4" />, iconBg: "bg-gradient-to-br from-blue-500 to-indigo-600",
      keywords: "الدخل income",
      action: () => { navigate("/income"); close(); },
    },
    {
      id: "transactions", label: "سجل المصاريف", description: `هذا الشهر: ${formatTND(monthExpenses)}`,
      icon: <ArrowDownCircle className="w-4 h-4" />, iconBg: "bg-gradient-to-br from-orange-500 to-red-500",
      keywords: "المصاريف transactions سجل",
      action: () => { navigate("/transactions"); close(); },
    },
    {
      id: "statistics", label: "الإحصائيات", description: "تحليل مرئي لمصاريفك",
      icon: <PieChart className="w-4 h-4" />, iconBg: "bg-gradient-to-br from-violet-500 to-purple-600",
      keywords: "احصاءات statistics charts",
      action: () => { navigate("/statistics"); close(); },
    },
    {
      id: "budget", label: "الميزانية", description: "ضبط ومتابعة ميزانية الشهر",
      icon: <Target className="w-4 h-4" />, iconBg: "bg-gradient-to-br from-amber-500 to-yellow-600",
      keywords: "ميزانية budget",
      action: () => { navigate("/budget"); close(); },
    },
    {
      id: "categories", label: "إدارة الفئات", description: "تخصيص تصنيفات المصاريف",
      icon: <Tags className="w-4 h-4" />, iconBg: "bg-gradient-to-br from-pink-500 to-rose-500",
      keywords: "فئات categories",
      action: () => { navigate("/categories"); close(); },
    },
    {
      id: "reports", label: "التقارير", description: "تصدير وعرض التقارير المالية",
      icon: <FileText className="w-4 h-4" />, iconBg: "bg-gradient-to-br from-cyan-500 to-sky-600",
      keywords: "تقارير reports export",
      action: () => { navigate("/reports"); close(); },
    },
    {
      id: "search", label: "البحث الذكي", description: "ابحث في كل معاملاتك",
      icon: <Search className="w-4 h-4" />, iconBg: "bg-gradient-to-br from-slate-500 to-gray-600",
      keywords: "بحث search find",
      action: () => { navigate("/search"); close(); },
    },
  ];

  // Also search expenses
  const expenseResults = query.length >= 2
    ? expenses
        .filter(e => {
          const cat = categories.find(c => c.id === e.categoryId);
          return (cat?.name || "").includes(query) || (e.note || "").includes(query);
        })
        .slice(0, 3)
        .map(e => {
          const cat = categories.find(c => c.id === e.categoryId);
          return {
            id: `expense-${e.id}`,
            label: cat?.name || "مصروف",
            description: `${formatTND(e.amount)} · ${e.date}${e.note ? ` · ${e.note}` : ""}`,
            icon: <TrendingUp className="w-4 h-4" />,
            iconBg: cat?.color || "bg-slate-500",
            action: () => { navigate("/transactions"); close(); },
          };
        })
    : [];

  const filtered = query
    ? COMMANDS.filter(c =>
        c.label.includes(query) ||
        (c.description || "").includes(query) ||
        (c.keywords || "").toLowerCase().includes(query.toLowerCase())
      )
    : COMMANDS;

  const allItems = [...filtered, ...expenseResults];

  // Keyboard handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Open palette
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(v => !v);
        return;
      }
      if (!open) {
        // Shortcut N → add expense (only when no input focused)
        const active = document.activeElement;
        const isTyping = active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement;
        if (!isTyping) {
          if (e.key === "n" || e.key === "N") { e.preventDefault(); onOpenAddExpense(); return; }
          if (e.key === "i" || e.key === "I") { e.preventDefault(); onOpenAddIncome(); return; }
          if (e.key === "/") { e.preventDefault(); navigate("/search"); return; }
        }
        return;
      }
      if (e.key === "Escape") { close(); return; }
      if (e.key === "ArrowDown") { e.preventDefault(); setSelected(v => Math.min(v + 1, allItems.length - 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setSelected(v => Math.max(v - 1, 0)); }
      if (e.key === "Enter" && allItems[selected]) { allItems[selected].action(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, allItems, selected, close, navigate, onOpenAddExpense, onOpenAddIncome]);

  useEffect(() => {
    if (open) { setTimeout(() => inputRef.current?.focus(), 50); setSelected(0); }
  }, [open]);

  useEffect(() => { setSelected(0); }, [query]);

  const SHORTCUTS = [
    { key: "Ctrl+K", desc: "فتح لوحة الأوامر" },
    { key: "N", desc: "إضافة مصروف" },
    { key: "I", desc: "إضافة دخل" },
    { key: "/", desc: "البحث" },
    { key: "↑↓", desc: "التنقل" },
    { key: "Enter", desc: "تأكيد" },
    { key: "Esc", desc: "إغلاق" },
  ];

  return (
    <>
      {/* Trigger button in header (slot) */}
      <button
        onClick={() => setOpen(true)}
        className="hidden sm:flex items-center gap-2 px-3 h-9 rounded-xl text-sm text-muted-foreground border border-border/60 hover:border-border hover:bg-muted/50 transition-all duration-200 group"
        style={{ minWidth: 180 }}
      >
        <Search className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="flex-1 text-right text-xs">بحث أو انتقل...</span>
        <kbd className="flex items-center gap-0.5 text-[9px] bg-muted border border-border/70 rounded px-1 py-0.5 font-mono group-hover:border-primary/30 transition-colors">
          <span>Ctrl</span><span>K</span>
        </kbd>
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={close}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-[12%] left-1/2 -translate-x-1/2 z-50 w-full max-w-lg"
              dir="rtl"
            >
              <div className="rounded-2xl shadow-2xl overflow-hidden"
                style={{
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  boxShadow: '0 25px 60px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(16,185,129,0.1)',
                }}>

                {/* Search input */}
                <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/60">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #10b981, #0d9488)' }}>
                    <Command className="w-4 h-4 text-white" />
                  </div>
                  <input
                    ref={inputRef}
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="ابحث أو انتقل إلى..."
                    className="flex-1 bg-transparent text-sm font-medium text-foreground placeholder:text-muted-foreground outline-none"
                    dir="rtl"
                  />
                  {query && (
                    <button onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <kbd className="text-[10px] bg-muted border border-border rounded px-1.5 py-0.5 text-muted-foreground font-mono hidden sm:block">Esc</kbd>
                </div>

                {/* Results */}
                <div className="max-h-80 overflow-y-auto py-2" style={{ scrollbarWidth: 'none' }}>
                  {allItems.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground text-sm">
                      <Search className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p>لا توجد نتائج لـ "{query}"</p>
                    </div>
                  ) : (
                    <div className="px-2 space-y-0.5">
                      {!query && (
                        <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider px-3 py-1.5">
                          الأوامر والتنقل
                        </p>
                      )}
                      {allItems.map((item, idx) => (
                        <motion.button
                          key={item.id}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.02 }}
                          onClick={item.action}
                          onMouseEnter={() => setSelected(idx)}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-100 text-right group",
                            selected === idx ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/50 border border-transparent"
                          )}
                        >
                          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-white flex-shrink-0 text-sm", item.iconBg)}>
                            {item.icon}
                          </div>
                          <div className="flex-1 min-w-0 text-right">
                            <p className={cn("text-sm font-semibold", selected === idx ? "text-primary" : "text-foreground")}>
                              {item.label}
                            </p>
                            {item.description && (
                              <p className="text-xs text-muted-foreground truncate">{item.description}</p>
                            )}
                          </div>
                          {(item as any).shortcut && (
                            <kbd className="text-[10px] bg-muted border border-border/70 rounded px-1.5 py-0.5 text-muted-foreground font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                              {(item as any).shortcut}
                            </kbd>
                          )}
                          {selected === idx && <ChevronLeft className="w-3.5 h-3.5 text-primary/60 flex-shrink-0" />}
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer shortcuts */}
                <div className="border-t border-border/60 px-4 py-2.5 flex items-center gap-4 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                  <Keyboard className="w-3.5 h-3.5 text-muted-foreground/50 flex-shrink-0" />
                  {SHORTCUTS.map(s => (
                    <div key={s.key} className="flex items-center gap-1.5 flex-shrink-0">
                      <kbd className="text-[9px] bg-muted border border-border/60 rounded px-1 py-0.5 font-mono text-muted-foreground">
                        {s.key}
                      </kbd>
                      <span className="text-[10px] text-muted-foreground/60">{s.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

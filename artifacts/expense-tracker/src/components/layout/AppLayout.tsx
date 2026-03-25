import { ReactNode, useEffect, useRef, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./Sidebar";
import { useSettings, useUpdateSettings, useBudget, useExpenses } from "@/hooks/use-finance";
import {
  Moon, Sun, LayoutDashboard, ArrowUpCircle, ArrowDownCircle,
  PieChart, Target, Tags, FileText, Search, Plus, Flag, Settings2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { FloatingAddButton } from "../FloatingAddButton";
import { BottomNav } from "../BottomNav";
import { ScrollToTop } from "../ScrollToTop";
import { CommandPalette } from "../CommandPalette";
import { QuickExpenseSheet } from "../QuickExpenseSheet";
import { useToast } from "@/hooks/use-toast";
import { isSameMonth, parseISO } from "date-fns";
import { ExpenseFormDialog } from "../ExpenseFormDialog";
import { AppMenuPanel } from "../AppMenuPanel";
import { cn } from "@/lib/utils";

const PAGE_META: Record<string, { title: string; icon: any; color: string }> = {
  "/":             { title: "لوحة التحكم",     icon: LayoutDashboard, color: "text-emerald-500" },
  "/income":       { title: "إدارة الدخل",     icon: ArrowUpCircle,   color: "text-blue-500" },
  "/transactions": { title: "سجل المصاريف",    icon: ArrowDownCircle, color: "text-orange-500" },
  "/statistics":   { title: "الإحصائيات",      icon: PieChart,        color: "text-violet-500" },
  "/budget":       { title: "الميزانية الذكية",icon: Target,          color: "text-amber-500" },
  "/goals":        { title: "أهدافي المالية",  icon: Flag,            color: "text-emerald-500" },
  "/categories":   { title: "إدارة الفئات",   icon: Tags,            color: "text-pink-500" },
  "/reports":      { title: "التقارير",        icon: FileText,        color: "text-cyan-500" },
  "/search":       { title: "البحث الذكي",     icon: Search,          color: "text-slate-500" },
};

export function AppLayout({ children }: { children: ReactNode }) {
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const [location] = useLocation();
  const { data: budget } = useBudget();
  const { data: expenses = [] } = useExpenses();
  const { toast } = useToast();

  const [warned, setWarned]               = useState(false);
  const [quickOpen, setQuickOpen]         = useState(false);
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);
  const [addIncomeOpen, setAddIncomeOpen]   = useState(false);
  const [menuOpen, setMenuOpen]           = useState(false);

  const scrollRef = useRef<HTMLElement>(null);
  const pageMeta  = PAGE_META[location] || PAGE_META["/"];
  const PageIcon  = pageMeta.icon;

  /* Dark mode sync */
  useEffect(() => {
    document.documentElement.classList.toggle("dark", !!settings?.darkMode);
  }, [settings?.darkMode]);

  /* Budget alert */
  useEffect(() => {
    if (budget && expenses.length > 0 && !warned) {
      const now   = new Date();
      const spent = expenses
        .filter(e => isSameMonth(parseISO(e.date), now))
        .reduce((s, e) => s + e.amount, 0);
      const pct = (spent / budget.monthly) * 100;
      if (pct >= 80) {
        toast({
          title: "⚠️ تنبيه الميزانية",
          description: `استهلكت ${pct.toFixed(0)}% من ميزانيتك لهذا الشهر`,
          variant: pct >= 90 ? "destructive" : "default",
          className:
            pct < 90
              ? "border-orange-500 bg-orange-50 text-orange-900 dark:bg-orange-950 dark:text-orange-200"
              : "",
        });
        setWarned(true);
      }
    }
  }, [budget, expenses, warned, toast]);

  const toggleTheme = () => updateSettings.mutate({ darkMode: !settings?.darkMode });

  return (
    <SidebarProvider
      style={{ "--sidebar-width": "17.5rem", "--sidebar-width-icon": "4rem" } as React.CSSProperties}
    >
      <div className="flex h-screen w-full bg-background overflow-hidden font-sans">

        {/* Desktop Sidebar */}
        <div className="hidden sm:block">
          <AppSidebar />
        </div>

        {/* Main area */}
        <div className="flex flex-col flex-1 min-w-0">

          {/* Decorative background */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full blur-3xl opacity-[0.04]"
              style={{ background: "radial-gradient(circle, #10b981, transparent)" }} />
            <div className="absolute top-1/2 -left-40 w-80 h-80 rounded-full blur-3xl opacity-[0.03]"
              style={{ background: "radial-gradient(circle, #3b82f6, transparent)" }} />
            <div className="bg-grid absolute inset-0" />
          </div>

          {/* ── HEADER ── */}
          <header
            className="relative z-20 h-14 flex items-center justify-between px-4 lg:px-6 sticky top-0"
            style={{
              background: "hsl(var(--background) / 0.88)",
              backdropFilter: "blur(18px)",
              WebkitBackdropFilter: "blur(18px)",
              borderBottom: "1px solid hsl(var(--border) / 0.6)",
            }}
          >
            <div className="absolute bottom-0 inset-x-0 header-gradient-line" />

            {/* Left: sidebar trigger + page title */}
            <div className="flex items-center gap-2.5">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors hidden sm:flex" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={location}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center gap-2"
                >
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-muted/70">
                    <PageIcon className={cn("w-3.5 h-3.5", pageMeta.color)} />
                  </div>
                  <span className="text-sm font-bold text-foreground hidden xs:block">
                    {pageMeta.title}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right: quick-add + command palette + theme + GEAR */}
            <div className="flex items-center gap-1.5">

              {/* Mobile quick-add */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setQuickOpen(true)}
                className="sm:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-white text-xs font-black shadow"
                style={{ background: "linear-gradient(135deg,#10b981,#0d9488)" }}
              >
                <Plus className="w-3.5 h-3.5" />
                مصروف
              </motion.button>

              {/* Command palette — desktop */}
              <CommandPalette
                onOpenAddExpense={() => setAddExpenseOpen(true)}
                onOpenAddIncome={() => setAddIncomeOpen(true)}
              />

              {/* Theme toggle */}
              <Button
                variant="ghost" size="icon" onClick={toggleTheme}
                className="rounded-xl w-9 h-9 bg-muted/50 hover:bg-muted relative overflow-hidden group"
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"
                  style={{ background: "linear-gradient(135deg,rgba(16,185,129,.1),rgba(59,130,246,.1))" }} />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={settings?.darkMode ? "dark" : "light"}
                    initial={{ y: -16, opacity: 0, rotate: -90 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    exit={{ y: 16, opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.18 }}
                    className="relative z-10"
                  >
                    {settings?.darkMode
                      ? <Sun className="w-4 h-4 text-yellow-400" />
                      : <Moon className="w-4 h-4 text-slate-500" />}
                  </motion.div>
                </AnimatePresence>
              </Button>

              {/* ── GEAR BUTTON — opens AppMenuPanel ── */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setMenuOpen(true)}
                className={cn(
                  "relative w-9 h-9 rounded-xl flex items-center justify-center transition-colors",
                  menuOpen
                    ? "bg-primary/15 text-primary"
                    : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
                )}
                aria-label="الإعدادات والأدوات"
              >
                <motion.div
                  animate={{ rotate: menuOpen ? 45 : 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                >
                  <Settings2 className="w-4 h-4" />
                </motion.div>
                {/* notification dot — shows if budget > 80% */}
                {budget && expenses.length > 0 && (() => {
                  const spent = expenses
                    .filter(e => isSameMonth(parseISO(e.date), new Date()))
                    .reduce((s, e) => s + e.amount, 0);
                  return (spent / budget.monthly) >= 0.8;
                })() && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-orange-500 ring-2 ring-background" />
                )}
              </motion.button>
            </div>
          </header>

          {/* ── PAGE CONTENT ── */}
          <main ref={scrollRef as React.RefObject<HTMLElement>} className="relative z-10 flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(2px)" }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-6xl mx-auto px-4 lg:px-8 py-5 pb-28 sm:pb-20 min-h-full"
              >
                {children}
              </motion.div>
            </AnimatePresence>

            {/* Desktop FAB */}
            <FloatingAddButton />

            {/* Scroll to top */}
            <ScrollToTop scrollRef={scrollRef as React.RefObject<HTMLElement>} />
          </main>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <BottomNav onAddExpense={() => setQuickOpen(true)} />

      {/* Mobile quick-add sheet */}
      <QuickExpenseSheet open={quickOpen} onOpenChange={setQuickOpen} />

      {/* Desktop dialogs */}
      <ExpenseFormDialog open={addExpenseOpen} onOpenChange={setAddExpenseOpen} />

      {/* ── SETTINGS / BUDGET / GOALS PANEL ── */}
      <AppMenuPanel open={menuOpen} onClose={() => setMenuOpen(false)} />

    </SidebarProvider>
  );
}

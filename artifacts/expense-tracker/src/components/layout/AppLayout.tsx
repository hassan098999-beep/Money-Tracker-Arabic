import { ReactNode, useEffect, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./Sidebar";
import { useSettings, useUpdateSettings, useBudget, useExpenses } from "@/hooks/use-finance";
import { Moon, Sun, LayoutDashboard, ArrowUpCircle, ArrowDownCircle, PieChart, Target, Tags, FileText, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { FloatingAddButton } from "../FloatingAddButton";
import { useToast } from "@/hooks/use-toast";
import { isSameMonth, parseISO } from "date-fns";

const PAGE_META: Record<string, { title: string; icon: any; color: string }> = {
  "/": { title: "لوحة التحكم", icon: LayoutDashboard, color: "text-emerald-500" },
  "/income": { title: "إدارة الدخل", icon: ArrowUpCircle, color: "text-blue-500" },
  "/transactions": { title: "سجل المصاريف", icon: ArrowDownCircle, color: "text-orange-500" },
  "/statistics": { title: "الإحصائيات", icon: PieChart, color: "text-violet-500" },
  "/budget": { title: "الميزانية", icon: Target, color: "text-amber-500" },
  "/categories": { title: "إدارة الفئات", icon: Tags, color: "text-pink-500" },
  "/reports": { title: "التقارير", icon: FileText, color: "text-cyan-500" },
  "/search": { title: "البحث الذكي", icon: Search, color: "text-slate-500" },
};

export function AppLayout({ children }: { children: ReactNode }) {
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const [location] = useLocation();
  const { data: budget } = useBudget();
  const { data: expenses = [] } = useExpenses();
  const { toast } = useToast();
  const [warned, setWarned] = useState(false);

  const pageMeta = PAGE_META[location] || PAGE_META["/"];
  const PageIcon = pageMeta.icon;

  useEffect(() => {
    if (settings?.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings?.darkMode]);

  useEffect(() => {
    if (budget && expenses.length > 0 && !warned) {
      const now = new Date();
      const monthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), now));
      const spent = monthExpenses.reduce((s, e) => s + e.amount, 0);
      const pct = (spent / budget.monthly) * 100;
      if (pct >= 80) {
        toast({
          title: "⚠️ تنبيه الميزانية",
          description: `استهلكت ${pct.toFixed(0)}% من ميزانيتك لهذا الشهر`,
          variant: pct >= 90 ? "destructive" : "default",
          className: pct < 90 ? "border-orange-500 bg-orange-50 text-orange-900 dark:bg-orange-950 dark:text-orange-200" : "",
        });
        setWarned(true);
      }
    }
  }, [budget, expenses, warned, toast]);

  const toggleTheme = () => updateSettings.mutate({ darkMode: !settings?.darkMode });

  return (
    <SidebarProvider style={{ "--sidebar-width": "17.5rem", "--sidebar-width-icon": "4rem" } as React.CSSProperties}>
      <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
        <AppSidebar />

        {/* Main area */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Background decoration */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-[0.03] blur-3xl"
              style={{ background: 'radial-gradient(circle, #10b981, transparent)' }} />
            <div className="absolute top-1/2 -left-40 w-80 h-80 rounded-full opacity-[0.025] blur-3xl"
              style={{ background: 'radial-gradient(circle, #3b82f6, transparent)' }} />
            <div className="bg-grid absolute inset-0 opacity-100" />
          </div>

          {/* Header */}
          <header className="relative z-20 h-14 flex items-center justify-between px-5 lg:px-7 sticky top-0"
            style={{
              background: 'hsl(var(--background) / 0.85)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              borderBottom: '1px solid hsl(var(--border) / 0.6)',
            }}>

            {/* Bottom gradient line */}
            <div className="absolute bottom-0 inset-x-0 header-gradient-line" />

            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors" />

              {/* Current page indicator */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={location}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center gap-2"
                >
                  <div className={cn(
                    "w-7 h-7 rounded-lg flex items-center justify-center",
                    "bg-muted/60"
                  )}>
                    <PageIcon className={`w-3.5 h-3.5 ${pageMeta.color}`} />
                  </div>
                  <span className="text-sm font-bold text-foreground hidden sm:block">{pageMeta.title}</span>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-2">
              {/* Theme toggle */}
              <Button variant="ghost" size="icon" onClick={toggleTheme}
                className="rounded-xl w-9 h-9 relative overflow-hidden group"
                style={{ background: 'hsl(var(--muted) / 0.5)' }}>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
                  style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(59,130,246,0.1))' }} />
                <AnimatePresence mode="wait">
                  <motion.div key={settings?.darkMode ? "dark" : "light"}
                    initial={{ y: -16, opacity: 0, rotate: -90 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    exit={{ y: 16, opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="relative z-10">
                    {settings?.darkMode
                      ? <Sun className="w-4 h-4 text-yellow-400" />
                      : <Moon className="w-4 h-4 text-slate-500" />}
                  </motion.div>
                </AnimatePresence>
              </Button>
            </div>
          </header>

          {/* Page content */}
          <main className="relative z-10 flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(2px)' }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-6xl mx-auto px-4 lg:px-8 py-6 pb-24 min-h-full"
              >
                {children}
              </motion.div>
            </AnimatePresence>
            <FloatingAddButton />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

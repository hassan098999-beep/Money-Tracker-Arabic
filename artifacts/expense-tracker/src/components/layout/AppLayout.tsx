import { ReactNode, useEffect, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./Sidebar";
import { useSettings, useUpdateSettings, useBudget, useExpenses } from "@/hooks/use-finance";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { FloatingAddButton } from "../FloatingAddButton";
import { useToast } from "@/hooks/use-toast";
import { isSameMonth, parseISO } from "date-fns";

export function AppLayout({ children }: { children: ReactNode }) {
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const [location] = useLocation();
  
  const { data: budget } = useBudget();
  const { data: expenses = [] } = useExpenses();
  const { toast } = useToast();
  const [warned, setWarned] = useState(false);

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
      const spent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
      const limit = budget.monthly;
      const percentage = (spent / limit) * 100;

      if (percentage >= 80) {
        toast({
          title: "⚠️ تنبيه الميزانية",
          description: `لقد استهلكت ${percentage.toFixed(0)}% من ميزانيتك لهذا الشهر.`,
          variant: percentage >= 90 ? "destructive" : "default",
          className: percentage >= 90 ? "" : "border-orange-500 bg-orange-50 text-orange-900 dark:bg-orange-950 dark:text-orange-200"
        });
        setWarned(true);
      }
    }
  }, [budget, expenses, warned, toast]);

  const toggleTheme = () => {
    updateSettings.mutate({ darkMode: !settings?.darkMode });
  };

  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0 bg-secondary/30">
          <header className="h-16 flex items-center justify-between px-4 lg:px-6 bg-background/80 backdrop-blur-md border-b border-border/50 sticky top-0 z-10 shadow-sm">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={toggleTheme}
                className="rounded-full w-10 h-10 bg-muted/50 hover:bg-muted"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={settings?.darkMode ? "dark" : "light"}
                    initial={{ y: -20, opacity: 0, rotate: -90 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    exit={{ y: 20, opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.2 }}
                  >
                    {settings?.darkMode ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-slate-700" />}
                  </motion.div>
                </AnimatePresence>
              </Button>
            </div>
          </header>
          
          <main className="flex-1 overflow-y-auto p-4 lg:p-8 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="max-w-7xl mx-auto space-y-8 pb-20 min-h-full"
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

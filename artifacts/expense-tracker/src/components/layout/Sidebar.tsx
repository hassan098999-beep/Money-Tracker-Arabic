import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  ListOrdered, 
  PieChart, 
  Target, 
  FileText, 
  Search,
  Tags,
  User,
  AlertTriangle,
  TrendingUp,
  ArrowUpCircle,
  ArrowDownCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter
} from "@/components/ui/sidebar";
import { motion } from "framer-motion";
import { useBudget, useExpenses, useIncomes } from "@/hooks/use-finance";
import { parseISO, isSameMonth } from "date-fns";
import { formatTND } from "@/lib/format";

const NAV_ITEMS = [
  { title: "لوحة التحكم", url: "/", icon: LayoutDashboard },
  { title: "الدخل", url: "/income", icon: ArrowUpCircle },
  { title: "سجل المصاريف", url: "/transactions", icon: ArrowDownCircle },
  { title: "الإحصائيات", url: "/statistics", icon: PieChart },
  { title: "الميزانية", url: "/budget", icon: Target },
  { title: "إدارة الفئات", url: "/categories", icon: Tags },
  { title: "التقارير", url: "/reports", icon: FileText },
  { title: "البحث الذكي", url: "/search", icon: Search },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { data: budget } = useBudget();
  const { data: expenses = [] } = useExpenses();
  const { data: incomes = [] } = useIncomes();

  const now = new Date();
  const monthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), now));
  const spent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const monthIncomes = incomes.filter(i => isSameMonth(parseISO(i.date), now));
  const earned = monthIncomes.reduce((sum, i) => sum + i.amount, 0);
  const netBalance = earned - spent;
  const limit = budget?.monthly || 1000;
  const percentage = Math.min((spent / limit) * 100, 100);

  let statusColor = "bg-primary";
  let statusTextClass = "text-primary";
  if (percentage >= 90) {
    statusColor = "bg-destructive";
    statusTextClass = "text-destructive";
  } else if (percentage >= 75) {
    statusColor = "bg-orange-500";
    statusTextClass = "text-orange-500";
  }

  return (
    <Sidebar variant="sidebar" side="right" className="border-l-0 border-r border-border bg-card/80 backdrop-blur-md">
      <SidebarHeader className="p-6 pb-2 mb-2">
        <div className="flex items-center gap-4 px-2 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-teal-500 flex items-center justify-center shadow-lg shadow-primary/20 transform rotate-3">
            <PieChart className="text-white w-7 h-7 -rotate-3" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground tracking-tight leading-tight">مدير المصاريف</h1>
            <p className="text-xs text-muted-foreground">النسخة الاحترافية</p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-2 py-3 bg-muted/50 rounded-xl mb-4 border border-border/50">
          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center border-2 border-background shadow-sm">
            <User className="w-5 h-5 text-secondary-foreground" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">مرحباً بك 👋</p>
            <p className="text-xs text-muted-foreground">مستخدم محلي</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive = location === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive} tooltip={item.title} className="relative h-12">
                      <Link href={item.url} className={cn(
                        "flex items-center gap-3 px-4 w-full text-base rounded-xl transition-colors relative z-10",
                        isActive 
                          ? "text-primary font-bold" 
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                      )}>
                        {isActive && (
                          <motion.div 
                            layoutId="sidebar-active-indicator"
                            className="absolute inset-0 bg-primary/10 rounded-xl -z-10"
                            initial={false}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                          />
                        )}
                        <item.icon className={cn("w-5 h-5", isActive && "text-primary")} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 pt-3 border-t border-border/50 space-y-3">
        {/* Net balance */}
        <div className={cn(
          "rounded-xl p-3 border relative overflow-hidden",
          netBalance >= 0
            ? "bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-900/30"
            : "bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30"
        )}>
          <div className="flex items-center justify-between mb-1">
            <p className="text-[11px] font-bold text-muted-foreground">الرصيد الصافي للشهر</p>
            <TrendingUp className={cn("w-3.5 h-3.5", netBalance >= 0 ? "text-emerald-500" : "text-red-500")} />
          </div>
          <div className="flex items-end justify-between">
            <span className={cn("text-base font-bold", netBalance >= 0 ? "text-emerald-600" : "text-red-500")}>
              {netBalance >= 0 ? '+' : ''}{formatTND(netBalance)}
            </span>
          </div>
          <div className="flex justify-between mt-1.5 text-[10px] text-muted-foreground">
            <span className="text-emerald-600">↑ {formatTND(earned)}</span>
            <span className="text-red-500">↓ {formatTND(spent)}</span>
          </div>
        </div>

        {/* Budget bar */}
        <div className="bg-muted/40 rounded-xl p-3 border border-border/50 relative overflow-hidden">
          <div className="flex justify-between items-center mb-1.5">
            <p className="text-[11px] font-bold text-foreground">ميزانية الشهر</p>
            {percentage >= 90 && <AlertTriangle className="w-3.5 h-3.5 text-destructive animate-pulse" />}
          </div>
          <div className="flex justify-between items-end mb-1.5">
            <span className={cn("text-sm font-bold", statusTextClass)}>{formatTND(spent)}</span>
            <span className="text-[10px] text-muted-foreground">/ {formatTND(limit)}</span>
          </div>
          <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={cn("h-full rounded-full", statusColor)}
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1 text-center">
            {percentage.toFixed(0)}٪ من الميزانية
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

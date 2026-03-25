import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, ListOrdered, PieChart, Target, FileText,
  Search, Tags, AlertTriangle, TrendingUp, ArrowUpCircle,
  ArrowDownCircle, Sparkles, User, Flag
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarMenu, SidebarMenuItem, SidebarHeader, SidebarFooter
} from "@/components/ui/sidebar";
import { motion, AnimatePresence } from "framer-motion";
import { useBudget, useExpenses, useIncomes } from "@/hooks/use-finance";
import { parseISO, isSameMonth } from "date-fns";
import { formatTND } from "@/lib/format";

const NAV_ITEMS = [
  {
    title: "لوحة التحكم", url: "/", icon: LayoutDashboard,
    iconBg: "from-emerald-500 to-teal-600", glow: "rgba(16,185,129,0.35)",
    badge: null,
  },
  {
    title: "الدخل", url: "/income", icon: ArrowUpCircle,
    iconBg: "from-blue-500 to-indigo-600", glow: "rgba(59,130,246,0.35)",
    badge: null,
  },
  {
    title: "سجل المصاريف", url: "/transactions", icon: ArrowDownCircle,
    iconBg: "from-orange-500 to-red-500", glow: "rgba(249,115,22,0.3)",
    badge: null,
  },
  {
    title: "الإحصائيات", url: "/statistics", icon: PieChart,
    iconBg: "from-violet-500 to-purple-600", glow: "rgba(139,92,246,0.3)",
    badge: null,
  },
  {
    title: "الميزانية", url: "/budget", icon: Target,
    iconBg: "from-amber-500 to-yellow-600", glow: "rgba(245,158,11,0.3)",
    badge: null,
  },
  {
    title: "أهدافي المالية", url: "/goals", icon: Flag,
    iconBg: "from-emerald-500 to-teal-600", glow: "rgba(16,185,129,0.3)",
    badge: null,
  },
  {
    title: "إدارة الفئات", url: "/categories", icon: Tags,
    iconBg: "from-pink-500 to-rose-500", glow: "rgba(236,72,153,0.3)",
    badge: null,
  },
  {
    title: "التقارير", url: "/reports", icon: FileText,
    iconBg: "from-cyan-500 to-sky-600", glow: "rgba(6,182,212,0.3)",
    badge: null,
  },
  {
    title: "البحث الذكي", url: "/search", icon: Search,
    iconBg: "from-slate-500 to-gray-600", glow: "rgba(100,116,139,0.3)",
    badge: null,
  },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { data: budget } = useBudget();
  const { data: expenses = [] } = useExpenses();
  const { data: incomes = [] } = useIncomes();

  const now = new Date();
  const monthExpenses = expenses.filter(e => isSameMonth(parseISO(e.date), now));
  const spent = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const monthIncomes = incomes.filter(i => isSameMonth(parseISO(i.date), now));
  const earned = monthIncomes.reduce((s, i) => s + i.amount, 0);
  const netBalance = earned - spent;
  const limit = budget?.monthly || 1000;
  const percentage = Math.min((spent / limit) * 100, 100);

  const isOver = percentage >= 90;
  const isWarn = percentage >= 75 && !isOver;
  const barColor = isOver ? "from-red-500 to-rose-600" : isWarn ? "from-amber-500 to-orange-500" : "from-emerald-500 to-teal-500";

  return (
    <Sidebar variant="sidebar" side="right" className="border-l-0 border-none">
      <div className="relative flex flex-col h-full overflow-hidden"
        style={{ background: 'linear-gradient(180deg, hsl(224,50%,6%) 0%, hsl(224,45%,4%) 100%)' }}>

        {/* Ambient orbs */}
        <div className="sidebar-orb-1" />
        <div className="sidebar-orb-2" />
        <div className="sidebar-orb-3" />

        {/* Top gradient line */}
        <div className="absolute top-0 inset-x-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(16,185,129,0.6), transparent)' }} />

        <SidebarHeader className="relative z-10 px-5 pt-5 pb-3">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-5 px-1">
            <div className="logo-spin w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #10b981, #0d9488)', boxShadow: '0 0 20px rgba(16,185,129,0.5), inset 0 1px 0 rgba(255,255,255,0.2)' }}>
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-black text-white tracking-tight leading-none">مدير المصاريف</h1>
              <p className="text-[10px] text-emerald-400/80 font-medium mt-0.5 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
                النسخة الاحترافية
              </p>
            </div>
          </div>

          {/* User Card */}
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl mb-1"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.3), rgba(59,130,246,0.3))', border: '1px solid rgba(255,255,255,0.1)' }}>
              <User className="w-4 h-4 text-white/80" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white leading-none">مرحباً بك 👋</p>
              <p className="text-[10px] text-white/40 mt-0.5">مستخدم محلي</p>
            </div>
          </div>
        </SidebarHeader>

        {/* Nav section label */}
        <div className="relative z-10 px-6 mb-1">
          <p className="text-[9px] font-bold text-white/25 tracking-widest uppercase">القائمة الرئيسية</p>
        </div>

        <SidebarContent className="relative z-10 px-3 overflow-y-auto flex-1" style={{ scrollbarWidth: 'none' }}>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = location === item.url;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.04, duration: 0.3 }}
                      >
                        <Link href={item.url}>
                          <div className={cn(
                            "relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-200 group",
                            isActive ? "nav-item-glow" : "hover:bg-white/5"
                          )}
                            style={isActive ? {
                              background: `linear-gradient(135deg, rgba(16,185,129,0.15), rgba(16,185,129,0.05))`,
                              border: '1px solid rgba(16,185,129,0.25)',
                            } : { border: '1px solid transparent' }}>

                            {/* Active sliding indicator */}
                            <AnimatePresence>
                              {isActive && (
                                <motion.div
                                  layoutId="nav-active-pill"
                                  className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-l-full"
                                  style={{ background: 'linear-gradient(180deg, #10b981, #0d9488)', boxShadow: '0 0 8px rgba(16,185,129,0.8)' }}
                                  initial={false}
                                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                                />
                              )}
                            </AnimatePresence>

                            {/* Icon */}
                            <div className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-200",
                              isActive ? `bg-gradient-to-br ${item.iconBg} shadow-md` : "bg-white/5 group-hover:bg-white/10"
                            )}
                              style={isActive ? { boxShadow: `0 4px 12px ${item.glow}` } : {}}>
                              <item.icon className={cn("w-4 h-4", isActive ? "text-white" : "text-white/50 group-hover:text-white/80")} />
                            </div>

                            {/* Label */}
                            <span className={cn(
                              "text-sm font-semibold transition-colors duration-200 flex-1",
                              isActive ? "text-white" : "text-white/50 group-hover:text-white/80"
                            )}>
                              {item.title}
                            </span>

                            {/* Active dot */}
                            {isActive && (
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-1" />
                            )}
                          </div>
                        </Link>
                      </motion.div>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="relative z-10 px-4 pb-5 pt-3 space-y-3">
          {/* Divider */}
          <div className="h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)' }} />

          {/* Net Balance Card */}
          <motion.div
            key={netBalance}
            initial={{ scale: 0.97 }} animate={{ scale: 1 }}
            className="rounded-2xl p-3.5 relative overflow-hidden"
            style={{
              background: netBalance >= 0
                ? 'linear-gradient(135deg, rgba(16,185,129,0.18) 0%, rgba(16,185,129,0.06) 100%)'
                : 'linear-gradient(135deg, rgba(239,68,68,0.18) 0%, rgba(239,68,68,0.06) 100%)',
              border: `1px solid ${netBalance >= 0 ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`,
            }}>
            <div className="absolute top-0 left-0 w-24 h-24 rounded-full opacity-10"
              style={{ background: netBalance >= 0 ? 'radial-gradient(circle, #10b981, transparent)' : 'radial-gradient(circle, #ef4444, transparent)', transform: 'translate(-30%, -30%)' }} />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-1.5">
                <p className="text-[10px] font-bold text-white/50 uppercase tracking-wider">الرصيد الصافي</p>
                <TrendingUp className={cn("w-3 h-3", netBalance >= 0 ? "text-emerald-400" : "text-red-400")} />
              </div>
              <p className={cn("text-lg font-black leading-none", netBalance >= 0 ? "text-emerald-400" : "text-red-400")}>
                {netBalance >= 0 ? '+' : ''}{formatTND(netBalance)}
              </p>
              <div className="flex justify-between mt-2 text-[10px]">
                <span className="text-emerald-400/80 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                  {formatTND(earned)}
                </span>
                <span className="text-red-400/80 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
                  {formatTND(spent)}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Budget Progress */}
          <div className="rounded-2xl p-3.5 relative overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-bold text-white/50 uppercase tracking-wider">ميزانية الشهر</p>
              {isOver && <AlertTriangle className="w-3 h-3 text-red-400 animate-pulse" />}
            </div>
            <div className="flex items-end justify-between mb-2">
              <span className={cn("text-sm font-black", isOver ? "text-red-400" : isWarn ? "text-amber-400" : "text-white/80")}>
                {formatTND(spent)}
              </span>
              <span className="text-[10px] text-white/30">{formatTND(limit)}</span>
            </div>
            {/* Progress track */}
            <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className={cn("h-full rounded-full bg-gradient-to-r", barColor)}
                style={{ boxShadow: isOver ? '0 0 8px rgba(239,68,68,0.6)' : '0 0 8px rgba(16,185,129,0.5)' }}
              />
            </div>
            <p className="text-[10px] text-white/30 mt-1.5 text-center">
              {percentage.toFixed(0)}٪ {isOver ? '⚠️ تجاوزت الحد' : isWarn ? '⚡ اقتربت من الحد' : 'مستخدم'}
            </p>
          </div>
        </SidebarFooter>
      </div>
    </Sidebar>
  );
}

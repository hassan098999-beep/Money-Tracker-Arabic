import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, ArrowUpCircle, ArrowDownCircle, PieChart, Target } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { url: "/", icon: LayoutDashboard, label: "الرئيسية", color: "text-emerald-500", bg: "bg-emerald-500" },
  { url: "/income", icon: ArrowUpCircle, label: "الدخل", color: "text-blue-500", bg: "bg-blue-500" },
  { url: "/transactions", icon: ArrowDownCircle, label: "المصاريف", color: "text-orange-500", bg: "bg-orange-500" },
  { url: "/statistics", icon: PieChart, label: "إحصائيات", color: "text-violet-500", bg: "bg-violet-500" },
  { url: "/budget", icon: Target, label: "الميزانية", color: "text-amber-500", bg: "bg-amber-500" },
];

export function BottomNav() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 sm:hidden"
      style={{
        background: 'hsl(var(--card) / 0.92)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid hsl(var(--border) / 0.7)',
        boxShadow: '0 -8px 30px rgba(0,0,0,0.08)',
      }}>
      <div className="flex items-center justify-around px-2 py-1.5 safe-area-inset-bottom">
        {TABS.map((tab) => {
          const isActive = location === tab.url;
          return (
            <Link key={tab.url} href={tab.url}>
              <div className="relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl cursor-pointer min-w-[56px]">
                {/* Active background pill */}
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      layoutId="bottom-nav-active"
                      className={cn("absolute inset-0 rounded-xl opacity-10", tab.bg)}
                      initial={false}
                      transition={{ type: "spring", stiffness: 400, damping: 35 }}
                    />
                  )}
                </AnimatePresence>

                {/* Icon */}
                <motion.div
                  animate={isActive ? { y: -2, scale: 1.1 } : { y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}>
                  <tab.icon className={cn(
                    "w-5 h-5 transition-colors duration-200",
                    isActive ? tab.color : "text-muted-foreground/60"
                  )} />
                </motion.div>

                {/* Label */}
                <span className={cn(
                  "text-[9px] font-bold transition-colors duration-200 leading-none",
                  isActive ? tab.color : "text-muted-foreground/50"
                )}>
                  {tab.label}
                </span>

                {/* Active dot */}
                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-dot"
                    className={cn("absolute -top-1 w-1 h-1 rounded-full", tab.bg)}
                    initial={false}
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  />
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

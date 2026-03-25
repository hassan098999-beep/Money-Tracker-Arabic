import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, ArrowUpCircle, ArrowDownCircle, PieChart, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const LEFT_TABS  = [
  { url: "/",             icon: LayoutDashboard, label: "الرئيسية",  color: "text-emerald-500", bg: "bg-emerald-500/10", dot: "bg-emerald-500" },
  { url: "/income",       icon: ArrowUpCircle,   label: "الدخل",     color: "text-blue-500",    bg: "bg-blue-500/10",    dot: "bg-blue-500" },
];
const RIGHT_TABS = [
  { url: "/transactions", icon: ArrowDownCircle, label: "المصاريف",  color: "text-orange-500",  bg: "bg-orange-500/10",  dot: "bg-orange-500" },
  { url: "/statistics",   icon: PieChart,        label: "إحصائيات", color: "text-violet-500",  bg: "bg-violet-500/10",  dot: "bg-violet-500" },
];

interface BottomNavProps {
  onAddExpense: () => void;
}

export function BottomNav({ onAddExpense }: BottomNavProps) {
  const [location] = useLocation();

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 sm:hidden select-none"
      style={{
        background: "hsl(var(--card) / 0.96)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderTop: "1px solid hsl(var(--border) / 0.6)",
        boxShadow: "0 -4px 24px rgba(0,0,0,0.08)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      {/* SVG notch cutout */}
      <svg
        className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[1px] pointer-events-none"
        width="100" height="22"
        viewBox="0 0 100 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 0 Q 20 0, 28 10 Q 35 22, 50 22 Q 65 22, 72 10 Q 80 0, 100 0 Z"
          fill="hsl(var(--card))"
        />
      </svg>

      <div className="flex items-center h-[62px] px-1">
        {/* Left tabs */}
        {LEFT_TABS.map(tab => <NavTab key={tab.url} tab={tab} location={location} />)}

        {/* Center FAB spacer */}
        <div className="flex-1 flex justify-center items-start">
          {/* raised button — sits above the nav */}
          <motion.button
            whileTap={{ scale: 0.88 }}
            whileHover={{ scale: 1.06 }}
            onClick={onAddExpense}
            className="relative -top-6 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl"
            style={{
              background: "linear-gradient(135deg, #10b981, #0d9488)",
              boxShadow: "0 8px 28px rgba(16,185,129,0.55), 0 2px 8px rgba(0,0,0,0.2)",
            }}
            aria-label="إضافة مصروف"
          >
            <Plus className="w-7 h-7" strokeWidth={2.5} />

            {/* pulse ring */}
            <span className="absolute inset-0 rounded-full animate-ping opacity-20"
              style={{ background: "radial-gradient(circle, #10b981, transparent)" }} />
          </motion.button>
        </div>

        {/* Right tabs */}
        {RIGHT_TABS.map(tab => <NavTab key={tab.url} tab={tab} location={location} />)}
      </div>
    </nav>
  );
}

function NavTab({ tab, location }: { tab: (typeof LEFT_TABS)[0]; location: string }) {
  const isActive = location === tab.url;
  return (
    <Link href={tab.url} className="flex-1">
      <div className="relative flex flex-col items-center justify-center h-[62px] gap-0.5 cursor-pointer">
        <AnimatePresence>
          {isActive && (
            <motion.div
              layoutId="bottom-tab-bg"
              className={cn("absolute inset-x-2 inset-y-1.5 rounded-2xl", tab.bg)}
              initial={false}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
        </AnimatePresence>

        <motion.div
          animate={isActive ? { y: -1, scale: 1.1 } : { y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 380, damping: 25 }}
          className="relative z-10"
        >
          <tab.icon className={cn("w-5 h-5 transition-colors duration-200",
            isActive ? tab.color : "text-muted-foreground/50")} />
        </motion.div>

        <span className={cn("relative z-10 text-[10px] font-bold leading-none transition-colors duration-200",
          isActive ? tab.color : "text-muted-foreground/45")}>
          {tab.label}
        </span>

        {/* Active top dot */}
        <AnimatePresence>
          {isActive && (
            <motion.div
              layoutId="bottom-tab-dot"
              className={cn("absolute top-0.5 w-5 h-0.5 rounded-full", tab.dot)}
              initial={false}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
        </AnimatePresence>
      </div>
    </Link>
  );
}

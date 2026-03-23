import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, ArrowDownCircle, ArrowUpCircle, X } from "lucide-react";
import { ExpenseFormDialog } from "./ExpenseFormDialog";
import { useLocation, Link } from "wouter";

export function FloatingAddButton() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [, navigate] = useLocation();

  const menuItems = [
    {
      label: "إضافة مصروف",
      icon: <ArrowDownCircle className="w-4 h-4" />,
      bg: "from-orange-500 to-red-500",
      action: () => { setMenuOpen(false); setOpen(true); },
    },
    {
      label: "إضافة دخل",
      icon: <ArrowUpCircle className="w-4 h-4" />,
      bg: "from-emerald-500 to-teal-600",
      action: () => { setMenuOpen(false); navigate("/income"); },
    },
  ];

  return (
    <>
      <ExpenseFormDialog open={open} onOpenChange={setOpen} />

      {/* Backdrop for menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            onClick={() => setMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      <div className="fixed bottom-24 left-5 z-50 sm:bottom-8 sm:left-6 flex flex-col items-center gap-3">
        {/* Menu items */}
        <AnimatePresence>
          {menuOpen && menuItems.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.8 }}
              transition={{ delay: idx * 0.05, type: "spring", stiffness: 400, damping: 25 }}
              className="flex items-center gap-2"
            >
              {/* Label */}
              <div className="bg-card border border-border/70 text-foreground text-xs font-bold px-3 py-1.5 rounded-xl shadow-md whitespace-nowrap"
                style={{ backdropFilter: 'blur(8px)' }}>
                {item.label}
              </div>
              {/* Icon button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.92 }}
                onClick={item.action}
                className={`w-11 h-11 rounded-full flex items-center justify-center text-white shadow-lg bg-gradient-to-br ${item.bg}`}
              >
                {item.icon}
              </motion.button>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Main FAB */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setMenuOpen(v => !v)}
          className="w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl fab-ring"
          style={{ background: "linear-gradient(135deg, #10b981, #0d9488)" }}
        >
          <motion.div
            animate={{ rotate: menuOpen ? 45 : 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Plus className="w-7 h-7" />
          </motion.div>
        </motion.button>
      </div>
    </>
  );
}

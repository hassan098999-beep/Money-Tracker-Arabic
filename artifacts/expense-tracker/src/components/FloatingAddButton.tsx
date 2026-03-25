import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { ExpenseFormDialog } from "./ExpenseFormDialog";
import { useState } from "react";

export function FloatingAddButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <ExpenseFormDialog open={open} onOpenChange={setOpen} />

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen(true)}
        aria-label="إضافة مصروف"
        className="hidden sm:flex fixed bottom-8 left-6 z-50 w-14 h-14 rounded-full items-center justify-center text-white shadow-xl fab-ring"
        style={{ background: "linear-gradient(135deg, #10b981, #0d9488)" }}
      >
        <Plus className="w-7 h-7" strokeWidth={2.5} />
      </motion.button>
    </>
  );
}

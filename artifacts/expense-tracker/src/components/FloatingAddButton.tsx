import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { ExpenseFormDialog } from "./ExpenseFormDialog";

export function FloatingAddButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <ExpenseFormDialog open={open} onOpenChange={setOpen} />
      
      <div className="fixed bottom-6 left-6 z-50">
        <motion.div
          animate={{
            boxShadow: ["0px 0px 0px 0px rgba(20, 184, 166, 0)", "0px 0px 0px 10px rgba(20, 184, 166, 0.2)", "0px 0px 0px 0px rgba(20, 184, 166, 0)"],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="rounded-full"
        >
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setOpen(true)}
            className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-xl hover:shadow-2xl transition-shadow"
          >
            <Plus className="w-8 h-8" />
          </motion.button>
        </motion.div>
      </div>
    </>
  );
}
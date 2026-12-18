"use client";

import { motion } from "motion/react";
import { useMotionAllowed } from "@/components/site/motion";

/** A very subtle fade between pages (just a fade when animations are off). */
export default function Template({ children }: { children: React.ReactNode }) {
  const allowed = useMotionAllowed();
  return (
    <motion.div initial={{ opacity: 0, y: allowed ? 8 : 0 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}

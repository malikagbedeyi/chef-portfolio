"use client";

import { createContext, useContext, type ReactNode } from "react";
import { MotionConfig, motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

/**
 * The Theme's "Animations" switch (set in the dashboard) is passed down here.
 * Off — or the visitor's "reduce motion" setting — means nothing moves: elements only fade.
 */
const AnimationsContext = createContext(true);

export function AnimationsProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  return (
    <AnimationsContext.Provider value={enabled}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </AnimationsContext.Provider>
  );
}

export function useMotionAllowed(): boolean {
  const enabled = useContext(AnimationsContext);
  const reduced = useReducedMotion();
  return enabled && !reduced;
}

type RevealProps = HTMLMotionProps<"div"> & { delay?: number; y?: number; as?: "div" | "li" | "section" | "article" };

/** Fade (and gentle slide) in when scrolled into view. */
export function Reveal({ delay = 0, y = 28, children, as = "div", ...rest }: RevealProps) {
  const allowed = useMotionAllowed();
  const Tag = motion[as] as typeof motion.div;
  return (
    <Tag
      initial={{ opacity: 0, y: allowed ? y : 0 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: allowed ? 0.8 : 0.4, delay: allowed ? delay : 0, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/** Staggered children. Wrap items in <StaggerItem>. */
export function Stagger({ children, className, gap = 0.09 }: { children: ReactNode; className?: string; gap?: number }) {
  const allowed = useMotionAllowed();
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: allowed ? gap : 0 } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className, y = 28 }: { children: ReactNode; className?: string; y?: number }) {
  const allowed = useMotionAllowed();
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: allowed ? y : 0 },
        show: { opacity: 1, y: 0, transition: { duration: allowed ? 0.8 : 0.4, ease: [0.16, 1, 0.3, 1] } },
      }}
    >
      {children}
    </motion.div>
  );
}

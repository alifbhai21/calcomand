import React from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** Remount trigger — re-runs the entrance when the key changes */
  animationKey?: string | number;
}

export function Reveal({ children, className, delay = 0, y = 10, animationKey }: RevealProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      key={animationKey}
      className={className}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduceMotion
          ? { duration: 0.12 }
          : { duration: 0.28, ease: [0.2, 0, 0, 1], delay }
      }
    >
      {children}
    </motion.div>
  );
}

const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

const staggerItem: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.26, ease: [0.2, 0, 0, 1] } },
};

const staggerContainerReduced: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.12 } },
};

const staggerItemReduced: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.12 } },
};

interface StaggerProps {
  /** React list key (stripped by React before props reach this component) */
  key?: string | number;
  children: React.ReactNode;
  className?: string;
}

export function Stagger({ children, className }: StaggerProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={reduceMotion ? staggerContainerReduced : staggerContainer}
      initial="hidden"
      animate="show"
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: StaggerProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={reduceMotion ? staggerItemReduced : staggerItem}
    >
      {children}
    </motion.div>
  );
}

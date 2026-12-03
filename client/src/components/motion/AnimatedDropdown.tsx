
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import useReducedMotion from "../../hooks/useReducedMotion";

type AnimatedDropdownProps = {
  open: boolean;
  children: ReactNode;
  className?: string;
};

function AnimatedDropdown({
  open,
  children,
  className = "",
}: AnimatedDropdownProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={`animated-dropdown ${className}`}
          initial={{
            opacity: 0,
            y: shouldReduceMotion ? 0 : -6,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            y: shouldReduceMotion ? 0 : -4,
          }}
          transition={{
            duration: shouldReduceMotion ? 0.01 : 0.18,
            ease: "easeOut",
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AnimatedDropdown;

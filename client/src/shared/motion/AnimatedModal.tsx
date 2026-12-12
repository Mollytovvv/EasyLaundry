
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import useReducedMotion from "../../hooks/useReducedMotion";

type AnimatedModalProps = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
};

function AnimatedModal({
  open,
  onClose,
  children,
  title,
}: AnimatedModalProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="animated-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0.01 : 0.2,
          }}
          onClick={onClose}
        >
          <motion.div
            className="animated-modal-content"
            role="dialog"
            aria-modal="true"
            aria-label={title || "Dialog"}
            initial={{
              opacity: 0,
              scale: shouldReduceMotion ? 1 : 0.96,
              y: shouldReduceMotion ? 0 : 12,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: shouldReduceMotion ? 1 : 0.97,
              y: shouldReduceMotion ? 0 : 8,
            }}
            transition={{
              duration: shouldReduceMotion ? 0.01 : 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={(event) => event.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AnimatedModal;

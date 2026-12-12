
import { motion } from "motion/react";
import { useLocation } from "react-router-dom";
import useReducedMotion from "../../hooks/useReducedMotion";

type PageTransitionProps = {
  children: React.ReactNode;
};

function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      key={location.pathname}
      initial={{
        opacity: 0,
        y: shouldReduceMotion ? 0 : 8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: shouldReduceMotion ? 0.01 : 0.2,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="page-transition"
    >
      {children}
    </motion.div>
  );
}

export default PageTransition;


import { motion, type HTMLMotionProps } from "motion/react";
import useReducedMotion from "../../hooks/useReducedMotion";

type AnimatedContainerProps = Omit<
  HTMLMotionProps<"div">,
  "initial" | "whileInView" | "viewport" | "transition"
> & {
  delay?: number;
  distance?: number;
  duration?: number;
};

function AnimatedContainer({
  children,
  delay = 0,
  distance = 16,
  duration = 0.4,
  ...props
}: AnimatedContainerProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: shouldReduceMotion ? 0 : distance,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.15,
      }}
      transition={{
        duration: shouldReduceMotion ? 0.01 : duration,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export default AnimatedContainer;

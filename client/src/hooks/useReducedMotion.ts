
import { useReducedMotion as useMotionReducedMotion } from "motion/react";

function useReducedMotion() {
  return useMotionReducedMotion() ?? false;
}

export default useReducedMotion;

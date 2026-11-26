import { motion, useReducedMotion } from "motion/react";
const LUXURY_EASE = [0.16, 1, 0.3, 1];
export const ScrollReveal = ({
  children,
  className = "",
  direction = "up",
  distance,
  yOffset = 18,
  delay = 0,
  index,
  staggerStep = 0.055,
  duration = 0.45,
  once = true,
  amount = "some",
  immediate = false,
  id
}) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div id={id} className={`animate-on-scroll ${className}`.trim()}>
        {children}
      </div>;
  }
  const offset = distance ?? yOffset;
  const getInitialState = () => {
    switch (direction) {
      case "down":
        return { opacity: 0, y: -offset };
      case "left":
        return { opacity: 0, x: offset };
      case "right":
        return { opacity: 0, x: -offset };
      case "scale":
        return { opacity: 0, scale: 0.94, y: Math.round(offset * 0.4) };
      case "fade":
        return { opacity: 0 };
      case "up":
      default:
        return { opacity: 0, y: offset };
    }
  };
  const targetState = {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1
  };
  const computedStagger = typeof index === "number" ? Math.min(index * staggerStep, 0.35) : 0;
  const transition = {
    duration,
    delay: delay + computedStagger,
    ease: LUXURY_EASE
  };
  if (immediate) {
    return <motion.div
      id={id}
      initial={getInitialState()}
      animate={targetState}
      transition={transition}
      className={`animate-on-scroll ${className}`.trim()}
    >
        {children}
      </motion.div>;
  }
  return <motion.div
    id={id}
    initial={getInitialState()}
    whileInView={targetState}
    viewport={{ once, amount }}
    transition={transition}
    className={`animate-on-scroll ${className}`.trim()}
  >
      {children}
    </motion.div>;
};
export const ScrollRevealGrid = ({
  children,
  className = "",
  staggerDelay = 0.055,
  once = true,
  amount = 0.06
}) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={`animate-on-scroll ${className}`.trim()}>{children}</div>;
  }
  return <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once, amount }}
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: staggerDelay
        }
      }
    }}
    className={`animate-on-scroll ${className}`.trim()}
  >
      {children}
    </motion.div>;
};
export const ScrollRevealItem = ({ children, className = "", distance = 16 }) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }
  return <motion.div
    variants={{
      hidden: { opacity: 0, y: distance },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.42, ease: LUXURY_EASE }
      }
    }}
    className={className}
  >
      {children}
    </motion.div>;
};
export default ScrollReveal;

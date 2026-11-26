import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ScrollReveal,
  ScrollRevealGrid,
  ScrollRevealItem
} from "./ScrollReveal";
export { ScrollReveal, ScrollRevealGrid, ScrollRevealItem };
export const Tilt3DCard = ({
  children,
  className = "",
  maxTiltDeg = 4.5
}) => {
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, sheenX: 50, sheenY: 50, active: false });
  const handlePointerMove = (e) => {
    if (prefersReduced || e.pointerType === "touch" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 2 * maxTiltDeg;
    const rotateX = (0.5 - py) * 2 * maxTiltDeg;
    setTilt({
      rotateX,
      rotateY,
      sheenX: px * 100,
      sheenY: py * 100,
      active: true
    });
  };
  const handlePointerLeave = () => {
    if (tilt.active) {
      setTilt({ rotateX: 0, rotateY: 0, sheenX: 50, sheenY: 50, active: false });
    }
  };
  return <div
    ref={cardRef}
    onPointerMove={handlePointerMove}
    onPointerLeave={handlePointerLeave}
    className={`relative ${className}`}
    style={{
      transformStyle: "preserve-3d",
      transform: prefersReduced ? void 0 : `perspective(950px) rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg)`,
      transition: tilt.active ? "transform 120ms cubic-bezier(0.22, 1, 0.36, 1)" : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      willChange: tilt.active ? "transform" : "auto"
    }}
  >
      {children}
      {
    /* Subtle gold zari light reflection that tracks cursor */
  }
      {!prefersReduced && tilt.active && <div
    className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
    style={{
      background: `radial-gradient(circle at ${tilt.sheenX}% ${tilt.sheenY}%, rgba(212, 175, 55, 0.14), transparent 58%)`
    }}
    aria-hidden="true"
  />}
    </div>;
};
export const StaggerGrid = ScrollRevealGrid;
export const StaggerItem = ScrollRevealItem;
export const AnimatedBadgeCount = ({ count, className = "" }) => {
  const prefersReduced = useReducedMotion();
  return <motion.span
    key={count}
    initial={prefersReduced ? false : { scale: 0.65, opacity: 0.6 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ type: "spring", stiffness: 480, damping: 24 }}
    className={className}
  >
      {count}
    </motion.span>;
};

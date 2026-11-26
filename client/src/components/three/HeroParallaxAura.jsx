import { useMemo } from "react";
import { useReducedMotion } from "motion/react";
export const HeroParallaxAura = ({
  pointerX,
  pointerY
}) => {
  const prefersReduced = useReducedMotion();
  const motes = useMemo(
    () => [
      { id: 1, top: "18%", left: "12%", size: 4, delay: "0s", opacity: 0.45 },
      { id: 2, top: "34%", left: "28%", size: 3, delay: "1.1s", opacity: 0.35 },
      { id: 3, top: "65%", left: "19%", size: 5, delay: "0.6s", opacity: 0.4 },
      { id: 4, top: "25%", left: "62%", size: 3, delay: "1.8s", opacity: 0.35 },
      { id: 5, top: "72%", left: "48%", size: 4, delay: "0.9s", opacity: 0.42 },
      { id: 6, top: "42%", left: "82%", size: 5, delay: "1.4s", opacity: 0.38 },
      { id: 7, top: "80%", left: "74%", size: 3, delay: "2.1s", opacity: 0.32 }
    ],
    []
  );
  const offsetX = prefersReduced ? 0 : (pointerX - 0.5) * 18;
  const offsetY = prefersReduced ? 0 : (pointerY - 0.5) * 12;
  return <div
    className="absolute inset-0 z-25 pointer-events-none overflow-hidden"
    aria-hidden="true"
  >
      {
    /* Parallax subtle zari radial glow */
  }
      <div
    className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#D4AF37]/15 blur-3xl transition-transform duration-500 ease-out"
    style={{
      transform: `translate3d(${offsetX * 1.4}px, ${offsetY * 1.4}px, 0)`
    }}
  />
      <div
    className="absolute -bottom-24 right-8 w-80 h-80 rounded-full bg-[#641C32]/30 blur-3xl transition-transform duration-500 ease-out"
    style={{
      transform: `translate3d(${-offsetX}px, ${-offsetY}px, 0)`
    }}
  />

      {
    /* Golden zari dust shimmer points */
  }
      {!prefersReduced && motes.map((mote) => <span
    key={mote.id}
    className="absolute rounded-full bg-[#D4AF37]"
    style={{
      top: mote.top,
      left: mote.left,
      width: `${mote.size}px`,
      height: `${mote.size}px`,
      opacity: mote.opacity,
      boxShadow: "0 0 10px rgba(212, 175, 55, 0.85)",
      transform: `translate3d(${offsetX * (mote.id % 2 === 0 ? 0.9 : -0.7)}px, ${offsetY * (mote.id % 2 === 0 ? 0.9 : -0.7)}px, 0)`,
      transition: "transform 350ms ease-out"
    }}
  />)}
    </div>;
};

import { useEffect } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "md"
}) => {
  const prefersReduced = useReducedMotion();
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);
  const maxWidthStyles = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl"
  };
  return <AnimatePresence>
      {isOpen && <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-2.5 sm:p-4 text-center">
            <motion.div
    initial={prefersReduced ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
    onClick={onClose}
  />
            <motion.div
    initial={prefersReduced ? false : { opacity: 0, scale: 0.95, y: 10 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={prefersReduced ? void 0 : { opacity: 0, scale: 0.96, y: 8 }}
    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
    className={`relative transform overflow-hidden rounded-xl bg-white text-left shadow-xl w-full my-4 sm:my-8 ${maxWidthStyles[maxWidth]} border border-stone-200`}
  >
              <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3 sm:px-6 sm:py-4 bg-stone-50/70">
                <h3 className="text-base sm:text-lg font-serif font-semibold text-stone-900 pr-4">{title}</h3>
                <button
    type="button"
    onClick={onClose}
    className="text-stone-400 hover:text-stone-700 p-1.5 rounded-md transition-colors cursor-pointer shrink-0 active:scale-90"
    aria-label="Close modal"
  >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-4 sm:p-6">{children}</div>
            </motion.div>
          </div>
        </div>}
    </AnimatePresence>;
};

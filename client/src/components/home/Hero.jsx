import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Pause,
  Play,
  Plus
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  heroSlideService,
  HERO_SLIDES_UPDATED_EVENT
} from "../../services/heroSlideService";
import { resolveProductImage, handleImageError } from "../../utils/image";
import { useAuth } from "../../context/AuthContext";
import { HeroParallaxAura } from "../three/HeroParallaxAura";
import { ScrollReveal } from "../common/ScrollReveal";
const AUTOPLAY_INTERVAL_MS = 6e3;
export const Hero = () => {
  const { isAdmin } = useAuth();
  const prefersReduced = useReducedMotion();
  const [slides, setSlides] = useState(
    () => heroSlideService.getActiveSlides()
  );
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5 });
  const touchStartXRef = useRef(null);
  const touchEndXRef = useRef(null);
  useEffect(() => {
    let isMounted = true;
    heroSlideService.fetchActiveSlides().then((remote) => {
      if (isMounted && remote.length > 0) {
        setSlides(remote);
      }
    });
    const syncSlides = () => {
      const latest = heroSlideService.getActiveSlides();
      setSlides(latest);
      setCurrentSlide((prev) => prev >= latest.length ? 0 : prev);
    };
    window.addEventListener(HERO_SLIDES_UPDATED_EVENT, syncSlides);
    window.addEventListener("storage", syncSlides);
    return () => {
      isMounted = false;
      window.removeEventListener(HERO_SLIDES_UPDATED_EVENT, syncSlides);
      window.removeEventListener("storage", syncSlides);
    };
  }, []);
  const effectivePaused = isPaused || isUserPaused;
  const goToSlide = useCallback(
    (index, explicitDir) => {
      if (slides.length <= 1) return;
      const safeTarget = (index % slides.length + slides.length) % slides.length;
      if (explicitDir) {
        setDirection(explicitDir);
      } else {
        setDirection(safeTarget >= currentSlide ? 1 : -1);
      }
      setCurrentSlide(safeTarget);
    },
    [currentSlide, slides.length]
  );
  const handlePrev = useCallback(() => {
    if (slides.length <= 1) return;
    setDirection(-1);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);
  const handleNext = useCallback(() => {
    if (slides.length <= 1) return;
    setDirection(1);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);
  useEffect(() => {
    if (effectivePaused || slides.length <= 1) return;
    const interval = setInterval(() => {
      handleNext();
    }, AUTOPLAY_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [effectivePaused, slides.length, handleNext]);
  const safeIndex = currentSlide < slides.length ? currentSlide : 0;
  const slide = slides[safeIndex];
  if (!slide) return null;
  const handlePointerMove = (e) => {
    if (prefersReduced || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setPointer({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height
    });
  };
  const handleTouchStart = (e) => {
    touchStartXRef.current = e.targetTouches[0].clientX;
    touchEndXRef.current = null;
  };
  const handleTouchMove = (e) => {
    touchEndXRef.current = e.targetTouches[0].clientX;
  };
  const handleTouchEnd = () => {
    if (touchStartXRef.current === null || touchEndXRef.current === null) return;
    const delta = touchStartXRef.current - touchEndXRef.current;
    if (delta > 45) {
      handleNext();
    } else if (delta < -45) {
      handlePrev();
    }
    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };
  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      handlePrev();
    } else if (e.key === "ArrowRight") {
      handleNext();
    }
  };
  const parallaxImgX = prefersReduced ? 0 : (pointer.x - 0.5) * -14;
  const parallaxImgY = prefersReduced ? 0 : (pointer.y - 0.5) * -10;
  const primaryCtaLink = !slide.ctaLink || slide.ctaLink === "/products" ? "/products?sort=newest" : slide.ctaLink;
  const primaryCtaLabel = slide.ctaText && slide.ctaText !== "Explore Collection" ? slide.ctaText : "Shop Latest Collection";
  return <ScrollReveal direction="fade" immediate duration={0.55}>
      <section
    className="relative overflow-hidden bg-[#2A0A15] text-white select-none border-b border-[#D4AF37]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
    onMouseEnter={() => setIsPaused(true)}
    onMouseLeave={() => {
      setIsPaused(false);
      setPointer({ x: 0.5, y: 0.5 });
    }}
    onPointerMove={handlePointerMove}
    onTouchStart={handleTouchStart}
    onTouchMove={handleTouchMove}
    onTouchEnd={handleTouchEnd}
    onKeyDown={handleKeyDown}
    tabIndex={0}
    role="region"
    aria-roledescription="carousel"
    aria-label="Latest Handloom Saree Collections Showcase"
  >
      {
    /* 1. Background Saree Photography Carousel with Directional Transition & Parallax */
  }
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="sync" custom={direction}>
          <motion.div
    key={slide.id}
    custom={direction}
    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: direction * 36, scale: 1.06 }}
    animate={{ opacity: 1, x: 0, scale: 1.02 }}
    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: direction * -24 }}
    transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    className="absolute inset-0"
  >
            <img
    src={resolveProductImage(slide.image)}
    alt={slide.headline}
    referrerPolicy="no-referrer"
    onError={handleImageError}
    className="w-full h-full object-cover object-[center_35%] lg:object-right transition-transform duration-500 ease-out"
    style={{
      transform: `translate3d(${parallaxImgX}px, ${parallaxImgY}px, 0) scale(1.04)`
    }}
  />
          </motion.div>
        </AnimatePresence>

        {
    /* Measured Contrast Scrim for >= 4.5:1 Readability across all images */
  }
        <div className="absolute inset-0 z-20 bg-gradient-to-r from-[#241B1D]/92 via-[#3B101F]/68 to-transparent sm:to-[#241B1D]/20" />
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#241B1D]/85 via-transparent to-[#3B101F]/35" />

        {
    /* Subtle golden zari lattice */
  }
        <div className="absolute inset-0 z-20 opacity-12 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:32px_32px] pointer-events-none" />
      </div>

      {
    /* Subtle Parallax Zari Gold Aura */
  }
      <HeroParallaxAura pointerX={pointer.x} pointerY={pointer.y} />

      {
    /* Admin Quick Edit & Add Slide Controls directly on Hero Banner */
  }
      {isAdmin && <div className="absolute top-3 right-3 sm:top-5 sm:right-6 z-40 flex items-center gap-2">
          <Link
    to={`/admin/hero-slides?edit=${encodeURIComponent(slide.id)}`}
    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] bg-[#241B1D]/85 hover:bg-[#641C32] text-[#D4AF37] hover:text-white text-xs font-bold rounded-xl border border-[#D4AF37]/50 backdrop-blur-md shadow-lg transition-all whitespace-nowrap shrink-0"
  >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit This Slide</span>
          </Link>
          <Link
    to="/admin/hero-slides?action=add"
    className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] bg-[#641C32]/90 hover:bg-[#3B101F] text-white text-xs font-bold rounded-xl border border-[#D4AF37]/40 backdrop-blur-md shadow-lg transition-all whitespace-nowrap shrink-0"
  >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Slide</span>
          </Link>
        </div>}

      {
    /* 2. Main Editorial Hero Content & Single Dominant CTA */
  }
      <div
    className={`relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 sm:pt-24 sm:pb-12 lg:pt-28 lg:pb-14 min-h-[380px] sm:min-h-[540px] flex flex-col justify-between gap-8 ${isAdmin ? "pt-18 sm:pt-24" : ""}`}
  >
        <div className="my-auto max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
    key={slide.id}
    initial={prefersReduced ? false : { opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    exit={prefersReduced ? void 0 : { opacity: 0, y: -10 }}
    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    className="space-y-4 sm:space-y-5"
  >
              {
    /* Clean Unboxed Typographic Kicker */
  }
              <div className="flex items-center gap-2 text-[#D4AF37] text-xs font-semibold tracking-wider">
                <span>Latest Heritage Collection</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#FFF8EE]/90">Silk Mark Certified</span>
              </div>

              <div className="space-y-2.5 sm:space-y-3">
                <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.12] text-balance drop-shadow-md">
                  {slide.headline}
                </h1>
                <div className="w-24 h-0.5 bg-gradient-to-r from-[#D4AF37] to-transparent" />
                <p className="font-serif text-sm sm:text-xl text-[#FFF8EE]/95 italic font-medium leading-relaxed drop-shadow-sm line-clamp-3 sm:line-clamp-none max-w-xl">
                  {slide.subheadline}
                </p>
              </div>

              {
    /* Single Dominant Primary CTA for Latest Saree Collection + Subtle Editorial Link */
  }
              <div className="pt-2 sm:pt-3 flex flex-wrap items-center gap-5">
                <Link
    to={primaryCtaLink}
    className="btn-luxury-shimmer inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 min-h-[48px] bg-[#641C32] hover:bg-[#3B101F] text-white font-bold text-sm sm:text-base rounded-xl shadow-xl border border-[#D4AF37]/70 transition-all duration-200 group cursor-pointer active:scale-95 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
  >
                  <span>{primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37] group-hover:translate-x-1 transition-transform duration-200" />
                </Link>

                <Link
    to="/products?sort=newest"
    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#FFF8EE] hover:text-[#D4AF37] underline underline-offset-4 decoration-[#D4AF37]/60 hover:decoration-[#D4AF37] transition-colors whitespace-nowrap shrink-0 py-2"
  >
                  <span>View New Arrivals</span>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {
    /* 3. Rich Interactive Carousel Controls + Live Thumbnail Previews */
  }
        {slides.length > 1 && <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {
    /* Left: Slide Index, Progress Bars & Play/Pause */
  }
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono tabular-nums text-[#D4AF37] font-semibold shrink-0">
                {String(safeIndex + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
              </span>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose hero slide">
                {slides.map((s, idx) => {
    const isActive = safeIndex === idx;
    return <button
      key={s.id}
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => goToSlide(idx)}
      className={`relative h-1.5 rounded-full overflow-hidden transition-all cursor-pointer ${isActive ? "w-10 sm:w-12 bg-white/30" : "w-4 bg-white/25 hover:bg-white/55"}`}
      aria-label={`Slide ${idx + 1}: ${s.headline}`}
    >
                      {isActive && <motion.span
      key={`${slide.id}-${effectivePaused ? "paused" : "playing"}`}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: effectivePaused ? 0.45 : 1 }}
      transition={{
        duration: effectivePaused ? 0.2 : AUTOPLAY_INTERVAL_MS / 1e3,
        ease: "linear"
      }}
      style={{ transformOrigin: "left center" }}
      className="absolute inset-0 bg-[#D4AF37] rounded-full block"
    />}
                    </button>;
  })}
              </div>

              <button
    type="button"
    onClick={() => setIsUserPaused((prev) => !prev)}
    className="w-8 h-8 rounded-full bg-[#241B1D]/55 hover:bg-[#641C32] text-[#FFF8EE] hover:text-[#D4AF37] border border-white/20 flex items-center justify-center transition-colors cursor-pointer shrink-0"
    aria-label={isUserPaused ? "Resume slideshow" : "Pause slideshow"}
    title={isUserPaused ? "Resume slideshow" : "Pause slideshow"}
  >
                {isUserPaused ? <Play className="w-3.5 h-3.5 ml-0.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            </div>

            {
    /* Right: Saree Slide Preview Thumbnails (sm+) + Prev/Next Buttons */
  }
            <div className="flex items-center justify-between sm:justify-end gap-3">
              {
    /* Thumbnail Strip on Tablet/Desktop */
  }
              <div className="hidden sm:flex items-center gap-2">
                {slides.map((s, idx) => {
    const isActive = safeIndex === idx;
    return <button
      key={s.id}
      type="button"
      onClick={() => goToSlide(idx)}
      className={`relative w-12 h-9 rounded-md overflow-hidden border transition-all cursor-pointer shrink-0 ${isActive ? "border-[#D4AF37] ring-2 ring-[#D4AF37]/60 scale-105 opacity-100" : "border-white/25 opacity-60 hover:opacity-95 hover:border-white/60"}`}
      title={s.headline}
      aria-label={`Preview slide ${idx + 1}`}
    >
                      <img
      src={resolveProductImage(s.image)}
      alt=""
      referrerPolicy="no-referrer"
      onError={handleImageError}
      className="w-full h-full object-cover object-top"
    />
                    </button>;
  })}
              </div>

              <div className="flex items-center gap-2">
                <button
    type="button"
    onClick={handlePrev}
    className="w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-[#241B1D]/65 hover:bg-[#641C32] text-[#FFF8EE] hover:text-[#D4AF37] border border-[#D4AF37]/40 flex items-center justify-center transition-colors shadow-xs cursor-pointer backdrop-blur-xs"
    aria-label="Previous Slide"
  >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
    type="button"
    onClick={handleNext}
    className="w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-[#241B1D]/65 hover:bg-[#641C32] text-[#FFF8EE] hover:text-[#D4AF37] border border-[#D4AF37]/40 flex items-center justify-center transition-colors shadow-xs cursor-pointer backdrop-blur-xs"
    aria-label="Next Slide"
  >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>}
      </div>
      </section>
    </ScrollReveal>;
};
export default Hero;

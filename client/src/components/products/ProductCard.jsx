import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Star, Eye, Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { formatINR } from "../../utils/currency";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { QuickViewModal } from "./QuickViewModal";
import { Tilt3DCard } from "../common/LuxuryMotion";
import { resolveProductImage, handleImageError } from "../../utils/image";
import toast from "react-hot-toast";
export const ProductCard = ({
  product,
  onQuickView
}) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [isLocalQuickViewOpen, setIsLocalQuickViewOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const prefersReduced = useReducedMotion();
  const isLiked = isInWishlist(product.id);
  const handleCardClick = () => {
    navigate(`/products/${product.slug}`);
  };
  const handleOpenQuickView = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (onQuickView) {
      onQuickView(product);
    } else {
      setIsLocalQuickViewOpen(true);
    }
  };
  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) {
      toast.error("This saree is currently out of stock");
      return;
    }
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
    toast.success(`"${product.name}" added to your bag!`, {
      icon: "\u{1F6CD}\uFE0F",
      duration: 2500
    });
  };
  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };
  return <>
      <Tilt3DCard maxTiltDeg={4}>
        <div
    onClick={handleCardClick}
    className="group relative bg-white border border-[#D4AF37]/30 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(59,16,31,0.13)] hover:border-[#641C32]/60 cursor-pointer select-none active:scale-[0.99] h-full"
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleCardClick();
      }
    }}
    aria-label={`View details for ${product.name}`}
  >
          {
    /* Imagery with smooth zoom-in hover animation */
  }
          <div className="relative aspect-3/4 w-full overflow-hidden bg-[#FFF8EE]">
            <img
    src={resolveProductImage(product.images?.[0])}
    alt={product.name}
    referrerPolicy="no-referrer"
    loading="lazy"
    className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 will-change-transform"
    onError={(e) => handleImageError(e)}
  />
            {product.images?.[1] && <img
    src={resolveProductImage(product.images[1])}
    alt={`${product.name} alternate view`}
    referrerPolicy="no-referrer"
    loading="lazy"
    className="absolute inset-0 w-full h-full object-cover object-top opacity-0 scale-105 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 group-hover:scale-110 will-change-transform pointer-events-none"
    onError={(e) => {
      e.currentTarget.style.display = "none";
    }}
  />}
            <div
    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241B1D]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
    aria-hidden="true"
  />

            {
    /* Single Clean Corner Tag */
  }
            {product.isBestSeller ? <div className="absolute top-2.5 left-2.5 max-w-[62%] truncate bg-[#641C32] text-[#FFF8EE] text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded shadow-xs border border-[#D4AF37]/40">
                Bestseller
              </div> : product.isNewArrival ? <div className="absolute top-2.5 left-2.5 max-w-[62%] truncate bg-[#FFF8EE] text-[#641C32] text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded shadow-xs border border-[#D4AF37]/50">
                New Arrival
              </div> : null}

            {
    /* Wishlist Button */
  }
            <motion.button
    type="button"
    onClick={handleToggleWishlist}
    whileTap={prefersReduced ? void 0 : { scale: 0.84 }}
    className={`absolute top-2 right-2 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full transition-colors duration-200 shadow-xs cursor-pointer ${isLiked ? "bg-[#FFF8EE] text-[#641C32] border border-[#641C32]/30" : "bg-white/90 text-[#241B1D] hover:text-[#641C32] hover:bg-white"}`}
    title={isLiked ? "Remove from Wishlist" : "Save to Wishlist"}
    aria-label={isLiked ? `Remove ${product.name} from Wishlist` : `Save ${product.name} to Wishlist`}
    aria-pressed={isLiked}
  >
              <motion.span
    key={isLiked ? "liked" : "unliked"}
    initial={prefersReduced ? false : { scale: isLiked ? 0.6 : 0.9 }}
    animate={{ scale: isLiked ? [1.25, 1] : 1 }}
    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
    className="flex items-center justify-center"
  >
                <Heart className={`w-4 h-4 ${isLiked ? "fill-current text-[#641C32]" : ""}`} />
              </motion.span>
            </motion.button>

            {
    /* Desktop Quick View Overlay Button */
  }
            <button
    type="button"
    onClick={handleOpenQuickView}
    className="hidden md:flex items-center gap-1.5 absolute bottom-3 right-3 bg-[#FFF8EE]/95 hover:bg-white text-[#241B1D] hover:text-[#641C32] text-[11px] font-bold px-3 py-1.5 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200 cursor-pointer border border-[#D4AF37]/50"
  >
              <Eye className="w-3.5 h-3.5 text-[#641C32]" />
              <span>Quick View</span>
            </button>
          </div>

          {
    /* Content Details */
  }
          <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5">
            <div>
              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-[#99791D] block mb-0.5 truncate">
                {product.fabric} · {product.color}
              </span>

              <h3 className="text-xs sm:text-sm font-semibold text-[#241B1D] group-hover:text-[#641C32] transition-colors line-clamp-2 leading-snug">
                {product.name}
              </h3>

              {
    /* Rating */
  }
              <div className="flex items-center gap-1 mt-1 text-[11px] sm:text-xs text-stone-500">
                <span className="inline-flex items-center gap-0.5 font-bold text-[#99791D]">
                  <Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37]" />
                  <span>{product.rating}</span>
                </span>
                <span>({product.reviewsCount})</span>
              </div>
            </div>

            {
    /* Price & Add to Bag */
  }
            <div className="pt-2.5 border-t border-[#D4AF37]/20 flex flex-col items-stretch sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5">
                <span className="text-sm sm:text-base font-bold text-[#241B1D] font-mono tabular-nums">
                  {formatINR(product.price)}
                </span>
                {product.originalPrice > product.price && <span className="text-[10px] sm:text-xs text-stone-400 line-through font-mono tabular-nums">
                    {formatINR(product.originalPrice)}
                  </span>}
                {product.discountPercent > 0 && <span className="text-[10px] font-bold text-emerald-700 sm:hidden">
                    {product.discountPercent}% off
                  </span>}
              </div>

              <button
    type="button"
    onClick={handleQuickAdd}
    className={`min-h-[38px] w-full sm:w-auto px-3 sm:px-3.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs shrink-0 active:scale-95 ${justAdded ? "bg-emerald-700 text-white" : "bg-[#641C32] hover:bg-[#3B101F] text-white border border-[#D4AF37]/30"}`}
    aria-label={`Add ${product.name} to Bag`}
  >
                <AnimatePresence mode="wait">
                  {justAdded ? <motion.span
    key="added"
    initial={prefersReduced ? false : { opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0, scale: 0.85 }}
    transition={{ duration: 0.16 }}
    className="inline-flex items-center gap-1.5"
  >
                      <Check className="w-3.5 h-3.5" />
                      <span>Added</span>
                    </motion.span> : <motion.span
    key="add"
    initial={prefersReduced ? false : { opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0, scale: 0.9 }}
    transition={{ duration: 0.16 }}
    className="inline-flex items-center gap-1.5"
  >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Add</span>
                    </motion.span>}
                </AnimatePresence>
              </button>
            </div>
          </div>
        </div>
      </Tilt3DCard>

      {
    /* Local fallback modal */
  }
      {!onQuickView && <QuickViewModal
    product={product}
    isOpen={isLocalQuickViewOpen}
    onClose={() => setIsLocalQuickViewOpen(false)}
  />}
    </>;
};

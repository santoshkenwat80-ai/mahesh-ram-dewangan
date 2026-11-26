import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, ShoppingBag, ArrowRight, Eye } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useWishlist } from "../../context/WishlistContext";
import { formatINR } from "../../utils/currency";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
import { QuickViewModal } from "../../components/products/QuickViewModal";
import { ScrollReveal } from "../../components/common/ScrollReveal";
import { resolveProductImage, handleImageError } from "../../utils/image";
export const Wishlist = () => {
  const { wishlist, removeFromWishlist, moveToCart, moveAllToCart, wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const prefersReduced = useReducedMotion();
  if (wishlistCount === 0) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
      title="Your Wishlist is Empty"
      description="You haven't saved any heirloom sarees yet. Explore our royal catalogues and click the heart icon on any saree to save it for later."
      actionText="Browse Handlooms"
      onAction={() => navigate("/products")}
    />
      </div>;
  }
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <ScrollReveal immediate distance={12} duration={0.4}>
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#D4AF37]/30 mb-8">
        <div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#241B1D]">
            Saved Sarees &amp; Wishlist
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            {wishlistCount} {wishlistCount === 1 ? "saree" : "sarees"} saved
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
    onClick={moveAllToCart}
    variant="secondary"
    size="sm"
  >
            <ShoppingBag className="w-3.5 h-3.5 mr-1 text-[#641C32]" />
            <span>Move All to Bag</span>
          </Button>
          <Button
    onClick={() => navigate("/products")}
    variant="outline"
    size="sm"
  >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </div>
        </div>
      </ScrollReveal>

      <ScrollReveal immediate distance={14} delay={0.05}>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <AnimatePresence initial={false}>
          {wishlist.map((product) => <motion.div
    key={product.id}
    layout={!prefersReduced}
    initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0, scale: 0.92 }}
    transition={{ duration: 0.25 }}
    onClick={() => setQuickViewProduct(product)}
    className="bg-white rounded-2xl border border-[#D4AF37]/30 overflow-hidden shadow-xs hover:shadow-lg hover:border-[#641C32]/50 transition-all flex flex-col justify-between group cursor-pointer"
  >
              <div className="relative aspect-3/4 bg-[#FFF8EE] overflow-hidden">
                <img
    src={resolveProductImage(product.images[0])}
    alt={product.name}
    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
    referrerPolicy="no-referrer"
    onError={handleImageError}
  />
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-1 z-10">
                  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      setQuickViewProduct(product);
    }}
    className="p-1.5 bg-white/90 rounded-full hover:bg-[#FFF8EE] text-[#241B1D] transition-colors shadow-xs cursor-pointer"
    title="Quick View"
  >
                    <Eye className="w-3.5 h-3.5 text-[#641C32]" />
                  </button>
                  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      removeFromWishlist(product.id);
    }}
    className="p-1.5 bg-white/90 rounded-full hover:bg-rose-50 text-stone-500 hover:text-[#641C32] transition-colors shadow-xs cursor-pointer"
    title="Remove from wishlist"
  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>

              <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5">
                <div>
                  <span className="text-[10px] sm:text-[11px] font-semibold text-[#99791D] uppercase tracking-wider block">
                    {product.fabric}
                  </span>
                  <h3 className="text-xs sm:text-sm font-semibold text-[#241B1D] line-clamp-2 mt-0.5 group-hover:text-[#641C32] transition-colors leading-snug">
                    {product.name}
                  </h3>
                  <div className="flex items-baseline gap-1.5 sm:gap-2 mt-1">
                    <span className="text-xs sm:text-sm font-bold text-[#241B1D] font-mono tabular-nums">
                      {formatINR(product.price)}
                    </span>
                    {product.originalPrice > product.price && <span className="text-[10px] sm:text-xs text-stone-400 line-through font-mono tabular-nums">
                        {formatINR(product.originalPrice)}
                      </span>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:gap-2 pt-1">
                  <Button
    onClick={(e) => {
      e.stopPropagation();
      setQuickViewProduct(product);
    }}
    variant="outline"
    size="sm"
    className="w-full text-[10px] sm:text-xs py-1 sm:py-1.5 px-1"
  >
                    <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-0.5 sm:mr-1 text-[#641C32]" />
                    <span>Quick View</span>
                  </Button>
                  <Button
    onClick={(e) => {
      e.stopPropagation();
      moveToCart(product);
    }}
    size="sm"
    className="w-full text-[10px] sm:text-xs py-1 sm:py-1.5 px-1"
  >
                    <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-0.5 sm:mr-1 text-[#D4AF37]" />
                    <span>To Bag</span>
                  </Button>
                </div>
              </div>
            </motion.div>)}
        </AnimatePresence>
        </div>
      </ScrollReveal>

      {
    /* Quick View Modal */
  }
      <QuickViewModal
    product={quickViewProduct}
    isOpen={!!quickViewProduct}
    onClose={() => setQuickViewProduct(null)}
  />
    </div>;
};

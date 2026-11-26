import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingBag,
  Star,
  Eye,
  ArrowRight,
  ShieldCheck
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { productService } from "../../services/productService";
import { formatINR, calculateDiscount } from "../../utils/currency";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { QuickViewModal } from "./QuickViewModal";
import toast from "react-hot-toast";
import heroBridalImg from "../../assets/images/hero_banarasi_bridal_1791698980254.jpg";
import { resolveProductImage, handleImageError } from "../../utils/image";
import { getUserInterestProfile } from "../../utils/recentViews";
import { ScrollReveal } from "../common/ScrollReveal";
export const RecommendedProductsWidget = ({
  currentProduct,
  className = ""
}) => {
  const [similarList, setSimilarList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedQuickViewProduct, setSelectedQuickViewProduct] = useState(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollContainerRef = useRef(null);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const prefersReduced = useReducedMotion();
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setActiveTab("all");
    const fetchSimilarSarees = async () => {
      try {
        const allCatalog = await productService.getProducts();
        const candidates = (allCatalog || []).filter(
          (p) => p && p.id !== currentProduct.id
        );
        const curFabric = (currentProduct.fabric || "").toLowerCase();
        const curCat = (currentProduct.category || "").toLowerCase();
        const curOccasion = (currentProduct.occasion || "").toLowerCase();
        const interestProfile = getUserInterestProfile();
        const favFabrics = new Set(interestProfile.topFabrics.slice(0, 2).map((f) => f.toLowerCase()));
        const favCats = new Set(interestProfile.topCategories.slice(0, 2).map((c) => c.toLowerCase()));
        const favOccasions = new Set(interestProfile.topOccasions.slice(0, 2).map((o) => o.toLowerCase()));
        const scored = candidates.map((p) => {
          let score = 0;
          const pFab = (p.fabric || "").toLowerCase();
          const pCat = (p.category || "").toLowerCase();
          const pOcc = (p.occasion || "").toLowerCase();
          if (pFab && curFabric && (pFab === curFabric || pFab.includes(curFabric) || curFabric.includes(pFab))) {
            score += 50;
          }
          if (pCat && curCat && pCat === curCat) {
            score += 35;
          }
          if (pOcc && curOccasion && pOcc === curOccasion) {
            score += 15;
          }
          if (pFab && favFabrics.has(pFab)) score += 16;
          if (pCat && favCats.has(pCat)) score += 12;
          if (pOcc && favOccasions.has(pOcc)) score += 8;
          if (currentProduct.price > 0) {
            const diffRatio = Math.abs(p.price - currentProduct.price) / currentProduct.price;
            if (diffRatio <= 0.3) score += 20;
            else if (diffRatio <= 0.6) score += 8;
          }
          if (p.rating >= 4.7) score += 5;
          if (p.isBestSeller) score += 4;
          return { ...p, matchScore: score };
        }).sort((a, b) => b.matchScore - a.matchScore || (b.rating || 0) - (a.rating || 0));
        if (isMounted) {
          const topList = scored.slice(0, 10);
          setSimilarList(topList);
          setFilteredList(topList);
        }
      } catch (err) {
        console.error("Failed to load similar sarees", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    fetchSimilarSarees();
    return () => {
      isMounted = false;
    };
  }, [currentProduct.id, currentProduct.category, currentProduct.fabric, currentProduct.occasion, currentProduct.price]);
  useEffect(() => {
    if (activeTab === "all") {
      setFilteredList(similarList);
    } else if (activeTab === "same_fabric") {
      const curFab = (currentProduct.fabric || "").toLowerCase();
      const firstToken = curFab.split(" ")[0];
      const matching = similarList.filter((p) => {
        const pf = (p.fabric || "").toLowerCase();
        return pf === curFab || firstToken && pf.includes(firstToken);
      });
      setFilteredList(matching.length > 0 ? matching : similarList);
    } else if (activeTab === "price_match") {
      const min = currentProduct.price * 0.7;
      const max = currentProduct.price * 1.3;
      const matching = similarList.filter((p) => p.price >= min && p.price <= max);
      setFilteredList(matching.length > 0 ? matching : similarList);
    } else if (activeTab === "top_rated") {
      const matching = similarList.filter((p) => (p.rating || 4.8) >= 4.5);
      setFilteredList(matching.length > 0 ? matching : similarList);
    }
  }, [activeTab, similarList, currentProduct.price, currentProduct.fabric]);
  const checkScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 8);
  };
  const handleScroll = (direction) => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = direction === "left" ? -340 : 340;
    scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };
  const handleQuickAdd = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) {
      toast.error("This saree is currently out of stock");
      return;
    }
    addToCart(product, 1);
    toast.success(`Added "${product.name}" to your bag!`, { icon: "\u{1F6CD}\uFE0F" });
  };
  const handleToggleWishlist = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };
  if (!isLoading && similarList.length === 0) {
    return null;
  }
  return <ScrollReveal distance={18} duration={0.45}>
      <section
    className={`mt-10 bg-white border border-stone-200 rounded-xl shadow-2xs p-3.5 sm:p-6 ${className}`}
    aria-label="Similar Sarees"
  >
      {
    /* Flipkart-Style Section Header */
  }
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100">
        <div className="min-w-0">
          <h2 className="text-base sm:text-xl font-bold text-stone-900 tracking-tight truncate">
            Similar Sarees
          </h2>
          <p className="text-[11px] sm:text-xs text-stone-500 mt-0.5 truncate">
            Compare matching {currentProduct.fabric} &amp; handloom drapes
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
    to={`/products?category=${encodeURIComponent(currentProduct.category)}`}
    className="px-3 py-1.5 bg-[#881930] hover:bg-[#6b1426] text-white text-[11px] sm:text-xs font-bold rounded-md shadow-2xs transition-colors flex items-center gap-1 whitespace-nowrap"
  >
            <span>VIEW ALL</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <div className="hidden md:flex items-center gap-1.5">
            <button
    type="button"
    onClick={() => handleScroll("left")}
    disabled={!canScrollLeft}
    aria-label="Previous similar sarees"
    className="w-8 h-8 rounded-full border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-30 flex items-center justify-center text-stone-700 cursor-pointer"
  >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
    type="button"
    onClick={() => handleScroll("right")}
    disabled={!canScrollRight}
    aria-label="Next similar sarees"
    className="w-8 h-8 rounded-full border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-30 flex items-center justify-center text-stone-700 cursor-pointer"
  >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {
    /* Flipkart-Style Quick Comparison Chips */
  }
      <div className="flex items-center gap-2 overflow-x-auto py-3 no-scrollbar text-[11px] sm:text-xs">
        {[
    { id: "all", label: `All Similar (${similarList.length})` },
    { id: "same_fabric", label: "Same Fabric" },
    { id: "price_match", label: "Similar Price" },
    { id: "top_rated", label: "4.5\u2605 & Above" }
  ].map((tab) => {
    const isActive = activeTab === tab.id;
    return <button
      key={tab.id}
      type="button"
      onClick={() => setActiveTab(tab.id)}
      className={`px-3 py-1.5 rounded-full font-semibold transition-colors shrink-0 cursor-pointer border ${isActive ? "bg-[#881930] border-[#881930] text-white" : "bg-stone-50 border-stone-200 text-stone-700 hover:border-[#881930]/50"}`}
    >
              {tab.label}
            </button>;
  })}
      </div>

      {
    /* Loading Skeleton */
  }
      {isLoading && <div className="flex gap-3 overflow-x-auto pb-2">
          {[1, 2, 3, 4].map((i) => <div
    key={i}
    className="w-[162px] sm:w-[220px] shrink-0 animate-pulse bg-stone-50 border border-stone-200 rounded-lg p-2.5 space-y-2.5"
  >
              <div className="aspect-[3/4] bg-stone-200 rounded" />
              <div className="h-3.5 bg-stone-200 rounded w-3/4" />
              <div className="h-3 bg-stone-100 rounded w-1/2" />
              <div className="h-4 bg-stone-200 rounded w-2/3" />
            </div>)}
        </div>}

      {
    /* Flipkart-Style Horizontal Product Cards */
  }
      {!isLoading && <div
    ref={scrollContainerRef}
    onScroll={checkScroll}
    className="flex gap-2.5 sm:gap-4 overflow-x-auto pb-2 pt-1 scroll-smooth snap-x snap-mandatory no-scrollbar"
  >
          {filteredList.map((item, idx) => {
    const isLiked = isInWishlist(item.id);
    const discount = calculateDiscount(item.originalPrice, item.price);
    const rawImgSrc = Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : item.image || heroBridalImg;
    const imgSrc = resolveProductImage(rawImgSrc);
    const weaveHighlight = item.specifications?.Weave || item.weavingTechnique || item.fabric;
    return <ScrollReveal
      key={item.id}
      index={idx}
      distance={14}
      duration={0.38}
      className="w-[164px] sm:w-[220px] shrink-0 snap-start bg-white rounded-lg border border-stone-200 hover:border-[#881930]/50 hover:shadow-md transition-all flex flex-col justify-between group overflow-hidden"
    >
                <div>
                  {
      /* Uncluttered Flipkart Product Photo */
    }
                  <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
                    <Link to={`/products/${item.slug || item.id}`} className="block w-full h-full">
                      <img
      src={imgSrc}
      alt={item.name}
      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={handleImageError}
    />
                    </Link>

                    {
      /* Clean Top-Right Wishlist Heart */
    }
                    <motion.button
      type="button"
      whileTap={prefersReduced ? void 0 : { scale: 0.84 }}
      onClick={(e) => handleToggleWishlist(e, item)}
      className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer shadow-xs ${isLiked ? "bg-[#FFF8EE] text-[#641C32] border border-[#641C32]/30" : "bg-white/90 hover:bg-white text-stone-500 hover:text-[#641C32]"}`}
      title={isLiked ? "Remove from Wishlist" : "Save to Wishlist"}
      aria-label={isLiked ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
      aria-pressed={isLiked}
    >
                      <motion.span
      key={isLiked ? "liked" : "unliked"}
      initial={prefersReduced ? false : { scale: isLiked ? 0.6 : 0.9 }}
      animate={{ scale: isLiked ? [1.25, 1] : 1 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center justify-center"
    >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? "fill-current text-[#641C32]" : ""}`} />
                      </motion.span>
                    </motion.button>

                    {
      /* Subtle Bestseller Tag (only when bestseller) */
    }
                    {item.isBestSeller && <span className="absolute top-2 left-2 bg-emerald-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider shadow-xs">
                        Bestseller
                      </span>}

                    {
      /* Quick View Pill (Desktop Hover) */
    }
                    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setSelectedQuickViewProduct(item);
      }}
      className="hidden sm:flex items-center gap-1 absolute bottom-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-stone-900/85 text-white text-[10px] font-semibold py-1 px-2.5 rounded-full whitespace-nowrap cursor-pointer"
    >
                      <Eye className="w-3 h-3 text-[#f2ce6e]" />
                      <span>Quick View</span>
                    </button>
                  </div>

                  {
      /* Flipkart-Style Metadata Block */
    }
                  <div className="p-2.5 sm:p-3 space-y-1">
                    {
      /* Brand / Fabric line */
    }
                    <p className="text-[10px] sm:text-[11px] font-semibold text-stone-500 uppercase tracking-wide truncate">
                      {item.fabric}
                    </p>

                    {
      /* 2-line Product Name */
    }
                    <Link
      to={`/products/${item.slug || item.id}`}
      className="block text-xs sm:text-[13px] font-medium text-stone-900 hover:text-[#881930] line-clamp-2 leading-snug min-h-[2.1rem]"
      title={item.name}
    >
                      {item.name}
                    </Link>

                    {
      /* Green Flipkart Rating Pill + Review Count + Assured Tag */
    }
                    <div className="flex items-center flex-wrap gap-1.5 pt-0.5">
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-bold leading-none">
                        <span>{(item.rating || 4.8).toFixed(1)}</span>
                        <Star className="w-2.5 h-2.5 fill-white text-white" />
                      </span>
                      <span className="text-[11px] text-stone-400 font-medium">
                        ({item.reviewsCount || 24})
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#881930] bg-rose-50 px-1 py-0.5 rounded">
                        <ShieldCheck className="w-2.5 h-2.5 text-emerald-700" />
                        <span>Silk Mark</span>
                      </span>
                    </div>

                    {
      /* Key Weave Spec Line */
    }
                    <p className="text-[10px] sm:text-[11px] text-stone-500 truncate">
                      {weaveHighlight}
                    </p>

                    {
      /* Flipkart Price Row: Bold ₹Price + Strikethrough MRP + Green % off */
    }
                    <div className="flex items-baseline flex-wrap gap-x-1.5 gap-y-0.5 pt-1">
                      <span className="text-sm sm:text-base font-bold text-stone-900 font-mono tabular-nums">
                        {formatINR(item.price)}
                      </span>
                      {item.originalPrice > item.price && <span className="text-[10px] sm:text-xs text-stone-400 line-through font-mono tabular-nums">
                          {formatINR(item.originalPrice)}
                        </span>}
                      {discount > 0 && <span className="text-[10px] sm:text-xs font-bold text-emerald-700">
                          {discount}% off
                        </span>}
                    </div>

                    <p className="text-[10px] sm:text-[11px] text-emerald-800 font-medium">
                      Free delivery
                    </p>
                  </div>
                </div>

                {
      /* Add to Cart Button */
    }
                <div className="p-2.5 pt-0">
                  <button
      type="button"
      onClick={(e) => handleQuickAdd(e, item)}
      disabled={item.stock <= 0}
      className="w-full py-1.5 sm:py-2 px-2.5 rounded-md border border-[#881930] text-[#881930] hover:bg-[#881930] hover:text-white disabled:opacity-40 text-[11px] sm:text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer"
    >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{item.stock > 0 ? "Add to Cart" : "Out of Stock"}</span>
                  </button>
                </div>
              </ScrollReveal>;
  })}

          {
    /* View All End Card */
  }
          <Link
    to={`/products?category=${encodeURIComponent(currentProduct.category)}`}
    className="w-[140px] sm:w-[180px] shrink-0 snap-start bg-stone-50 hover:bg-[#fbf6ee] rounded-lg border border-dashed border-stone-300 hover:border-[#881930] flex flex-col items-center justify-center p-4 text-center transition-colors"
  >
            <div className="w-10 h-10 rounded-full bg-white shadow-xs flex items-center justify-center text-[#881930] mb-2">
              <ArrowRight className="w-5 h-5" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-stone-900">View All</span>
            <span className="text-[11px] text-stone-500 mt-0.5">
              More {currentProduct.fabric} Sarees
            </span>
          </Link>
        </div>}

      {
    /* Quick View Modal */
  }
      {selectedQuickViewProduct && <QuickViewModal
    product={selectedQuickViewProduct}
    isOpen={Boolean(selectedQuickViewProduct)}
    onClose={() => setSelectedQuickViewProduct(null)}
  />}
    </section>
    </ScrollReveal>;
};

import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Check, RefreshCw, Sparkles, AlertCircle } from "lucide-react";
import { mockBackendService } from "../../services/mockBackendService";
import { useCart } from "../../context/CartContext";
import { formatINR } from "../../utils/currency";
import { resolveProductImage } from "../../utils/image";
import toast from "react-hot-toast";
const GALLERY_FILTERS = [
  { id: "all", label: "All Sarees" },
  { id: "kosa-tussar", label: "Kosa & Tussar" },
  { id: "banarasi-silk", label: "Banarasi Silk" },
  { id: "kanjivaram-silk", label: "Kanjivaram Silk" },
  { id: "chanderi-organza", label: "Chanderi & Organza" },
  { id: "bridal-heritage", label: "Bridal Heritage" }
];
const GalleryImage = ({ src, alt, title }) => {
  const [hasError, setHasError] = useState(false);
  const resolvedSrc = resolveProductImage(src);
  if (hasError) {
    return <div className="w-full h-full bg-gradient-to-br from-[#FFF8EE] via-[#F5E8D3] to-[#EAD7B7] flex flex-col items-center justify-center p-5 text-center">
        <Sparkles className="w-7 h-7 text-[#99791D] mb-2" aria-hidden="true" />
        <span className="font-serif text-sm font-semibold text-[#3B101F] line-clamp-2">
          {title}
        </span>
      </div>;
  }
  return <img
    src={resolvedSrc}
    alt={alt}
    loading="lazy"
    referrerPolicy="no-referrer"
    onError={() => setHasError(true)}
    className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
  />;
};
export const ProductGallery = ({
  title = "Handloom Saree Gallery",
  eyebrow = "Curated Weaves",
  description = "Explore heirloom handwoven sarees crafted by master artisans, ready to add directly to your shopping bag.",
  maxItems = 8,
  showCategoryFilters = true,
  fetchSareesFn
}) => {
  const [sarees, setSarees] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addedIds, setAddedIds] = useState({});
  const { addToCart } = useCart();
  const loadSarees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = fetchSareesFn ? await fetchSareesFn(activeCategory) : await mockBackendService.fetchSarees({
        category: activeCategory,
        limit: maxItems
      });
      setSarees(maxItems > 0 ? data.slice(0, maxItems) : data);
    } catch {
      setError("Unable to load saree gallery right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [activeCategory, maxItems, fetchSareesFn]);
  useEffect(() => {
    loadSarees();
  }, [loadSarees]);
  const handleAddToCart = (saree) => {
    if (saree.stock <= 0) {
      toast.error("This saree is currently out of stock.");
      return;
    }
    addToCart(saree, 1);
    setAddedIds((prev) => ({ ...prev, [saree.id]: true }));
    window.setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [saree.id]: false }));
    }, 1500);
  };
  return <section
    aria-labelledby="product-gallery-heading"
    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
  >
      {
    /* Section Header & Segmented Category Controls */
  }
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#99791D] block">
            {eyebrow}
          </span>
          <h2
    id="product-gallery-heading"
    className="font-serif text-2xl sm:text-3xl font-bold text-[#241B1D] mt-1 [text-wrap:balance]"
  >
            {title}
          </h2>
          {description && <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
              {description}
            </p>}
        </div>

        {showCategoryFilters && <div
    role="tablist"
    aria-label="Filter saree gallery by weave"
    className="flex items-center gap-1 p-1 bg-[#F5E8D3]/70 border border-[#D4AF37]/30 rounded-xl overflow-x-auto max-w-full"
  >
            {GALLERY_FILTERS.map((cat) => {
    const isSelected = activeCategory === cat.id;
    return <button
      key={cat.id}
      type="button"
      role="tab"
      aria-selected={isSelected}
      onClick={() => setActiveCategory(cat.id)}
      className={`px-3 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#641C32] ${isSelected ? "bg-[#641C32] text-white shadow-xs" : "text-[#241B1D]/80 hover:text-[#641C32]"}`}
    >
                  {cat.label}
                </button>;
  })}
          </div>}
      </div>

      {
    /* Loading Skeleton Grid */
  }
      {loading && <div
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
    aria-busy="true"
    aria-label="Loading saree gallery"
  >
          {Array.from({ length: Math.min(maxItems || 8, 8) }).map((_, idx) => <div
    key={idx}
    className="bg-white border border-[#D4AF37]/25 rounded-2xl overflow-hidden flex flex-col"
  >
              <div className="aspect-3/4 w-full bg-[#F5E8D3]/60 animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-3 w-2/3 bg-[#F5E8D3]/70 rounded animate-pulse" />
                <div className="h-4 w-full bg-[#F5E8D3]/80 rounded animate-pulse" />
                <div className="pt-3 border-t border-[#D4AF37]/15 flex items-center justify-between gap-2">
                  <div className="h-5 w-20 bg-[#F5E8D3]/80 rounded animate-pulse" />
                  <div className="h-10 w-28 bg-[#F5E8D3]/70 rounded-lg animate-pulse" />
                </div>
              </div>
            </div>)}
        </div>}

      {
    /* Error State */
  }
      {!loading && error && <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-[#641C32] mx-auto" />
          <p className="text-sm font-semibold text-[#241B1D]">{error}</p>
          <button
    type="button"
    onClick={loadSarees}
    className="inline-flex items-center gap-2 px-4 py-2 bg-[#641C32] hover:bg-[#3B101F] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
  >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>}

      {
    /* Empty State */
  }
      {!loading && !error && sarees.length === 0 && <div className="bg-white border border-[#D4AF37]/30 rounded-2xl p-10 text-center space-y-3">
          <p className="font-serif text-lg font-semibold text-[#241B1D]">
            No sarees found in this weave category.
          </p>
          <button
    type="button"
    onClick={() => setActiveCategory("all")}
    className="inline-flex items-center justify-center px-4 py-2 border border-[#641C32] text-[#641C32] hover:bg-[#641C32] hover:text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
  >
            Show All Sarees
          </button>
        </div>}

      {
    /* Saree Grid */
  }
      {!loading && !error && sarees.length > 0 && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sarees.map((saree) => {
    const isJustAdded = Boolean(addedIds[saree.id]);
    const isOutOfStock = saree.stock <= 0;
    return <article
      key={saree.id}
      className="group bg-white border border-[#D4AF37]/30 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(59,16,31,0.11)] hover:border-[#641C32]/50"
    >
                {
      /* Saree Image (65-75% visual dominance) */
    }
                <Link
      to={`/products/${saree.slug}`}
      className="relative aspect-3/4 w-full overflow-hidden bg-[#FFF8EE] block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#641C32]"
    >
                  <GalleryImage
      src={saree.images?.[0]}
      alt={`${saree.name} \u2014 ${saree.fabric}`}
      title={saree.name}
    />
                  {saree.isBestSeller && <span className="absolute top-3 left-3 bg-[#641C32] text-[#FFF8EE] text-[10px] font-bold px-2.5 py-0.5 rounded border border-[#D4AF37]/40">
                      Bestseller
                    </span>}
                </Link>

                {
      /* Uniform Card Content */
    }
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#99791D] uppercase tracking-wider truncate">
                      {saree.fabric} · {saree.color}
                    </p>
                    <Link
      to={`/products/${saree.slug}`}
      className="mt-1 block font-semibold text-sm sm:text-base text-[#241B1D] group-hover:text-[#641C32] transition-colors line-clamp-2 leading-snug"
    >
                      {saree.name}
                    </Link>
                    <p className="text-xs text-stone-500 mt-1">
                      {saree.occasion} · {isOutOfStock ? "Out of stock" : "In stock"}
                    </p>
                  </div>

                  {
      /* Price & Add to Cart Row */
    }
                  <div className="pt-3 border-t border-[#D4AF37]/20 flex flex-col gap-3">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-base font-bold text-[#241B1D] font-mono tabular-nums">
                        {formatINR(saree.price)}
                      </span>
                      {saree.originalPrice > saree.price && <span className="text-xs text-stone-400 line-through font-mono tabular-nums">
                          {formatINR(saree.originalPrice)}
                        </span>}
                      {saree.discountPercent > 0 && <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                          {saree.discountPercent}% off
                        </span>}
                    </div>

                    <button
      type="button"
      disabled={isOutOfStock}
      onClick={() => handleAddToCart(saree)}
      className={`w-full min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:bg-stone-200 disabled:text-stone-500 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#641C32] ${isJustAdded ? "bg-emerald-700 text-white" : "bg-[#641C32] hover:bg-[#3B101F] text-white border border-[#D4AF37]/30"}`}
    >
                      {isJustAdded ? <>
                          <Check className="w-4 h-4 shrink-0" />
                          <span>Added to Cart</span>
                        </> : <>
                          <ShoppingBag className="w-4 h-4 text-[#D4AF37] shrink-0" />
                          <span>{isOutOfStock ? "Out of Stock" : "Add to Cart"}</span>
                        </>}
                    </button>
                  </div>
                </div>
              </article>;
  })}
        </div>}
    </section>;
};
export default ProductGallery;

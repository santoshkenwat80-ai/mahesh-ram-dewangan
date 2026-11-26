import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Heart,
  Check,
  Search,
  RefreshCw,
  Sparkles,
  AlertCircle,
  Star,
  ArrowUpDown
} from "lucide-react";
import { apiClient } from "../../services/api";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { formatINR } from "../../utils/currency";
import { resolveProductImage } from "../../utils/image";
import toast from "react-hot-toast";
const CATALOG_CATEGORIES = [
  { id: "all", label: "All Weaves" },
  { id: "banarasi-silk", label: "Banarasi Silk" },
  { id: "kanjivaram-silk", label: "Kanjivaram Silk" },
  { id: "kosa-tussar", label: "Kosa & Tussar" },
  { id: "chanderi-organza", label: "Chanderi & Organza" },
  { id: "bridal-heritage", label: "Bridal Heritage" }
];
const SORT_OPTIONS = [
  { value: "popular", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "newest", label: "Newest Arrivals" }
];
function normalizeMongoSaree(raw, index) {
  const id = String(raw.id || raw._id || `saree-${index}`);
  const name = raw.name || "Handloom Silk Saree";
  const slug = raw.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || id;
  const price = Number(raw.price ?? 0);
  const originalPrice = Number(raw.originalPrice ?? price);
  const discountPercent = raw.discountPercent !== void 0 ? Number(raw.discountPercent) : originalPrice > price && originalPrice > 0 ? Math.round((originalPrice - price) / originalPrice * 100) : 0;
  return {
    id,
    name,
    slug,
    price,
    originalPrice,
    discountPercent,
    description: raw.description || "Authentic handloom saree woven by master artisans in traditional heritage clusters.",
    category: raw.category || "banarasi-silk",
    fabric: raw.fabric || raw.fabricType || "Handloom Silk",
    color: raw.color || "Royal Crimson",
    colorHex: raw.colorHex,
    occasion: raw.occasion || "Festive & Bridal",
    stock: Number(raw.stock ?? 0),
    sku: raw.sku || `SS-${id.slice(-6).toUpperCase()}`,
    images: Array.isArray(raw.images) && raw.images.length > 0 ? raw.images : ["/images/hero_banarasi_bridal_1791698980254.jpg"],
    rating: Number(raw.rating ?? 4.8),
    reviewsCount: Number(raw.reviewsCount ?? 12),
    isFeatured: Boolean(raw.isFeatured),
    isBestSeller: Boolean(raw.isBestSeller),
    isNewArrival: Boolean(raw.isNewArrival),
    blousePieceIncluded: raw.blousePieceIncluded ?? true,
    sareeLength: raw.sareeLength || "5.5 meters saree + 0.8 meter blouse piece",
    careInstructions: raw.careInstructions || "Dry clean only. Store in breathable muslin.",
    weavingTechnique: raw.weavingTechnique,
    artisan: raw.artisan,
    specifications: raw.specifications && typeof raw.specifications === "object" ? raw.specifications : {},
    createdAt: raw.createdAt || (/* @__PURE__ */ new Date()).toISOString()
  };
}
const CatalogCardImage = ({
  primarySrc,
  secondarySrc,
  alt,
  title
}) => {
  const [hasError, setHasError] = useState(false);
  const resolvedPrimary = resolveProductImage(primarySrc);
  const resolvedSecondary = secondarySrc ? resolveProductImage(secondarySrc) : null;
  if (hasError) {
    return <div className="w-full h-full bg-gradient-to-br from-[#FFF8EE] via-[#F5E8D3] to-[#EAD7B7] flex flex-col items-center justify-center p-6 text-center">
        <Sparkles className="w-7 h-7 text-[#99791D] mb-2" aria-hidden="true" />
        <span className="font-serif text-sm font-semibold text-[#3B101F] line-clamp-2">
          {title}
        </span>
      </div>;
  }
  return <>
      <img
    src={resolvedPrimary}
    alt={alt}
    loading="lazy"
    referrerPolicy="no-referrer"
    onError={() => setHasError(true)}
    className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
  />
      {resolvedSecondary && <img
    src={resolvedSecondary}
    alt={`${alt} alternate drape`}
    loading="lazy"
    referrerPolicy="no-referrer"
    onError={(e) => {
      e.currentTarget.style.display = "none";
    }}
    className="absolute inset-0 w-full h-full object-cover object-top opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100 pointer-events-none"
  />}
    </>;
};
export const ProductCatalog = ({
  title = "Handloom Saree Catalog",
  eyebrow = "Weavers Archive",
  description = "Browse heritage sarees fetched directly from our live catalog\u2014handcrafted in Banaras, Kanchipuram, Champa, and Chanderi.",
  initialCategory = "all",
  showControls = true,
  limit,
  onSelectProduct
}) => {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("popular");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addedIds, setAddedIds] = useState({});
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);
  const fetchMongoProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { sortBy };
      if (selectedCategory && selectedCategory !== "all") {
        params.category = selectedCategory;
      }
      if (debouncedSearch) {
        params.search = debouncedSearch;
      }
      const response = await apiClient.get("/sarees", { params });
      const payload = response.data;
      const rawList = Array.isArray(payload) ? payload : Array.isArray(payload?.sarees) ? payload.sarees : Array.isArray(payload?.products) ? payload.products : [];
      const normalized = rawList.map(normalizeMongoSaree);
      setProducts(limit && limit > 0 ? normalized.slice(0, limit) : normalized);
    } catch {
      setError("Could not load sarees from the database. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, debouncedSearch, sortBy, limit]);
  useEffect(() => {
    fetchMongoProducts();
  }, [fetchMongoProducts]);
  const handleAddToCart = (saree) => {
    if (saree.stock <= 0) {
      toast.error("This saree is currently out of stock.");
      return;
    }
    addToCart(saree, 1);
    setAddedIds((prev) => ({ ...prev, [saree.id]: true }));
    window.setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [saree.id]: false }));
    }, 1400);
    toast.success(`"${saree.name}" added to your bag`, { duration: 2200 });
  };
  const handleResetFilters = () => {
    setSelectedCategory("all");
    setSearchInput("");
    setDebouncedSearch("");
    setSortBy("popular");
  };
  return <section
    aria-labelledby="product-catalog-heading"
    className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
  >
      {
    /* Editorial Header */
  }
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D4AF37]/25">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#99791D] block">
            {eyebrow}
          </span>
          <h1
    id="product-catalog-heading"
    className="font-serif text-2xl sm:text-4xl font-bold text-[#241B1D] mt-1 [text-wrap:balance]"
  >
            {title}
          </h1>
          {description && <p className="text-xs sm:text-sm text-stone-600 mt-2 leading-relaxed">
              {description}
            </p>}
        </div>

        <p className="text-xs font-medium text-stone-500 tabular-nums shrink-0">
          {loading ? "Loading collection\u2026" : `${products.length} ${products.length === 1 ? "saree" : "sarees"} available`}
        </p>
      </div>

      {
    /* Category Tabs, Search & Sort Controls */
  }
      {showControls && <div className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
    role="tablist"
    aria-label="Filter sarees by weave category"
    className="flex items-center gap-1 p-1 bg-[#F5E8D3]/70 border border-[#D4AF37]/30 rounded-xl overflow-x-auto max-w-full"
  >
            {CATALOG_CATEGORIES.map((category) => {
    const isSelected = selectedCategory === category.id;
    return <button
      key={category.id}
      type="button"
      role="tab"
      aria-selected={isSelected}
      onClick={() => setSelectedCategory(category.id)}
      className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#641C32] ${isSelected ? "bg-[#641C32] text-white shadow-xs" : "text-[#241B1D]/80 hover:text-[#641C32]"}`}
    >
                  {category.label}
                </button>;
  })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="relative flex-1 sm:w-64">
              <Search
    className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
    aria-hidden="true"
  />
              <input
    type="search"
    value={searchInput}
    onChange={(e) => setSearchInput(e.target.value)}
    placeholder="Search weave, silk, color…"
    aria-label="Search saree catalog"
    className="w-full min-h-[40px] pl-9 pr-3 py-2 bg-white border border-[#D4AF37]/40 rounded-xl text-xs sm:text-sm text-[#241B1D] placeholder:text-stone-400 focus:outline-none focus:border-[#641C32] focus:ring-1 focus:ring-[#641C32]"
  />
            </div>

            <div className="relative">
              <ArrowUpDown
    className="w-3.5 h-3.5 text-[#641C32] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
    aria-hidden="true"
  />
              <select
    value={sortBy}
    onChange={(e) => setSortBy(e.target.value)}
    aria-label="Sort sarees"
    className="w-full sm:w-auto min-h-[40px] pl-8 pr-8 py-2 bg-white border border-[#D4AF37]/40 rounded-xl text-xs sm:text-sm font-medium text-[#241B1D] focus:outline-none focus:border-[#641C32] focus:ring-1 focus:ring-[#641C32] cursor-pointer"
  >
                {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>
                    {option.label}
                  </option>)}
              </select>
            </div>
          </div>
        </div>}

      {
    /* Loading Skeleton Grid */
  }
      {loading && <div
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-2"
    aria-busy="true"
    aria-label="Loading saree catalog"
  >
          {Array.from({ length: limit && limit < 8 ? limit : 8 }).map((_, idx) => <div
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
      {!loading && error && <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-3 mt-4">
          <AlertCircle className="w-8 h-8 text-[#641C32] mx-auto" />
          <p className="text-sm font-semibold text-[#241B1D]">{error}</p>
          <button
    type="button"
    onClick={fetchMongoProducts}
    className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 bg-[#641C32] hover:bg-[#3B101F] text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
  >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>}

      {
    /* Empty State */
  }
      {!loading && !error && products.length === 0 && <div className="bg-white border border-[#D4AF37]/30 rounded-2xl p-10 text-center space-y-3 mt-4">
          <p className="font-serif text-lg font-semibold text-[#241B1D]">
            No sarees match your current selection.
          </p>
          <p className="text-xs sm:text-sm text-stone-500">
            Reset weave filters or try another silk search term.
          </p>
          <button
    type="button"
    onClick={handleResetFilters}
    className="inline-flex items-center justify-center min-h-[40px] px-5 py-2 border border-[#641C32] text-[#641C32] hover:bg-[#641C32] hover:text-white text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
  >
            View All Sarees
          </button>
        </div>}

      {
    /* Responsive Product Grid */
  }
      {!loading && !error && products.length > 0 && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-2">
          {products.map((saree) => {
    const isOutOfStock = saree.stock <= 0;
    const isJustAdded = Boolean(addedIds[saree.id]);
    const isLiked = isInWishlist(saree.id);
    return <article
      key={saree.id}
      className="group bg-white border border-[#D4AF37]/30 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(59,16,31,0.11)] hover:border-[#641C32]/50"
    >
                {
      /* Saree Imagery */
    }
                <div className="relative aspect-3/4 w-full overflow-hidden bg-[#FFF8EE]">
                  {onSelectProduct ? <button
      type="button"
      onClick={() => onSelectProduct(saree)}
      className="block w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#641C32]"
      aria-label={`Inspect ${saree.name}`}
    >
                      <CatalogCardImage
      primarySrc={saree.images?.[0]}
      secondarySrc={saree.images?.[1]}
      alt={`${saree.name} \u2014 ${saree.fabric}`}
      title={saree.name}
    />
                    </button> : <Link
      to={`/products/${saree.slug}`}
      className="block w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#641C32]"
    >
                      <CatalogCardImage
      primarySrc={saree.images?.[0]}
      secondarySrc={saree.images?.[1]}
      alt={`${saree.name} \u2014 ${saree.fabric}`}
      title={saree.name}
    />
                    </Link>}

                  {
      /* Max 1 Clean Text Tag */
    }
                  {saree.isBestSeller ? <span className="absolute top-3 left-3 bg-[#641C32] text-[#FFF8EE] text-[10px] font-bold px-2.5 py-0.5 rounded border border-[#D4AF37]/40 pointer-events-none">
                      Bestseller
                    </span> : saree.isNewArrival ? <span className="absolute top-3 left-3 bg-[#FFF8EE] text-[#641C32] text-[10px] font-bold px-2.5 py-0.5 rounded border border-[#D4AF37]/50 pointer-events-none">
                      New Arrival
                    </span> : null}

                  {
      /* Wishlist Toggle */
    }
                  <button
      type="button"
      onClick={() => toggleWishlist(saree)}
      aria-label={isLiked ? `Remove ${saree.name} from wishlist` : `Save ${saree.name} to wishlist`}
      aria-pressed={isLiked}
      className={`absolute top-2.5 right-2.5 w-10 h-10 flex items-center justify-center rounded-full transition-colors duration-200 shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#641C32] ${isLiked ? "bg-[#FFF8EE] text-[#641C32] border border-[#641C32]/30" : "bg-white/90 text-[#241B1D] hover:text-[#641C32] hover:bg-white"}`}
    >
                    <Heart
      className={`w-4 h-4 ${isLiked ? "fill-current text-[#641C32]" : ""}`}
    />
                  </button>
                </div>

                {
      /* Uniform Metadata & Purchase Row */
    }
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#99791D] uppercase tracking-wider truncate">
                      {saree.fabric} · {saree.color}
                    </p>

                    {onSelectProduct ? <button
      type="button"
      onClick={() => onSelectProduct(saree)}
      className="mt-1 text-left font-semibold text-sm sm:text-base text-[#241B1D] group-hover:text-[#641C32] transition-colors line-clamp-2 leading-snug cursor-pointer"
    >
                        {saree.name}
                      </button> : <Link
      to={`/products/${saree.slug}`}
      className="mt-1 block font-semibold text-sm sm:text-base text-[#241B1D] group-hover:text-[#641C32] transition-colors line-clamp-2 leading-snug"
    >
                        {saree.name}
                      </Link>}

                    <div className="flex items-center justify-between gap-2 mt-1.5 text-xs text-stone-500">
                      <span className="truncate">
                        {saree.occasion} · {isOutOfStock ? "Out of stock" : "In stock"}
                      </span>
                      <span className="inline-flex items-center gap-0.5 font-semibold text-[#99791D] shrink-0 tabular-nums">
                        <Star className="w-3 h-3 fill-[#D4AF37] text-[#D4AF37]" />
                        <span>{saree.rating.toFixed(1)}</span>
                      </span>
                    </div>
                  </div>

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
export default ProductCatalog;

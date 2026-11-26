import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Filter,
  ArrowUpDown,
  Search as SearchIcon,
  X,
  Sparkles,
  ChevronDown
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { productService } from "../../services/productService";
import { ProductCard } from "../../components/products/ProductCard";
import { QuickViewModal } from "../../components/products/QuickViewModal";
import {
  SidebarFilter,
  matchesFabricFilter,
  matchesColorFilter,
  matchesOccasionFilter
} from "../../components/products/SidebarFilter";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { ScrollReveal } from "../../components/common/ScrollReveal";
import { fuzzySearchProducts } from "../../utils/fuzzySearch";
import { computeRecommendedProducts, getUserInterestProfile } from "../../utils/recentViews";
const QUICK_SEARCH_TAGS = [
  { label: "Kadwa Banarasi", query: "Kadwa", type: "technique" },
  { label: "Korvai Kanjivaram", query: "Korvai", type: "technique" },
  { label: "Pastel Chanderi", query: "Chanderi", type: "fabric" },
  { label: "Khaddi Georgette", query: "Khaddi", type: "technique" },
  { label: "Bridal Crimson", query: "Bridal", type: "category" },
  { label: "Under \u20B915,000", query: "15000", type: "price" },
  { label: "Jamdani Handloom", query: "Jamdani", type: "technique" }
];
const PAGE_SIZE = 9;
const productGridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.065,
      delayChildren: 0.04
    }
  }
};
const productCardVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.97 },
  visible: (columnIndex = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.44,
      delay: columnIndex * 0.065,
      ease: [0.16, 1, 0.3, 1]
    }
  })
};
export const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [recentViewsTick, setRecentViewsTick] = useState(0);
  const prefersReduced = useReducedMotion();
  useEffect(() => {
    const onViewsUpdated = () => setRecentViewsTick((t) => t + 1);
    window.addEventListener("md-recent-views-updated", onViewsUpdated);
    window.addEventListener("saree_session_recently_viewed_changed", onViewsUpdated);
    return () => {
      window.removeEventListener("md-recent-views-updated", onViewsUpdated);
      window.removeEventListener("saree_session_recently_viewed_changed", onViewsUpdated);
    };
  }, []);
  const searchQuery = searchParams.get("q") || searchParams.get("search") || "";
  const filterBy = searchParams.get("filterBy") || "all";
  const selectedCategory = searchParams.get("category") || "all";
  const selectedTechnique = searchParams.get("technique") || searchParams.get("weavingTechnique") || "all";
  const selectedFabric = searchParams.get("fabric") || "all";
  const selectedOccasion = searchParams.get("occasion") || "all";
  const selectedColor = searchParams.get("color") || "all";
  const selectedArtisan = searchParams.get("artisan") || "all";
  const sortBy = searchParams.get("sort") || "popular";
  const minPrice = Number(searchParams.get("minPrice")) || 0;
  const maxPrice = Number(searchParams.get("maxPrice")) || 6e4;
  const inStockOnly = searchParams.get("inStock") === "true";
  const [searchInput, setSearchInput] = useState(searchQuery);
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    searchQuery,
    selectedCategory,
    selectedTechnique,
    selectedFabric,
    selectedOccasion,
    selectedColor,
    selectedArtisan,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy
  ]);
  useEffect(() => {
    setLoading(true);
    productService.getProducts().then((prods) => setProducts(prods)).finally(() => setLoading(false));
  }, []);
  const filterValues = {
    category: selectedCategory,
    weavingTechnique: selectedTechnique,
    fabricType: selectedFabric,
    occasion: selectedOccasion,
    color: selectedColor,
    sortBy,
    minPrice,
    maxPrice,
    artisan: selectedArtisan,
    inStockOnly,
    searchQuery
  };
  const handleFilterChange = (newFilters) => {
    const newParams = new URLSearchParams(searchParams);
    if (newFilters.category && newFilters.category !== "all") {
      newParams.set("category", newFilters.category);
    } else {
      newParams.delete("category");
    }
    if (newFilters.weavingTechnique && newFilters.weavingTechnique !== "all") {
      newParams.set("technique", newFilters.weavingTechnique);
    } else {
      newParams.delete("technique");
      newParams.delete("weavingTechnique");
    }
    if (newFilters.fabricType && newFilters.fabricType !== "all") {
      newParams.set("fabric", newFilters.fabricType);
    } else {
      newParams.delete("fabric");
    }
    if (newFilters.occasion && newFilters.occasion !== "all") {
      newParams.set("occasion", newFilters.occasion);
    } else {
      newParams.delete("occasion");
    }
    if (newFilters.color && newFilters.color !== "all") {
      newParams.set("color", newFilters.color);
    } else {
      newParams.delete("color");
    }
    if (newFilters.artisan && newFilters.artisan !== "all") {
      newParams.set("artisan", newFilters.artisan);
    } else {
      newParams.delete("artisan");
    }
    if (newFilters.minPrice > 0) {
      newParams.set("minPrice", String(newFilters.minPrice));
    } else {
      newParams.delete("minPrice");
    }
    if (newFilters.maxPrice < 6e4) {
      newParams.set("maxPrice", String(newFilters.maxPrice));
    } else {
      newParams.delete("maxPrice");
    }
    if (newFilters.inStockOnly) {
      newParams.set("inStock", "true");
    } else {
      newParams.delete("inStock");
    }
    if (newFilters.sortBy) {
      newParams.set("sort", newFilters.sortBy);
    }
    setSearchParams(newParams);
  };
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchInput.trim()) {
      newParams.set("q", searchInput.trim());
    } else {
      newParams.delete("q");
      newParams.delete("search");
    }
    setSearchParams(newParams);
  };
  const handleQuickTagClick = (tag) => {
    const newParams = new URLSearchParams(searchParams);
    if (tag.type === "technique") {
      newParams.set("technique", tag.query);
    } else if (tag.type === "category") {
      newParams.set("category", "bridal-heritage");
    } else if (tag.type === "fabric") {
      newParams.set("fabric", tag.query);
    } else if (tag.type === "price") {
      newParams.set("maxPrice", tag.query);
    } else {
      newParams.set("q", tag.query);
    }
    setSearchParams(newParams);
  };
  const clearSearch = () => {
    setSearchInput("");
    const newParams = new URLSearchParams(searchParams);
    newParams.delete("q");
    newParams.delete("search");
    setSearchParams(newParams);
  };
  const clearAllFilters = () => {
    const newParams = new URLSearchParams();
    if (sortBy !== "popular") newParams.set("sort", sortBy);
    setSearchInput("");
    setSearchParams(newParams);
  };
  const handleSortChange = (newSort) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("sort", newSort);
    setSearchParams(newParams);
  };
  const { filteredProducts, correctedTerms, hasTypoCorrection } = useMemo(() => {
    let baseList = products;
    let terms = [];
    let typoCorrected = false;
    if (searchQuery.trim()) {
      const fuzzyScope = filterBy === "material" ? "fabric" : filterBy === "color" ? "color" : "all";
      const fuzzyRes = fuzzySearchProducts(products, searchQuery, fuzzyScope);
      baseList = fuzzyRes.results.map((r) => r.product);
      terms = fuzzyRes.correctedTerms;
      typoCorrected = fuzzyRes.hasTypoCorrection;
    }
    const narrowed = baseList.filter((p) => {
      if (selectedCategory !== "all") {
        const catLower = selectedCategory.toLowerCase();
        const pCatLower = (p.category || "").toLowerCase();
        if (pCatLower !== catLower && !pCatLower.includes(catLower)) {
          return false;
        }
      }
      if (selectedTechnique !== "all") {
        const tq = selectedTechnique.toLowerCase().trim();
        const matchesTechnique = p.weavingTechnique?.toLowerCase().includes(tq) || p.specifications?.Weave?.toLowerCase().includes(tq) || p.description?.toLowerCase().includes(tq);
        if (!matchesTechnique) return false;
      }
      if (p.price < minPrice || p.price > maxPrice) {
        return false;
      }
      if (!matchesFabricFilter(p, selectedFabric)) {
        return false;
      }
      if (!matchesOccasionFilter(p, selectedOccasion)) {
        return false;
      }
      if (!matchesColorFilter(p, selectedColor)) {
        return false;
      }
      if (selectedArtisan !== "all") {
        const q = selectedArtisan.toLowerCase();
        const artisanMatch = p.artisan?.toLowerCase().includes(q) || p.artisan?.toLowerCase().includes(q) || p.specifications?.Artisan?.toLowerCase().includes(q) || p.specifications?.Origin?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q);
        if (!artisanMatch) return false;
      }
      if (inStockOnly && p.stock <= 0) {
        return false;
      }
      return true;
    });
    const sorted = searchQuery.trim() && sortBy === "popular" ? narrowed : [...narrowed].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "newest")
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0);
    });
    return {
      filteredProducts: sorted,
      correctedTerms: terms,
      hasTypoCorrection: typoCorrected
    };
  }, [
    products,
    searchQuery,
    filterBy,
    selectedCategory,
    selectedTechnique,
    selectedFabric,
    selectedOccasion,
    selectedColor,
    selectedArtisan,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy
  ]);
  const { interestProfile, personalizedMatches } = useMemo(() => {
    const profile = getUserInterestProfile();
    const matches = profile.viewedCount > 0 ? computeRecommendedProducts(products, 4) : [];
    return { interestProfile: profile, personalizedMatches: matches };
  }, [products, recentViewsTick]);
  const displayedProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount]
  );
  const remainingCount = Math.max(0, filteredProducts.length - displayedProducts.length);
  const activeFilterCount = (selectedCategory !== "all" ? 1 : 0) + (selectedTechnique !== "all" ? 1 : 0) + (selectedFabric !== "all" ? 1 : 0) + (selectedOccasion !== "all" ? 1 : 0) + (selectedColor !== "all" ? 1 : 0) + (selectedArtisan !== "all" ? 1 : 0) + (minPrice > 0 || maxPrice < 6e4 ? 1 : 0) + (inStockOnly ? 1 : 0) + (searchQuery.trim() ? 1 : 0);
  return <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-12 pb-24 lg:pb-12">
      {
    /* 1. COMPREHENSIVE SEARCH BAR & QUICK FILTERS */
  }
      <ScrollReveal immediate distance={12} duration={0.4}>
      <div className="mb-6 sm:mb-8 bg-white border border-[#D4AF37]/35 rounded-2xl p-3.5 sm:p-6 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="relative max-w-3xl mx-auto">
          <div className="relative flex items-center">
            <SearchIcon className="absolute left-3.5 sm:left-4 w-4 h-4 sm:w-5 sm:h-5 text-stone-400 pointer-events-none" />
            <input
    type="text"
    placeholder="Search Kosa, Banarasi, Tussar, color..."
    value={searchInput}
    onChange={(e) => setSearchInput(e.target.value)}
    className="w-full pl-10 pr-24 sm:pl-12 sm:pr-28 py-3 sm:py-4 bg-[#FFF8EE]/60 border border-[#D4AF37]/40 focus:border-[#641C32] rounded-2xl text-xs sm:text-sm text-[#241B1D] placeholder:text-stone-400 focus:outline-none focus:ring-3 focus:ring-[#641C32]/15 shadow-2xs transition-all"
  />
            {searchInput && <button
    type="button"
    onClick={clearSearch}
    className="absolute right-[72px] sm:right-20 p-1.5 text-stone-400 hover:text-stone-600 rounded-full hover:bg-stone-100 cursor-pointer"
    aria-label="Clear search"
  >
                <X className="w-4 h-4" />
              </button>}
            <button
    type="submit"
    className="absolute right-1.5 sm:right-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-[#641C32] hover:bg-[#3B101F] text-white text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
  >
              Search
            </button>
          </div>
        </form>

        {
    /* Quick Recommendation Filter Tags */
  }
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          <span className="text-[11px] font-semibold text-[#99791D] uppercase tracking-wider mr-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#D4AF37]" />
            Popular:
          </span>
          {QUICK_SEARCH_TAGS.map((tag) => <button
    key={tag.label}
    type="button"
    onClick={() => handleQuickTagClick(tag)}
    className="px-2.5 py-1 bg-[#FFF8EE] hover:bg-[#641C32] hover:text-white text-[#241B1D] text-xs font-medium rounded-lg border border-[#D4AF37]/30 transition-colors cursor-pointer"
  >
              {tag.label}
            </button>)}
        </div>
      </div>
      </ScrollReveal>

      {
    /* 2. PAGE HEADER & RESULT CONTROLS */
  }
      <div className="border-b border-[#D4AF37]/25 pb-5 mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#241B1D]">
              Handcrafted Saree Collection
            </h1>
            {selectedCategory !== "all" && <span className="hidden sm:inline-block text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-[#FFF8EE] text-[#641C32] border border-[#D4AF37]/50">
                {selectedCategory.replace(/-/g, " ").toUpperCase()}
              </span>}
          </div>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Showing{" "}
            <span className="font-semibold text-[#641C32] font-mono tabular-nums">
              {displayedProducts.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[#241B1D] font-mono tabular-nums">
              {filteredProducts.length}
            </span>{" "}
            authentic heirloom sarees
            {selectedTechnique !== "all" && <span className="text-[#641C32] font-medium ml-1">
                with {selectedTechnique} weaving
              </span>}
            {searchQuery && <span className="ml-1 text-stone-600">
                matching &ldquo;<span className="font-medium text-[#241B1D]">{searchQuery}</span>&rdquo;
              </span>}
          </p>
          {hasTypoCorrection && correctedTerms.length > 0 && <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-amber-900 bg-amber-50 border border-amber-200 px-3 py-1 rounded-lg">
              <Sparkles className="w-3.5 h-3.5 text-[#881930] shrink-0" />
              <span>
                Showing sarees for <strong>{correctedTerms.join(", ")}</strong>
              </span>
            </p>}
        </div>

        {
    /* Controls: Mobile Filter Button + Sort Select */
  }
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <Button
    onClick={() => setMobileFilterOpen(true)}
    variant="outline"
    size="sm"
    className="lg:hidden flex items-center gap-2 cursor-pointer relative"
  >
            <Filter className="w-4 h-4 text-[#641C32]" />
            <span>Filter Sarees</span>
            {activeFilterCount > 0 && <span className="ml-1 px-1.5 py-0.2 bg-[#641C32] text-white text-[10px] font-bold rounded-full">
                {activeFilterCount}
              </span>}
          </Button>

          {
    /* Sort Selector */
  }
          <div className="flex items-center gap-2 text-xs bg-white border border-[#D4AF37]/40 px-3 py-2 rounded-xl shadow-2xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#641C32]" />
            <span className="text-stone-500 hidden sm:inline">Sort:</span>
            <select
    value={sortBy}
    onChange={(e) => handleSortChange(e.target.value)}
    className="bg-transparent font-semibold text-[#241B1D] focus:outline-none cursor-pointer"
  >
              <option value="popular">Most Popular</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {
    /* Fabric Type Quick Filter Ribbon */
  }
      <div className="mb-8 pb-3 border-b border-[#D4AF37]/20 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
        <span className="text-xs font-bold text-[#3B101F] uppercase tracking-wider whitespace-nowrap shrink-0 flex items-center gap-1.5 pr-2 border-r border-[#D4AF37]/40">
          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Fabric:</span>
        </span>

        {[
    { id: "all", label: "All Fabrics" },
    { id: "Silk", label: "Silk" },
    { id: "Tussar", label: "Tussar Silk" },
    { id: "Georgette", label: "Georgette" },
    { id: "Chiffon", label: "Chiffon" },
    { id: "Cotton", label: "Cotton" },
    { id: "Chanderi", label: "Chanderi" },
    { id: "Organza", label: "Organza" }
  ].map((fab) => {
    const isSelected = fab.id === "all" ? !selectedFabric || selectedFabric === "all" : selectedFabric.toLowerCase() === fab.id.toLowerCase();
    return <button
      key={fab.id}
      type="button"
      onClick={() => {
        const newParams = new URLSearchParams(searchParams);
        if (fab.id === "all") {
          newParams.delete("fabric");
        } else {
          newParams.set("fabric", fab.id);
        }
        setSearchParams(newParams);
      }}
      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${isSelected ? "bg-[#641C32] text-white font-bold shadow-xs border border-[#D4AF37]/40" : "bg-white text-[#241B1D] border border-[#D4AF37]/30 hover:border-[#641C32] hover:text-[#641C32]"}`}
    >
              {fab.label}
            </button>;
  })}
      </div>

      {
    /* 3. MAIN GRID: FILTER SIDEBAR + PRODUCTS LISTING */
  }
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="hidden lg:block lg:col-span-1 self-start sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto no-scrollbar">
          <SidebarFilter
    filters={filterValues}
    onChange={handleFilterChange}
    onReset={clearAllFilters}
    totalResults={filteredProducts.length}
    products={products}
    currentSort={sortBy}
    onSortChange={handleSortChange}
  />
        </aside>

        {
    /* Product Cards Grid with Staggered Reveal & Load More */
  }
        <section className="lg:col-span-3 space-y-8">
          {loading ? <Loader message="Loading exquisite handlooms..." /> : filteredProducts.length === 0 ? <EmptyState
    title="No Sarees Found"
    description="No handloom sarees match your active category, price range, weaving technique, or search query. Try resetting filters to explore our full royal collection."
    actionText="Reset All Filters"
    onAction={clearAllFilters}
  /> : <>
              <motion.div
    key={`${selectedCategory}-${selectedFabric}-${selectedTechnique}-${selectedOccasion}-${selectedColor}-${selectedArtisan}-${sortBy}-${searchQuery}`}
    variants={productGridVariants}
    initial={prefersReduced ? false : "hidden"}
    whileInView="visible"
    viewport={{ once: true, amount: 0.04 }}
    className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6 lg:gap-8"
  >
                {displayedProducts.map((p, idx) => <motion.div
    key={p.id}
    custom={idx % 3}
    variants={productCardVariants}
    initial={prefersReduced ? false : "hidden"}
    whileInView="visible"
    viewport={{ once: true, amount: 0.08 }}
    className="animate-on-scroll h-full"
  >
                    <ProductCard
    product={p}
    onQuickView={setQuickViewProduct}
    enableHoverQuickView={true}
  />
                  </motion.div>)}
              </motion.div>

              {
    /* Pagination / Load More Controls */
  }
              {remainingCount > 0 && <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Button
    type="button"
    variant="luxury"
    size="lg"
    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
    className="px-8"
  >
                    <span>
                      Load More Sarees ({Math.min(PAGE_SIZE, remainingCount)} of {remainingCount} more)
                    </span>
                    <ChevronDown className="w-4 h-4 ml-2 text-[#D4AF37]" />
                  </Button>
                  <button
    type="button"
    onClick={() => setVisibleCount(filteredProducts.length)}
    className="text-xs font-semibold text-[#641C32] hover:underline cursor-pointer px-3 py-2"
  >
                    Show All {filteredProducts.length} Designs
                  </button>
                </div>}
            </>}

          {
    /* Mobile Sticky Floating Filter & Sort Bar */
  }
          <div className="lg:hidden fixed bottom-[72px] left-1/2 -translate-x-1/2 z-30">
            <button
    type="button"
    onClick={() => setMobileFilterOpen(true)}
    className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#641C32] hover:bg-[#3B101F] text-white text-xs font-bold shadow-xl transition-transform active:scale-95 cursor-pointer border border-[#D4AF37]/60 whitespace-nowrap"
  >
              <Filter className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Filters &amp; Sort</span>
              {activeFilterCount > 0 && <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#241B1D] text-[10px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>}
            </button>
          </div>
        </section>
      </div>

      {
    /* 4. MOBILE SEARCH & FILTER DRAWER */
  }
      <AnimatePresence>
        {mobileFilterOpen && <div className="fixed inset-0 z-50 overflow-hidden lg:hidden">
            <motion.div
    initial={prefersReduced ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0 }}
    transition={{ duration: 0.22 }}
    className="fixed inset-0 bg-[#241B1D]/60 backdrop-blur-xs"
    onClick={() => setMobileFilterOpen(false)}
  />
            <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10 pointer-events-none">
              <motion.div
    initial={prefersReduced ? false : { x: "100%" }}
    animate={{ x: 0 }}
    exit={prefersReduced ? void 0 : { x: "100%" }}
    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    className="pointer-events-auto w-screen max-w-md bg-white shadow-2xl p-3 sm:p-4 overflow-y-auto"
  >
                <SidebarFilter
    isMobileModal
    onCloseMobile={() => setMobileFilterOpen(false)}
    filters={filterValues}
    onChange={handleFilterChange}
    onReset={clearAllFilters}
    totalResults={filteredProducts.length}
    products={products}
    currentSort={sortBy}
    onSortChange={handleSortChange}
  />
              </motion.div>
            </div>
          </div>}
      </AnimatePresence>

      {
    /* Quick View Modal */
  }
      <QuickViewModal
    product={quickViewProduct}
    isOpen={!!quickViewProduct}
    onClose={() => setQuickViewProduct(null)}
  />

      {
    /* Personalized Suggestions Based on Viewed Sarees */
  }
      {personalizedMatches.length > 0 && <section className="mt-14 pt-8 border-t border-[#D4AF37]/30 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#99791D]">
                <Sparkles className="w-3.5 h-3.5 text-[#641C32]" />
                <span>Recommended For Your Taste</span>
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#241B1D] mt-0.5">
                More Sarees Matching What You Viewed
              </h2>
              {(interestProfile.topFabrics.length > 0 || interestProfile.topOccasions.length > 0) && <p className="text-xs text-stone-500 mt-0.5">
                  Based on your browsing in{" "}
                  <strong className="text-[#641C32]">
                    {[...interestProfile.topFabrics.slice(0, 2), ...interestProfile.topOccasions.slice(0, 1)].filter(Boolean).join(", ")}
                  </strong>
                </p>}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {personalizedMatches.map((rec) => <ProductCard
    key={`rec-${rec.id}`}
    product={rec}
    onQuickView={setQuickViewProduct}
  />)}
          </div>
        </section>}
    </div>;
};
export default Products;

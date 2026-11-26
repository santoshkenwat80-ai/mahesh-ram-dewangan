import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search as SearchIcon, X, SlidersHorizontal } from "lucide-react";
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
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { ScrollReveal } from "../../components/common/ScrollReveal";
import { fuzzySearchProducts } from "../../utils/fuzzySearch";
export const Search = () => {
  const prefersReduced = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || searchParams.get("search") || "";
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
  const [inputValue, setInputValue] = useState(query);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  useEffect(() => {
    setInputValue(query);
  }, [query]);
  useEffect(() => {
    setLoading(true);
    productService.getProducts().then(setProducts).finally(() => setLoading(false));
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
    searchQuery: query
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
  const handleSortChange = (newSort) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("sort", newSort);
    setSearchParams(newParams);
  };
  const clearFilters = () => {
    const newParams = new URLSearchParams();
    if (query) newParams.set("q", query);
    setSearchParams(newParams);
  };
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (inputValue.trim()) {
      newParams.set("q", inputValue.trim());
    } else {
      newParams.delete("q");
    }
    setSearchParams(newParams);
  };
  const handleClear = () => {
    setInputValue("");
    setSearchParams({});
  };
  const { filteredProducts, correctedTerms, hasTypoCorrection } = useMemo(() => {
    let baseList = products;
    let terms = [];
    let typoCorrected = false;
    if (query.trim()) {
      const fuzzyScope = filterBy === "material" ? "fabric" : filterBy === "color" ? "color" : "all";
      const fuzzyRes = fuzzySearchProducts(products, query, fuzzyScope);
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
        const techMatch = p.weavingTechnique?.toLowerCase().includes(tq) || p.specifications?.Weave?.toLowerCase().includes(tq) || p.description?.toLowerCase().includes(tq);
        if (!techMatch) return false;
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
      if (p.price < minPrice || p.price > maxPrice) {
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
    const sorted = query.trim() && sortBy === "popular" ? narrowed : [...narrowed].sort((a, b) => {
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
    query,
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
  const activeFilterCount = (selectedCategory !== "all" ? 1 : 0) + (selectedTechnique !== "all" ? 1 : 0) + (selectedFabric !== "all" ? 1 : 0) + (selectedOccasion !== "all" ? 1 : 0) + (selectedColor !== "all" ? 1 : 0) + (selectedArtisan !== "all" ? 1 : 0) + (minPrice > 0 || maxPrice < 6e4 ? 1 : 0) + (inStockOnly ? 1 : 0);
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      {
    /* Search Header Form */
  }
      <ScrollReveal immediate distance={12} duration={0.4} className="max-w-3xl mx-auto text-center mb-10">
        <h1 className="font-serif text-3xl font-bold text-stone-900 mb-2">
          Discover Heirloom Sarees
        </h1>
        <p className="text-xs text-stone-500 mb-5">
          Browse by category, weaving technique (Kadwa, Korvai, Katan), price range, or weaver guilds.
        </p>

        <form onSubmit={handleSearchSubmit} className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
          <input
    type="text"
    value={inputValue}
    onChange={(e) => setInputValue(e.target.value)}
    placeholder="Search by weave, fabric, artisan, or color (e.g. Kadwa Banarasi, Korvai Kanjivaram)..."
    className="w-full pl-12 pr-28 py-3.5 bg-white border border-stone-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#881930] shadow-xs"
  />
          {inputValue && <button
    type="button"
    onClick={handleClear}
    className="absolute right-24 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600 cursor-pointer"
  >
              <X className="w-4 h-4" />
            </button>}
          <button
    type="submit"
    className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2 bg-[#6b1426] text-white text-xs font-semibold rounded-lg hover:bg-[#520f1d] cursor-pointer shadow-2xs"
  >
            Search
          </button>
        </form>

          {
    /* Quick Suggestion Chips */
  }
        <div className="flex flex-wrap justify-center gap-1.5 mt-4">
          <span className="text-[11px] text-stone-400 self-center mr-1">Trending:</span>
          {["Kadwa Banarasi", "Korvai Kanjivaram", "Chanderi", "Bridal Heritage", "Under \u20B920,000"].map((term) => <button
    key={term}
    type="button"
    onClick={() => {
      if (term === "Under \u20B920,000") {
        handleFilterChange({ ...filterValues, maxPrice: 2e4 });
      } else if (term === "Kadwa Banarasi") {
        handleFilterChange({ ...filterValues, weavingTechnique: "Kadwa Brocade" });
      } else if (term === "Korvai Kanjivaram") {
        handleFilterChange({ ...filterValues, weavingTechnique: "Korvai Interlock" });
      } else {
        setInputValue(term);
        const newParams = new URLSearchParams(searchParams);
        newParams.set("q", term);
        setSearchParams(newParams);
      }
    }}
    className="px-2.5 py-1 bg-stone-100 hover:bg-[#f5eedf] hover:text-[#6b1426] rounded-full text-[11px] text-stone-600 transition-colors cursor-pointer"
  >
              {term}
            </button>)}
        </div>

        {hasTypoCorrection && correctedTerms.length > 0 && <p className="mt-3 text-xs text-amber-900 bg-amber-50 border border-amber-200 inline-block px-3.5 py-1.5 rounded-full">
            Showing results for <strong>{correctedTerms.join(", ")}</strong> (understood from &ldquo;{query}&rdquo;)
          </p>}
      </ScrollReveal>

      {
    /* Main Grid: SidebarFilter + Results */
  }
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {
    /* Desktop SidebarFilter Component */
  }
        <aside className="hidden lg:block lg:col-span-1 self-start sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto no-scrollbar">
          <SidebarFilter
    filters={filterValues}
    onChange={handleFilterChange}
    onReset={clearFilters}
    totalResults={filteredProducts.length}
    products={products}
    currentSort={sortBy}
    onSortChange={handleSortChange}
  />
        </aside>

        {
    /* Results Area */
  }
        <section className="lg:col-span-3">
          {
    /* Mobile Filter Toggle */
  }
          <div className="lg:hidden flex items-center justify-between mb-4 pb-3 border-b border-stone-200">
            <span className="text-xs text-stone-500">
              Found <strong>{filteredProducts.length}</strong> matching sarees
            </span>
            <button
    type="button"
    onClick={() => setMobileFilterOpen(true)}
    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 text-stone-800 rounded-lg text-xs font-semibold cursor-pointer"
  >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#881930]" />
              <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}</span>
            </button>
          </div>

          {loading ? <Loader message="Searching handloom catalogue..." /> : filteredProducts.length === 0 ? <EmptyState
    title="No Matching Sarees Found"
    description="No sarees match your current search query and filter criteria. Try broadening your category, weaving technique, or price range options."
    actionText="Reset All Filters"
    onAction={clearFilters}
  /> : <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
              {filteredProducts.map((p, idx) => <ScrollReveal
    key={p.id}
    index={idx}
    distance={14}
    duration={0.36}
    className="h-full"
  >
                  <ProductCard
    product={p}
    onQuickView={setQuickViewProduct}
  />
                </ScrollReveal>)}
            </div>}
        </section>
      </div>

      {
    /* Mobile Drawer */
  }
      <AnimatePresence>
        {mobileFilterOpen && <div className="fixed inset-0 z-50 overflow-hidden lg:hidden">
            <motion.div
    initial={prefersReduced ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0 }}
    transition={{ duration: 0.22 }}
    className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
    onClick={() => setMobileFilterOpen(false)}
  />
            <div className="fixed inset-y-0 right-0 max-w-full flex pl-10 pointer-events-none">
              <motion.div
    initial={prefersReduced ? false : { x: "100%" }}
    animate={{ x: 0 }}
    exit={prefersReduced ? void 0 : { x: "100%" }}
    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    className="pointer-events-auto w-screen max-w-md bg-white shadow-2xl p-4 overflow-y-auto"
  >
                <SidebarFilter
    isMobileModal
    onCloseMobile={() => setMobileFilterOpen(false)}
    filters={filterValues}
    onChange={handleFilterChange}
    onReset={clearFilters}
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
    </div>;
};
export default Search;

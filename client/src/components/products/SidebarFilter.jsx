import { useState, useEffect, useMemo } from "react";
import {
  SlidersHorizontal,
  X,
  RotateCcw,
  IndianRupee,
  Sparkles,
  Palette,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronUp,
  Calendar,
  CheckCircle2,
  PackageCheck
} from "lucide-react";
import { formatINR } from "../../utils/currency";
export const SORT_OPTIONS = [
  { id: "popular", label: "Most Popular", sublabel: "Featured" },
  { id: "price-asc", label: "Price: Low to High", sublabel: "Budget" },
  { id: "price-desc", label: "Price: High to Low", sublabel: "Heirloom" },
  { id: "rating", label: "Highest Rated", sublabel: "Top Rated" },
  { id: "newest", label: "Newest Arrivals", sublabel: "Latest" }
];
export const PRICE_BRACKETS = [
  { label: "All Prices", min: 0, max: 6e4 },
  { label: "Under \u20B910,000", min: 0, max: 1e4 },
  { label: "\u20B910,000 \u2013 \u20B918,000", min: 1e4, max: 18e3 },
  { label: "\u20B918,000 \u2013 \u20B925,000", min: 18e3, max: 25e3 },
  { label: "Above \u20B925,000", min: 25e3, max: 6e4 }
];
export const MATERIAL_OPTIONS = [
  { id: "all", name: "All Fabrics", sublabel: "Complete handloom catalog" },
  { id: "Silk", name: "Silk", sublabel: "Banarasi, Kanjivaram & Mulberry" },
  { id: "Tussar", name: "Tussar & Kosa", sublabel: "Wild handspun Champa silk" },
  { id: "Chanderi", name: "Chanderi", sublabel: "Lustrous tissue & gossamer" },
  { id: "Georgette", name: "Georgette", sublabel: "Khaddi & fluid weaves" },
  { id: "Chiffon", name: "Chiffon", sublabel: "Lightweight sheer drape" },
  { id: "Cotton", name: "Cotton", sublabel: "Jamdani & breathable cotton" },
  { id: "Organza", name: "Organza", sublabel: "Crisp translucent silk" }
];
export const OCCASION_OPTIONS = [
  { id: "all", name: "All Occasions", sublabel: "Every celebration" },
  { id: "Wedding", name: "Wedding", sublabel: "Bridal & trousseau" },
  { id: "Festive", name: "Festive", sublabel: "Diwali & pooja rituals" },
  { id: "Party Wear", name: "Party Wear", sublabel: "Receptions & evenings" },
  { id: "Casual", name: "Casual", sublabel: "Everyday handloom comfort" }
];
export const COLOR_OPTIONS = [
  { id: "all", name: "All", fullName: "All Colors", hex: "#64748B" },
  { id: "red", name: "Red", fullName: "Red & Maroon", hex: "#881930" },
  { id: "pink", name: "Pink", fullName: "Rani & Rose Pink", hex: "#DB2777" },
  { id: "blue", name: "Blue", fullName: "Royal Navy Blue", hex: "#1E3A8A" },
  { id: "green", name: "Green", fullName: "Emerald Green", hex: "#047857" },
  { id: "yellow", name: "Yellow", fullName: "Mustard & Yellow", hex: "#D97706" },
  { id: "gold", name: "Gold", fullName: "Gold & Zari", hex: "#D4AF37" },
  { id: "white", name: "Ivory", fullName: "Ivory & Cream", hex: "#F8F6F0", dotBorder: true },
  { id: "purple", name: "Purple", fullName: "Plum & Purple", hex: "#7E22CE" }
];
export const CATEGORY_OPTIONS = [
  { slug: "all", name: "All Categories" },
  { slug: "banarasi-silk", name: "Banarasi Silk" },
  { slug: "kanjivaram-silk", name: "Kanjivaram Silk" },
  { slug: "chanderi-organza", name: "Chanderi & Organza" },
  { slug: "georgette-chiffon", name: "Georgette & Chiffon" },
  { slug: "bridal-heritage", name: "Bridal Heritage" },
  { slug: "handloom-cotton", name: "Handloom Cotton" }
];
export function matchesFabricFilter(product, fabricFilter) {
  if (!fabricFilter || fabricFilter === "all") return true;
  const matLower = fabricFilter.toLowerCase().trim();
  const hay = [
    product.fabric,
    product.fabricType,
    product.name,
    product.weavingTechnique,
    product.specifications?.Weave,
    product.specifications?.Material,
    product.specifications?.Fabric
  ].filter(Boolean).join(" ").toLowerCase();
  if (hay.includes(matLower)) return true;
  if (matLower === "tussar") {
    return /tussar|tassar|kosa|ghicha|wild silk/i.test(hay);
  }
  if (matLower === "silk" || matLower === "pure silk") {
    return /silk|katan|mulberry|tussar|kosa|banarasi|kanjivaram|paithani/i.test(hay);
  }
  if (matLower === "cotton") {
    return /cotton|jamdani|linen|muslin/i.test(hay);
  }
  if (matLower === "georgette") {
    return /georgette|khaddi/i.test(hay);
  }
  if (matLower === "chiffon") {
    return /chiffon/i.test(hay);
  }
  if (matLower === "chanderi") {
    return /chanderi/i.test(hay);
  }
  if (matLower === "organza") {
    return /organza|tissue/i.test(hay);
  }
  if (matLower.includes("banarasi")) {
    return /banarasi|katan/i.test(hay);
  }
  if (matLower.includes("kanjivaram") || matLower.includes("kanchipuram")) {
    return /kanjivaram|kanchipuram|korvai/i.test(hay);
  }
  return false;
}
export function matchesColorFilter(product, colorFilter) {
  if (!colorFilter || colorFilter === "all") return true;
  const colorKey = colorFilter.toLowerCase().trim();
  const hay = `${product.color || ""} ${product.name || ""} ${product.specifications?.Color || ""}`.toLowerCase();
  if (hay.includes(colorKey)) return true;
  if (colorKey === "red") return /red|maroon|crimson|scarlet|ruby/i.test(hay);
  if (colorKey === "pink") return /pink|rose|blush|rani|magenta/i.test(hay);
  if (colorKey === "blue") return /blue|navy|royal|indigo/i.test(hay);
  if (colorKey === "green") return /green|emerald|olive|mint/i.test(hay);
  if (colorKey === "yellow") return /yellow|mustard|amber/i.test(hay);
  if (colorKey === "white") return /white|ivory|cream|off-white/i.test(hay);
  if (colorKey === "gold") return /gold|zari|metallic|beige/i.test(hay);
  if (colorKey === "purple") return /purple|plum|violet|jamuni|lavender/i.test(hay);
  return false;
}
export function matchesOccasionFilter(product, occasionFilter) {
  if (!occasionFilter || occasionFilter === "all") return true;
  const occLower = occasionFilter.toLowerCase().trim();
  const pOccLower = (product.occasion || "").toLowerCase();
  const pNameLower = product.name.toLowerCase();
  const pCatLower = (product.category || "").toLowerCase();
  if (pOccLower.includes(occLower) || pNameLower.includes(occLower)) return true;
  if (occLower === "wedding" || occLower === "bridal") {
    return /wedding|bridal|dulhan|trousseau|shahi/i.test(`${pOccLower} ${pNameLower} ${pCatLower}`);
  }
  if (occLower === "festive") {
    return /festive|pooja|puja|diwali|celebration|traditional/i.test(`${pOccLower} ${pNameLower}`);
  }
  if (occLower === "casual") {
    return /casual|daily|office|cotton|comfort/i.test(`${pOccLower} ${pNameLower}`);
  }
  if (occLower.includes("party")) {
    return /party|reception|evening|cocktail/i.test(`${pOccLower} ${pNameLower}`);
  }
  return false;
}
const MAX_PRICE_CEILING = 6e4;
export const SidebarFilter = ({
  filters,
  onChange,
  onReset,
  totalResults,
  products,
  className = "",
  isMobileModal = false,
  onCloseMobile,
  currentSort = "popular",
  onSortChange
}) => {
  const [isMaterialExpanded, setIsMaterialExpanded] = useState(true);
  const [isPriceExpanded, setIsPriceExpanded] = useState(true);
  const [isColorExpanded, setIsColorExpanded] = useState(true);
  const [isOccasionExpanded, setIsOccasionExpanded] = useState(false);
  const [isSortExpanded, setIsSortExpanded] = useState(false);
  const [customMin, setCustomMin] = useState(filters.minPrice > 0 ? String(filters.minPrice) : "");
  const [customMax, setCustomMax] = useState(
    filters.maxPrice < MAX_PRICE_CEILING ? String(filters.maxPrice) : ""
  );
  useEffect(() => {
    setCustomMin(filters.minPrice > 0 ? String(filters.minPrice) : "");
    setCustomMax(filters.maxPrice < MAX_PRICE_CEILING ? String(filters.maxPrice) : "");
  }, [filters.minPrice, filters.maxPrice]);
  const activeSort = filters.sortBy || currentSort || "popular";
  const materialCounts = useMemo(() => {
    if (!products) return null;
    const map = {};
    for (const mat of MATERIAL_OPTIONS) {
      map[mat.id] = mat.id === "all" ? products.length : products.filter((p) => matchesFabricFilter(p, mat.id)).length;
    }
    return map;
  }, [products]);
  const colorCounts = useMemo(() => {
    if (!products) return null;
    const map = {};
    for (const c of COLOR_OPTIONS) {
      map[c.id] = c.id === "all" ? products.length : products.filter((p) => matchesColorFilter(p, c.id)).length;
    }
    return map;
  }, [products]);
  const handleSortSelect = (sortId) => {
    if (onSortChange) onSortChange(sortId);
    onChange({ ...filters, sortBy: sortId });
  };
  const handleMaterialSelect = (materialId) => {
    onChange({
      ...filters,
      fabricType: materialId === "all" || filters.fabricType?.toLowerCase() === materialId.toLowerCase() ? "all" : materialId
    });
  };
  const handleOccasionSelect = (occasionId) => {
    onChange({
      ...filters,
      occasion: occasionId === "all" || filters.occasion?.toLowerCase() === occasionId.toLowerCase() ? "all" : occasionId
    });
  };
  const handleColorSelect = (colorId) => {
    onChange({
      ...filters,
      color: colorId === "all" || filters.color?.toLowerCase() === colorId.toLowerCase() ? "all" : colorId
    });
  };
  const handleCategorySelect = (categorySlug) => {
    onChange({
      ...filters,
      category: categorySlug === "all" || filters.category === categorySlug ? "all" : categorySlug
    });
  };
  const handlePriceRangeChange = (maxVal) => {
    const safeMin = Math.min(filters.minPrice || 0, maxVal);
    onChange({ ...filters, minPrice: safeMin, maxPrice: maxVal });
  };
  const handlePriceBracketSelect = (min, max) => {
    onChange({ ...filters, minPrice: min, maxPrice: max });
  };
  const handleApplyCustomPrice = (e) => {
    e.preventDefault();
    const rawMin = customMin.trim() === "" ? 0 : Math.max(0, Number(customMin) || 0);
    const rawMax = customMax.trim() === "" ? MAX_PRICE_CEILING : Math.min(MAX_PRICE_CEILING, Math.max(0, Number(customMax) || MAX_PRICE_CEILING));
    const min = Math.min(rawMin, rawMax);
    const max = Math.max(rawMin, rawMax);
    onChange({
      ...filters,
      minPrice: min,
      maxPrice: max
    });
  };
  const selectedColorMeta = useMemo(
    () => COLOR_OPTIONS.find((c) => c.id.toLowerCase() === (filters.color || "").toLowerCase()),
    [filters.color]
  );
  const hasActiveFilters = Boolean(
    filters.fabricType && filters.fabricType !== "all" || filters.occasion && filters.occasion !== "all" || filters.color && filters.color !== "all" || filters.category && filters.category !== "all" || filters.weavingTechnique && filters.weavingTechnique !== "all" || filters.minPrice > 0 || filters.maxPrice < MAX_PRICE_CEILING || filters.inStockOnly
  );
  const sliderProgressPercent = Math.min(
    100,
    Math.max(0, (filters.maxPrice || MAX_PRICE_CEILING) / MAX_PRICE_CEILING * 100)
  );
  return <div
    className={`bg-white rounded-2xl border border-stone-200 overflow-hidden ${className}`}
    aria-label="Saree collection filters"
  >
      {
    /* 1. Header with Results Counter & Reset */
  }
      <div className="p-4 sm:p-5 border-b border-stone-200 bg-[#FCF9F5] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#881930]/10 text-[#881930] flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-serif font-bold text-sm sm:text-base text-stone-900 leading-tight">
              Refine Collection
            </h2>
            {totalResults !== void 0 && <p className="text-[11px] text-stone-500 font-medium mt-0.5">
                <span className="font-semibold text-stone-900 tabular-nums">{totalResults}</span>{" "}
                {totalResults === 1 ? "saree" : "sarees"} shown
              </p>}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {hasActiveFilters && <button
    type="button"
    onClick={onReset}
    className="inline-flex items-center gap-1 text-xs font-semibold text-[#881930] hover:text-[#520f1d] px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
    title="Clear all active filters"
  >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>}

          {isMobileModal && onCloseMobile && <button
    type="button"
    onClick={onCloseMobile}
    className="min-w-[40px] min-h-[40px] flex items-center justify-center text-stone-500 hover:text-stone-800 rounded-lg hover:bg-stone-100 cursor-pointer"
    aria-label="Close filters"
  >
              <X className="w-5 h-5" />
            </button>}
        </div>
      </div>

      {
    /* 2. Active Filter Summary Chips */
  }
      {hasActiveFilters && <div className="px-4 py-3 bg-stone-50/80 border-b border-stone-200/80 flex flex-wrap gap-1.5 items-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 mr-1">
            Active:
          </span>

          {filters.fabricType && filters.fabricType !== "all" && <button
    type="button"
    onClick={() => handleMaterialSelect(filters.fabricType)}
    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#881930] text-white rounded-md text-[11px] font-medium hover:bg-[#6b1426] transition-colors cursor-pointer"
  >
              <span>Material: {filters.fabricType}</span>
              <X className="w-3 h-3" />
            </button>}

          {(filters.minPrice > 0 || filters.maxPrice && filters.maxPrice < MAX_PRICE_CEILING) && <button
    type="button"
    onClick={() => onChange({ ...filters, minPrice: 0, maxPrice: MAX_PRICE_CEILING })}
    className="inline-flex items-center gap-1 px-2.5 py-1 bg-white text-[#881930] border border-[#881930]/30 rounded-md text-[11px] font-medium hover:bg-rose-50 transition-colors cursor-pointer tabular-nums"
  >
              <span>
                {formatINR(filters.minPrice || 0)} – {formatINR(filters.maxPrice || MAX_PRICE_CEILING)}
              </span>
              <X className="w-3 h-3" />
            </button>}

          {filters.color && filters.color !== "all" && <button
    type="button"
    onClick={() => handleColorSelect(filters.color)}
    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white text-stone-800 border border-stone-300 rounded-md text-[11px] font-medium hover:bg-stone-100 transition-colors cursor-pointer"
  >
              {selectedColorMeta && <span
    className={`w-2.5 h-2.5 rounded-full shrink-0 ${selectedColorMeta.dotBorder ? "border border-stone-400" : ""}`}
    style={{ backgroundColor: selectedColorMeta.hex }}
  />}
              <span className="capitalize">{selectedColorMeta?.fullName || filters.color}</span>
              <X className="w-3 h-3 text-stone-500" />
            </button>}

          {filters.occasion && filters.occasion !== "all" && <button
    type="button"
    onClick={() => handleOccasionSelect(filters.occasion)}
    className="inline-flex items-center gap-1 px-2.5 py-1 bg-white text-stone-800 border border-stone-300 rounded-md text-[11px] font-medium hover:bg-stone-100 transition-colors cursor-pointer"
  >
              <span>Occasion: {filters.occasion}</span>
              <X className="w-3 h-3 text-stone-500" />
            </button>}

          {filters.category && filters.category !== "all" && <button
    type="button"
    onClick={() => handleCategorySelect(filters.category)}
    className="inline-flex items-center gap-1 px-2.5 py-1 bg-stone-800 text-stone-100 rounded-md text-[11px] font-medium hover:bg-stone-700 transition-colors cursor-pointer capitalize"
  >
              <span>{filters.category.replace(/-/g, " ")}</span>
              <X className="w-3 h-3" />
            </button>}

          {filters.weavingTechnique && filters.weavingTechnique !== "all" && <button
    type="button"
    onClick={() => onChange({ ...filters, weavingTechnique: "all" })}
    className="inline-flex items-center gap-1 px-2.5 py-1 bg-white text-stone-800 border border-stone-300 rounded-md text-[11px] font-medium hover:bg-stone-100 transition-colors cursor-pointer"
  >
              <span>Weave: {filters.weavingTechnique}</span>
              <X className="w-3 h-3 text-stone-500" />
            </button>}

          {filters.inStockOnly && <button
    type="button"
    onClick={() => onChange({ ...filters, inStockOnly: false })}
    className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md text-[11px] font-medium hover:bg-emerald-100 transition-colors cursor-pointer"
  >
              <span>In Stock Only</span>
              <X className="w-3 h-3" />
            </button>}
        </div>}

      {
    /* 3. Main Filter Sections */
  }
      <div className="p-4 sm:p-5 space-y-5 divide-y divide-stone-100">
        {
    /* SECTION 1: MATERIAL / FABRIC TYPE */
  }
        <section>
          <button
    type="button"
    onClick={() => setIsMaterialExpanded(!isMaterialExpanded)}
    aria-expanded={isMaterialExpanded}
    className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-stone-900 cursor-pointer group"
  >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#881930]" />
              <span>Material Type</span>
            </span>
            {isMaterialExpanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
          </button>

          {isMaterialExpanded && <div className="space-y-1.5 mt-3">
              {MATERIAL_OPTIONS.map((mat) => {
    const isSelected = mat.id === "all" ? !filters.fabricType || filters.fabricType === "all" : filters.fabricType?.toLowerCase() === mat.id.toLowerCase();
    const count = materialCounts ? materialCounts[mat.id] : void 0;
    return <button
      key={mat.id}
      type="button"
      onClick={() => handleMaterialSelect(mat.id)}
      aria-pressed={isSelected}
      className={`w-full min-h-[42px] flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors cursor-pointer border ${isSelected ? "bg-[#881930] border-[#881930] text-white" : "bg-white border-stone-200/80 text-stone-700 hover:bg-[#FCF9F5] hover:border-[#881930]/40"}`}
    >
                    <div className="min-w-0 pr-2">
                      <div className="text-xs font-semibold leading-tight truncate">{mat.name}</div>
                      <div
      className={`text-[10px] leading-tight mt-0.5 truncate ${isSelected ? "text-rose-100" : "text-stone-400"}`}
    >
                        {mat.sublabel}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {count !== void 0 && <span
      className={`text-[11px] font-medium tabular-nums ${isSelected ? "text-rose-100" : "text-stone-400"}`}
    >
                          {count}
                        </span>}
                      {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                    </div>
                  </button>;
  })}
            </div>}
        </section>

        {
    /* SECTION 2: PRICE RANGE */
  }
        <section className="pt-5">
          <button
    type="button"
    onClick={() => setIsPriceExpanded(!isPriceExpanded)}
    aria-expanded={isPriceExpanded}
    className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-stone-900 cursor-pointer"
  >
            <span className="flex items-center gap-2">
              <IndianRupee className="w-3.5 h-3.5 text-[#881930]" />
              <span>Price Range</span>
            </span>
            {isPriceExpanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
          </button>

          {isPriceExpanded && <div className="space-y-3.5 mt-3">
              {
    /* Interactive Slider */
  }
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="text-stone-500 font-medium">
                    {formatINR(filters.minPrice || 0)}
                  </span>
                  <span className="font-semibold text-[#881930] bg-rose-50/80 px-2.5 py-0.5 rounded-md border border-rose-200/80">
                    {filters.maxPrice >= MAX_PRICE_CEILING ? "Up to \u20B960,000+" : `Up to ${formatINR(filters.maxPrice)}`}
                  </span>
                </div>

                <input
    type="range"
    min={0}
    max={MAX_PRICE_CEILING}
    step={500}
    value={filters.maxPrice || MAX_PRICE_CEILING}
    onChange={(e) => handlePriceRangeChange(Number(e.target.value))}
    style={{
      background: `linear-gradient(to right, #881930 0%, #881930 ${sliderProgressPercent}%, #e7e5e4 ${sliderProgressPercent}%, #e7e5e4 100%)`
    }}
    className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-[#881930]"
    aria-label="Maximum saree price"
  />

                <div className="flex items-center justify-between text-[10px] text-stone-400 tabular-nums">
                  <span>₹0</span>
                  <span>₹30,000</span>
                  <span>₹60,000+</span>
                </div>
              </div>

              {
    /* Price Brackets */
  }
              <div className="grid grid-cols-2 gap-1.5">
                {PRICE_BRACKETS.map((bracket) => {
    const isSelected = filters.minPrice === bracket.min && (filters.maxPrice === bracket.max || !filters.maxPrice && bracket.max === MAX_PRICE_CEILING);
    return <button
      key={bracket.label}
      type="button"
      onClick={() => handlePriceBracketSelect(bracket.min, bracket.max)}
      aria-pressed={isSelected}
      className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-left transition-colors cursor-pointer border tabular-nums ${bracket.min === 0 && bracket.max === MAX_PRICE_CEILING ? "col-span-2" : ""} ${isSelected ? "bg-[#f5eedf] text-[#6b1426] font-semibold border-[#d4af37]" : "bg-white text-stone-600 hover:bg-stone-50 border-stone-200"}`}
    >
                      {bracket.label}
                    </button>;
  })}
              </div>

              {
    /* Custom Min / Max Budget */
  }
              <form onSubmit={handleApplyCustomPrice} className="pt-2.5 border-t border-stone-100 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-stone-600">Custom Range (₹)</span>
                  <span className="text-stone-400">Min – Max</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
    type="number"
    min={0}
    max={MAX_PRICE_CEILING}
    placeholder="Min"
    value={customMin}
    onChange={(e) => setCustomMin(e.target.value)}
    aria-label="Minimum price in rupees"
    className="w-full min-w-0 px-2.5 py-2 text-xs bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-[#881930] focus:bg-white tabular-nums"
  />
                  <span className="text-stone-400 text-xs shrink-0">–</span>
                  <input
    type="number"
    min={0}
    max={MAX_PRICE_CEILING}
    placeholder="Max"
    value={customMax}
    onChange={(e) => setCustomMax(e.target.value)}
    aria-label="Maximum price in rupees"
    className="w-full min-w-0 px-2.5 py-2 text-xs bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:border-[#881930] focus:bg-white tabular-nums"
  />
                  <button
    type="submit"
    className="px-3 py-2 bg-[#881930] hover:bg-[#6b1426] text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors shrink-0"
  >
                    Apply
                  </button>
                </div>
              </form>
            </div>}
        </section>

        {
    /* SECTION 3: COLOR FILTER (Expanded by default) */
  }
        <section className="pt-5">
          <button
    type="button"
    onClick={() => setIsColorExpanded(!isColorExpanded)}
    aria-expanded={isColorExpanded}
    className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-stone-900 cursor-pointer"
  >
            <span className="flex items-center gap-2">
              <Palette className="w-3.5 h-3.5 text-[#881930]" />
              <span>Color</span>
            </span>
            {isColorExpanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
          </button>

          {isColorExpanded && <div className="grid grid-cols-3 gap-2 mt-3">
              {COLOR_OPTIONS.map((c) => {
    const isSelected = c.id === "all" ? !filters.color || filters.color === "all" : filters.color?.toLowerCase() === c.id.toLowerCase();
    const count = colorCounts ? colorCounts[c.id] : void 0;
    return <button
      key={c.id}
      type="button"
      onClick={() => handleColorSelect(c.id)}
      aria-pressed={isSelected}
      title={c.fullName}
      className={`min-h-[54px] p-2 rounded-xl text-left border transition-colors cursor-pointer flex flex-col justify-between gap-1.5 ${isSelected ? "border-[#881930] bg-rose-50/70 ring-1 ring-[#881930]/25" : "border-stone-200 hover:border-stone-300 bg-white hover:bg-[#FCF9F5]"}`}
    >
                    <div className="flex items-center justify-between w-full">
                      <span
      className={`w-4 h-4 rounded-full shrink-0 ${c.dotBorder ? "border border-stone-300" : "border border-black/10"} ${isSelected ? "ring-2 ring-offset-1 ring-[#881930]" : ""}`}
      style={{ backgroundColor: c.hex }}
    />
                      {isSelected ? <Check className="w-3.5 h-3.5 text-[#881930] shrink-0" /> : count !== void 0 ? <span className="text-[10px] text-stone-400 tabular-nums">{count}</span> : null}
                    </div>
                    <span className="text-[11px] font-medium text-stone-800 truncate w-full leading-none">
                      {c.name}
                    </span>
                  </button>;
  })}
            </div>}
        </section>

        {
    /* SECTION 4: OCCASION FILTER */
  }
        <section className="pt-5">
          <button
    type="button"
    onClick={() => setIsOccasionExpanded(!isOccasionExpanded)}
    aria-expanded={isOccasionExpanded}
    className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-stone-900 cursor-pointer"
  >
            <span className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#881930]" />
              <span>Occasion</span>
            </span>
            {isOccasionExpanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
          </button>

          {isOccasionExpanded && <div className="space-y-1.5 mt-3">
              {OCCASION_OPTIONS.map((occ) => {
    const isSelected = occ.id === "all" ? !filters.occasion || filters.occasion === "all" : filters.occasion?.toLowerCase() === occ.id.toLowerCase();
    return <button
      key={occ.id}
      type="button"
      onClick={() => handleOccasionSelect(occ.id)}
      aria-pressed={isSelected}
      className={`w-full min-h-[40px] flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left transition-colors cursor-pointer border ${isSelected ? "bg-[#881930] border-[#881930] text-white font-semibold" : "bg-white border-stone-200/80 text-stone-700 hover:bg-[#FCF9F5]"}`}
    >
                    <div>
                      <div className="font-medium">{occ.name}</div>
                      <div className={`text-[10px] ${isSelected ? "text-rose-100" : "text-stone-400"}`}>
                        {occ.sublabel}
                      </div>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                  </button>;
  })}
            </div>}
        </section>

        {
    /* SECTION 5: SORT SAREES */
  }
        <section className="pt-5">
          <button
    type="button"
    onClick={() => setIsSortExpanded(!isSortExpanded)}
    aria-expanded={isSortExpanded}
    className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-stone-900 cursor-pointer"
  >
            <span className="flex items-center gap-2">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#881930]" />
              <span>Sort By</span>
            </span>
            {isSortExpanded ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
          </button>

          {isSortExpanded && <div className="space-y-1 mt-3">
              {SORT_OPTIONS.map((opt) => {
    const isSelected = activeSort === opt.id;
    return <button
      key={opt.id}
      type="button"
      onClick={() => handleSortSelect(opt.id)}
      className={`w-full min-h-[38px] flex items-center justify-between px-3 py-2 rounded-xl text-xs text-left transition-colors cursor-pointer ${isSelected ? "bg-[#881930] text-white font-semibold" : "text-stone-700 hover:bg-[#FCF9F5]"}`}
    >
                    <span>{opt.label}</span>
                    {isSelected ? <CheckCircle2 className="w-3.5 h-3.5 text-rose-100 shrink-0" /> : <span className="text-[10px] text-stone-400">{opt.sublabel}</span>}
                  </button>;
  })}
            </div>}
        </section>

        {
    /* SECTION 6: IN-STOCK ONLY TOGGLE */
  }
        <div className="pt-4">
          <label className="flex items-center justify-between p-3 rounded-xl bg-[#FCF9F5] hover:bg-stone-100/80 border border-stone-200 cursor-pointer transition-colors">
            <div className="flex items-center gap-2.5">
              <PackageCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-stone-900">Ready to Ship</span>
                <span className="text-[10px] text-stone-500">In-stock sarees only</span>
              </div>
            </div>
            <input
    type="checkbox"
    checked={filters.inStockOnly || false}
    onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
    className="w-4 h-4 rounded text-[#881930] focus:ring-[#881930] accent-[#881930] cursor-pointer"
  />
          </label>
        </div>
      </div>

      {
    /* 4. Mobile Modal Sticky Footer */
  }
      {isMobileModal && <div className="p-4 bg-white border-t border-stone-200 flex items-center gap-2.5 sticky bottom-0 z-10">
          <button
    type="button"
    onClick={onReset}
    className="flex-1 min-h-[44px] py-2.5 px-3 border border-stone-300 text-stone-700 text-xs font-semibold rounded-xl hover:bg-stone-50 text-center cursor-pointer"
  >
            Clear All
          </button>
          <button
    type="button"
    onClick={onCloseMobile}
    className="flex-[2] min-h-[44px] py-2.5 px-4 bg-[#881930] text-white text-xs font-bold rounded-xl hover:bg-[#6b1426] text-center cursor-pointer tabular-nums"
  >
            Show {totalResults ?? 0} Sarees
          </button>
        </div>}
    </div>;
};

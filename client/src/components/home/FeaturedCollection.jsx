import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { ProductCard } from "../products/ProductCard";
import { Button } from "../common/Button";
import { ScrollReveal } from "../common/ScrollReveal";
const COLLECTION_TABS = [
  { id: "trending", label: "Trending Now" },
  { id: "bestsellers", label: "Bestsellers" },
  { id: "new", label: "New Arrivals" }
];
export const FeaturedCollection = ({
  products,
  loading = false,
  onQuickView,
  title = "Featured Ethnic Masterpieces",
  eyebrow = "Handcrafted Catalogue",
  description,
  maxItems = 6,
  showTabs = true,
  ctaLabel = "View All Sarees & Fabrics",
  ctaTo = "/products"
}) => {
  const [activeTab, setActiveTab] = useState("trending");
  const navigate = useNavigate();
  const displayedSarees = useMemo(() => {
    if (!products || products.length === 0) return [];
    const filtered = products.filter((item) => {
      if (!showTabs) return item.isFeatured || item.isBestSeller || item.isNewArrival;
      if (activeTab === "bestsellers") return item.isBestSeller;
      if (activeTab === "new") return item.isNewArrival;
      return item.isFeatured;
    });
    const source = filtered.length > 0 ? filtered : products;
    return maxItems > 0 ? source.slice(0, maxItems) : source;
  }, [products, activeTab, showTabs, maxItems]);
  return <ScrollReveal>
      <section
    aria-labelledby="featured-collection-heading"
    className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8"
  >
        {
    /* Header & Interactive Segmented Filter Tabs */
  }
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div className="max-w-xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#99791D] block">
              {eyebrow}
            </span>
            <h2
    id="featured-collection-heading"
    className="font-serif text-xl sm:text-3xl font-bold text-[#241B1D] mt-1 [text-wrap:balance]"
  >
              {title}
            </h2>
            {description && <p className="text-xs sm:text-sm text-stone-600 mt-1.5 leading-relaxed">
                {description}
              </p>}
          </div>

          {showTabs && <div
    role="tablist"
    aria-label="Filter featured saree collections"
    className="flex flex-wrap items-center gap-1 p-1 bg-[#F5E8D3]/70 border border-[#D4AF37]/30 rounded-xl self-start sm:self-auto"
  >
              {COLLECTION_TABS.map((tab) => {
    const isActive = activeTab === tab.id;
    return <button
      key={tab.id}
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => setActiveTab(tab.id)}
      className={`relative px-3 sm:px-4 py-1.5 min-h-[36px] text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#641C32] ${isActive ? "text-white" : "text-[#241B1D]/75 hover:text-[#641C32]"}`}
    >
                    {isActive && <motion.span
      layoutId="featuredTabBg"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute inset-0 bg-[#641C32] rounded-lg shadow-xs"
      aria-hidden="true"
    />}
                    <span className="relative z-10">{tab.label}</span>
                  </button>;
  })}
            </div>}
        </div>

        {
    /* Saree Grid: Consistent Card Layout & Zoom-In Hover */
  }
        {loading ? <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
            {Array.from({ length: Math.min(maxItems, 6) }).map((_, idx) => <div
    key={idx}
    className="bg-white border border-[#D4AF37]/25 rounded-2xl overflow-hidden flex flex-col"
    aria-hidden="true"
  >
                <div className="aspect-3/4 w-full bg-[#F5E8D3]/60 animate-pulse" />
                <div className="p-3 sm:p-4 space-y-2.5">
                  <div className="h-3 w-2/3 bg-[#F5E8D3]/70 rounded animate-pulse" />
                  <div className="h-4 w-full bg-[#F5E8D3]/80 rounded animate-pulse" />
                  <div className="pt-2.5 border-t border-[#D4AF37]/15 flex items-center justify-between">
                    <div className="h-4 w-20 bg-[#F5E8D3]/80 rounded animate-pulse" />
                    <div className="h-9 w-16 bg-[#F5E8D3]/70 rounded-lg animate-pulse" />
                  </div>
                </div>
              </div>)}
          </div> : displayedSarees.length === 0 ? <div className="bg-white border border-[#D4AF37]/30 rounded-2xl p-8 sm:p-12 text-center">
            <p className="font-serif text-lg font-semibold text-[#241B1D]">
              No sarees are currently featured in this view.
            </p>
            <p className="text-xs sm:text-sm text-stone-500 mt-1 mb-5">
              Browse our full handloom silk catalogue to explore every available weave.
            </p>
            <Button onClick={() => navigate("/products")} variant="outline" size="md">
              Browse All Sarees
            </Button>
          </div> : <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
            {displayedSarees.map((product, index) => <ScrollReveal
    key={`${activeTab}-${product.id}`}
    index={index}
    distance={14}
    duration={0.38}
    immediate
    className="h-full"
  >
                <ProductCard product={product} onQuickView={onQuickView} />
              </ScrollReveal>)}
          </div>}

        {
    /* Collection CTA */
  }
        <div className="mt-10 sm:mt-12 text-center">
          <Button
    onClick={() => navigate(ctaTo)}
    variant="outline"
    size="lg"
    className="px-8"
  >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </section>
    </ScrollReveal>;
};
export default FeaturedCollection;

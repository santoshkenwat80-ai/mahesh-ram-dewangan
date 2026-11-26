import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { productService } from "../../services/productService";
import { categoryService } from "../../services/categoryService";
import { QuickViewModal } from "../../components/products/QuickViewModal";
import { Hero } from "../../components/home/Hero";
import { FeaturedCollection } from "../../components/home/FeaturedCollection";
import { ProductGallery } from "../../components/products/ProductGallery";
import { CustomerReviews } from "../../components/home/CustomerReviews";
import { RecommendedForYou } from "../../components/home/RecommendedForYou";
import { RecentlyViewedSection } from "../../components/home/RecentlyViewedSection";
import { ScrollReveal } from "../../components/common/ScrollReveal";
import { resolveProductImage, handleImageError } from "../../utils/image";
export const Home = () => {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [categories, setCategories] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  useEffect(() => {
    productService.getProducts().then(setProducts).finally(() => setLoadingProducts(false));
    categoryService.getCategories().then(setCategories);
  }, []);
  return <div className="space-y-12 sm:space-y-16 lg:space-y-24 pb-14 sm:pb-20 overflow-x-hidden">
      {
    /* 1. Hero Campaign Banner Slider with 3D Parallax & Motion */
  }
      <Hero />

      {
    /* 2. Curated Weaving Regions / Featured Categories */
  }
      <ScrollReveal>
        <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-10">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#99791D]">
              Timeless Traditions
            </span>
            <h2 className="font-serif text-xl sm:text-4xl font-bold text-[#241B1D] mt-1">
              Shop by Weaving Heritage
            </h2>
            <div className="w-20 mx-auto my-3 gold-hairline" />
            <p className="text-xs sm:text-sm text-stone-600 mt-1.5 sm:mt-2">
              Each region weaves a distinct legacy of motifs, borders, and pure artisanal poetry.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-6">
            {categories.map((cat, idx) => <ScrollReveal key={cat.id} index={idx} distance={14} duration={0.4}>
                <Link
    to={`/products?category=${cat.slug}`}
    className="group flex flex-col items-center text-center p-3 sm:p-4 rounded-2xl bg-white border border-[#D4AF37]/30 hover:border-[#641C32] hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-full"
  >
                  <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden mb-2.5 sm:mb-3 bg-[#FFF8EE] border-2 border-[#D4AF37]/40 group-hover:border-[#641C32] transition-colors">
                    <img
    src={resolveProductImage(cat.image)}
    alt={cat.name}
    loading="lazy"
    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
    referrerPolicy="no-referrer"
    onError={handleImageError}
  />
                  </div>
                  <h3 className="font-semibold text-[#241B1D] text-xs sm:text-sm group-hover:text-[#641C32] transition-colors line-clamp-1">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-stone-500 mt-0.5">
                    {cat.productCount} Designs
                  </span>
                </Link>
              </ScrollReveal>)}
          </div>
        </section>
      </ScrollReveal>

      {
    /* 3. Featured Collections: Trending / Bestsellers / New Arrivals */
  }
      <FeaturedCollection
    products={products}
    loading={loadingProducts}
    onQuickView={setQuickViewProduct}
  />

      {
    /* 4. Interactive Saree Product Gallery (mock backend driven) */
  }
      <ProductGallery maxItems={8} />

      {
    /* 5. Recently Viewed Sarees */
  }
      <RecentlyViewedSection
    onQuickView={setQuickViewProduct}
    fallbackProducts={products}
  />

      {
    /* 7. Recommended For You */
  }
      <RecommendedForYou
    allProducts={products}
    onQuickView={setQuickViewProduct}
  />

      {
    /* 8. Customer Testimonials */
  }
      <CustomerReviews />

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
export default Home;

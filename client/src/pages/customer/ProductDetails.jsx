import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Star,
  Truck,
  RotateCcw,
  Check,
  ChevronRight,
  Share2,
  Ruler,
  Award,
  MessageCircle,
  Tag,
  Zap,
  ArrowLeft,
  ZoomIn,
  X
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { productService } from "../../services/productService";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { formatINR, calculateDiscount } from "../../utils/currency";
import { Loader } from "../../components/common/Loader";
import { SizeGuideModal } from "../../components/common/SizeGuideModal";
import { RecommendedProductsWidget } from "../../components/products/RecommendedProductsWidget";
import { SareeReviews } from "../../components/products/SareeReviews";
import { recordProductView } from "../../utils/recentViews";
import heroBridalImg from "../../assets/images/hero_banarasi_bridal_1791698980254.jpg";
import { resolveProductImage, handleImageError } from "../../utils/image";
import { ScrollReveal } from "../../components/common/ScrollReveal";
import toast from "react-hot-toast";
export const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [zoomState, setZoomState] = useState({
    active: false,
    x: 50,
    y: 50
  });
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const { addToCart } = useCart();
  const { isInWishlist, addToWishlist } = useWishlist();
  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    productService.getProductByIdOrSlug(slug).then((data) => {
      if (data) {
        setProduct(data);
        setSelectedImage(data.images?.[0] || "");
        recordProductView(data);
      }
    }).catch((err) => {
      console.error("Failed to load product details", err);
    }).finally(() => {
      setLoading(false);
    });
  }, [slug]);
  const handleShare = () => {
    if (navigator.share && product) {
      navigator.share({
        title: product.name,
        text: `Check out this exquisite ${product.name} from Maheshram Dewangan & Bros.`,
        url: window.location.href
      }).catch(() => {
      });
    } else {
      navigator.clipboard?.writeText(window.location.href).catch(() => {
      });
      toast.success("Link copied to clipboard!");
    }
  };
  if (loading) return <Loader message="Opening Saree Showcase..." />;
  if (!product) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-2xl font-bold text-[#241B1D]">Saree Not Found</h2>
        <p className="text-stone-500 mt-2 text-sm">
          The requested saree may have been archived or is temporarily out of stock.
        </p>
        <Link
      to="/products"
      className="inline-block mt-4 px-6 py-2.5 bg-[#641C32] text-white rounded-xl text-sm font-semibold hover:bg-[#3B101F] transition-colors"
    >
          Explore All Sarees &rarr;
        </Link>
      </div>;
  }
  const isLiked = isInWishlist(product.id);
  const discountVal = calculateDiscount(product.originalPrice, product.price);
  const imagesList = product.images && product.images.length > 0 ? product.images.map((img) => resolveProductImage(img)) : [heroBridalImg];
  const activeImage = selectedImage ? resolveProductImage(selectedImage) : imagesList[0];
  const handleImagePointerMove = (e) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(100, (e.clientX - rect.left) / rect.width * 100));
    const y = Math.max(0, Math.min(100, (e.clientY - rect.top) / rect.height * 100));
    setZoomState({ active: true, x, y });
  };
  const handleAddToBagClick = () => {
    addToCart(product, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
    toast.success(`"${product.name}" added to cart!`, { icon: "\u{1F6CD}\uFE0F" });
  };
  return <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-8 pb-24 md:pb-12 bg-white border-x border-[#D4AF37]/15 overflow-x-hidden">
      {
    /* Mobile Top Navigation Bar */
  }
      <div className="md:hidden flex items-center justify-between pb-3 border-b border-stone-200 mb-3">
        <button
    type="button"
    onClick={() => navigate(-1)}
    className="min-h-[44px] -ml-2 px-2 text-[#241B1D] hover:text-[#641C32] flex items-center gap-1.5 text-xs font-semibold active:opacity-70 cursor-pointer"
    aria-label="Back to Sarees"
  >
          <ArrowLeft className="w-5 h-5" />
          <span>Back</span>
        </button>
        <div className="flex items-center gap-1">
          <button
    type="button"
    onClick={handleShare}
    className="w-10 h-10 rounded-full flex items-center justify-center text-[#241B1D] active:bg-stone-100 cursor-pointer"
    aria-label="Share Saree"
  >
            <Share2 className="w-4 h-4" />
          </button>
          <button
    type="button"
    onClick={() => addToWishlist(product)}
    className={`w-10 h-10 rounded-full flex items-center justify-center active:bg-stone-100 cursor-pointer ${isLiked ? "text-[#641C32]" : "text-[#241B1D]"}`}
    aria-label="Save to Wishlist"
  >
            <Heart className={`w-4 h-4 ${isLiked ? "fill-current text-[#641C32]" : ""}`} />
          </button>
        </div>
      </div>

      {
    /* Clean Breadcrumb (Desktop / Tablet) */
  }
      <nav className="hidden sm:flex items-center gap-1.5 text-xs text-stone-500 mb-5 overflow-x-auto whitespace-nowrap">
        <Link to="/" className="hover:text-[#641C32]">Home</Link>
        <ChevronRight className="w-3 h-3 text-stone-400 shrink-0" />
        <Link to="/products" className="hover:text-[#641C32]">Collections</Link>
        <ChevronRight className="w-3 h-3 text-stone-400 shrink-0" />
        <span className="text-[#241B1D] font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      {
    /* Main Layout: Left Photo Gallery with Hover Zoom & Transitions + Right Purchase Module */
  }
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {
    /* Left: Product Gallery */
  }
        <div className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-3 lg:sticky lg:top-24">
          {imagesList.length > 1 && <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-visible shrink-0 pb-1 sm:pb-0">
              {imagesList.map((img, idx) => <motion.button
    key={idx}
    type="button"
    whileTap={prefersReduced ? void 0 : { scale: 0.94 }}
    onClick={() => setSelectedImage(img)}
    className={`w-14 h-18 sm:w-16 sm:h-20 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${activeImage === img ? "border-[#641C32] ring-1 ring-[#D4AF37] scale-[1.03] shadow-xs" : "border-stone-200 hover:border-[#D4AF37] opacity-80 hover:opacity-100"}`}
  >
                  <img
    src={img}
    alt={`${product.name} view ${idx + 1}`}
    className="w-full h-full object-cover"
    referrerPolicy="no-referrer"
    onError={(e) => handleImageError(e, heroBridalImg)}
  />
                </motion.button>)}
            </div>}

          {
    /* Main Photo Frame with Hover Weave Zoom & Tap Lightbox */
  }
          <div className="flex-1 flex flex-col">
            <div
    onPointerMove={handleImagePointerMove}
    onPointerLeave={() => setZoomState((prev) => ({ ...prev, active: false }))}
    onClick={() => setIsLightboxOpen(true)}
    className="relative w-full aspect-[4/5] sm:aspect-auto sm:h-[490px] bg-[#FFF8EE] border border-[#D4AF37]/35 rounded-xl overflow-hidden flex items-center justify-center select-none shadow-xs cursor-zoom-in group"
  >
              <AnimatePresence mode="wait">
                <motion.img
    key={activeImage}
    src={activeImage}
    alt={product.name}
    initial={prefersReduced ? false : { opacity: 0.45 }}
    animate={{ opacity: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0.45 }}
    transition={{ duration: 0.25 }}
    className="w-full h-full object-cover object-top transition-transform duration-150 ease-out"
    style={zoomState.active ? {
      transformOrigin: `${zoomState.x}% ${zoomState.y}%`,
      transform: "scale(1.85)"
    } : void 0}
    referrerPolicy="no-referrer"
    onError={(e) => handleImageError(e, heroBridalImg)}
  />
              </AnimatePresence>

              {
    /* Silk Mark Certified Badge */
  }
              <div className="absolute top-3 left-3 bg-white/95 px-2.5 py-1 rounded-md border border-emerald-300 text-[10px] sm:text-[11px] font-bold text-emerald-800 flex items-center gap-1 shadow-xs pointer-events-none">
                <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                <span>100% Silk Mark Certified</span>
              </div>

              {
    /* Hover/Tap Zoom Indicator */
  }
              <div className="absolute bottom-3 left-3 bg-[#241B1D]/80 text-[#FFF8EE] text-[10px] sm:text-[11px] font-medium px-2.5 py-1 rounded-md flex items-center gap-1.5 pointer-events-none border border-[#D4AF37]/40">
                <ZoomIn className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span className="hidden sm:inline">Hover to inspect weave · Click to enlarge</span>
                <span className="sm:hidden">Tap to enlarge</span>
              </div>

              {
    /* Wishlist & Share Floating Buttons */
  }
              <div
    className="hidden md:flex absolute top-3 right-3 items-center gap-1.5"
    onClick={(e) => e.stopPropagation()}
  >
                <button
    type="button"
    onClick={handleShare}
    className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#241B1D] hover:text-[#641C32] flex items-center justify-center shadow-xs transition-colors cursor-pointer border border-[#D4AF37]/30"
    title="Share"
    aria-label="Share"
  >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
    type="button"
    onClick={() => addToWishlist(product)}
    className={`w-9 h-9 rounded-full bg-white/95 hover:bg-white flex items-center justify-center shadow-xs transition-colors cursor-pointer border border-[#D4AF37]/30 ${isLiked ? "text-[#641C32]" : "text-[#241B1D] hover:text-[#641C32]"}`}
    title={isLiked ? "In Wishlist" : "Add to Wishlist"}
    aria-label="Wishlist"
  >
                  <Heart className={`w-4 h-4 ${isLiked ? "fill-current text-[#641C32]" : ""}`} />
                </button>
              </div>
            </div>

            {
    /* Dual Luxury Action Buttons (Desktop / Tablet) */
  }
            <div className="mt-3.5 hidden sm:grid grid-cols-2 gap-3">
              <button
    type="button"
    onClick={handleAddToBagClick}
    disabled={product.stock <= 0}
    className={`py-3.5 px-4 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50 active:scale-[0.98] ${addedFeedback ? "bg-emerald-700" : "bg-[#641C32] hover:bg-[#3B101F] border border-[#D4AF37]/40 btn-luxury-shimmer"}`}
  >
                <AnimatePresence mode="wait">
                  {addedFeedback ? <motion.span
    key="pdp-added"
    initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0, scale: 0.9 }}
    transition={{ duration: 0.16 }}
    className="inline-flex items-center gap-2"
  >
                      <Check className="w-4 h-4" />
                      <span>Added to Bag</span>
                    </motion.span> : <motion.span
    key="pdp-add"
    initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0, scale: 0.92 }}
    transition={{ duration: 0.16 }}
    className="inline-flex items-center gap-2"
  >
                      <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
                      <span>{product.stock <= 0 ? "Out of Stock" : "Add to Cart"}</span>
                    </motion.span>}
                </AnimatePresence>
              </button>

              <button
    type="button"
    onClick={() => {
      addToCart(product, quantity);
      navigate("/checkout");
    }}
    disabled={product.stock <= 0}
    className="py-3.5 px-4 bg-[#D4AF37] hover:bg-[#B89328] text-[#241B1D] font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-50 active:scale-[0.98]"
  >
                <Zap className="w-4 h-4 fill-[#241B1D]" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>

        {
    /* Right: Clean Product Info */
  }
        <div className="lg:col-span-6 space-y-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#99791D] uppercase tracking-wider mb-1">
              <span>{product.fabric}</span>
              <span>·</span>
              <span>SKU: {product.sku}</span>
            </div>

            <h1 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold text-[#241B1D] leading-snug">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 mt-2">
              <button
    type="button"
    onClick={() => {
      const el = document.getElementById("customer-reviews");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }}
    className="inline-flex items-center gap-1 bg-emerald-700 text-white px-2 py-0.5 rounded text-xs font-bold shadow-2xs hover:bg-emerald-800 transition-colors cursor-pointer"
    aria-label="View ratings and reviews"
  >
                <span>{(product.rating || 4.9).toFixed(1)}</span>
                <Star className="w-3 h-3 fill-white text-white" />
              </button>
              <button
    type="button"
    onClick={() => {
      const el = document.getElementById("customer-reviews");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }}
    className="text-xs text-stone-600 hover:text-[#641C32] font-medium cursor-pointer"
  >
                {product.reviewsCount || 42} Ratings &amp; Reviews
              </button>
              <span className="text-stone-300">·</span>
              <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified Handloom</span>
              </span>
            </div>
          </div>

          {
    /* Special Price Box */
  }
          <div className="p-3.5 sm:p-4 bg-[#FFF8EE] rounded-xl border border-[#D4AF37]/40">
            <span className="text-[11px] font-semibold text-[#641C32] block uppercase tracking-wider">
              Direct Loom Price
            </span>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 mt-0.5">
              <span className="text-2xl sm:text-3xl font-bold text-[#241B1D] font-mono tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.originalPrice > product.price && <span className="text-sm text-stone-400 line-through font-mono tabular-nums">
                  {formatINR(product.originalPrice)}
                </span>}
              {discountVal > 0 && <span className="text-xs sm:text-sm font-bold text-emerald-700 font-mono">
                  {discountVal}% off
                </span>}
            </div>
            <p className="text-[11px] text-stone-600 mt-1">
              Direct loom pricing · Free insured express shipping on orders above ₹2,000.
            </p>
          </div>

          {
    /* Direct Loom Benefits */
  }
          <div className="space-y-1.5 text-xs">
            <span className="font-bold text-[#241B1D] uppercase tracking-wider text-[11px] block">
              Patron Privileges:
            </span>
            <div className="flex items-start gap-2 text-stone-700">
              <Tag className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Direct Weaver Benefit:</strong> 100% fair price paid directly to weaver families in Champa.
              </span>
            </div>
            <div className="flex items-start gap-2 text-stone-700">
              <Tag className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Silk Mark Certified:</strong> Authentic pure handloom weave with 7-day return assurance.
              </span>
            </div>
          </div>

          {
    /* Saree Dimensions & Blouse Box */
  }
          <div className="flex items-center justify-between gap-3 p-3 bg-[#FFF8EE]/70 rounded-xl border border-[#D4AF37]/30 text-xs">
            <div className="min-w-0 flex-1">
              <span className="font-semibold text-[#241B1D] block">Saree Dimensions &amp; Blouse:</span>
              <span className="text-stone-600 text-[11px] block">
                {product.sareeLength || (product.blousePieceIncluded ? "5.5m Saree + 0.8m Unstitched Blouse Piece Included" : "5.5m Pure Silk Handloom Drape")}
              </span>
            </div>
            <button
    type="button"
    onClick={() => setIsSizeGuideOpen(true)}
    className="text-[#641C32] hover:underline font-bold text-xs flex items-center gap-1 shrink-0 cursor-pointer whitespace-nowrap"
  >
              <Ruler className="w-3.5 h-3.5" />
              <span>Size Guide</span>
            </button>
          </div>

          {
    /* Availability & Qty */
  }
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-stone-700">Availability:</span>
              {product.stock > 0 ? <span className="text-xs font-medium text-emerald-700 flex items-center gap-1 font-mono">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>In Stock ({product.stock} left)</span>
                </span> : <span className="text-xs font-medium text-rose-600">Out of Stock</span>}
            </div>

            {product.stock > 0 && <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-semibold text-stone-700">Qty:</span>
                <div className="flex items-center border border-[#D4AF37]/50 rounded-lg bg-white">
                  <button
    type="button"
    onClick={() => setQuantity(Math.max(1, quantity - 1))}
    disabled={quantity <= 1}
    className="px-2.5 py-1 text-[#241B1D] hover:bg-[#FFF8EE] disabled:opacity-40 rounded-l-lg font-bold cursor-pointer active:scale-90 transition-transform"
  >
                    -
                  </button>
                  <motion.span
    key={quantity}
    initial={prefersReduced ? false : { scale: 0.78, opacity: 0.6 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ type: "spring", stiffness: 450, damping: 24 }}
    className="px-2.5 py-1 text-xs font-mono font-bold text-[#241B1D] inline-block min-w-[26px] text-center tabular-nums"
  >
                    {quantity}
                  </motion.span>
                  <button
    type="button"
    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
    disabled={quantity >= product.stock}
    className="px-2.5 py-1 text-[#241B1D] hover:bg-[#FFF8EE] disabled:opacity-40 rounded-r-lg font-bold cursor-pointer active:scale-90 transition-transform"
  >
                    +
                  </button>
                </div>
              </div>}
          </div>

          {
    /* WhatsApp Direct Chat Help */
  }
          <a
    href={`https://wa.me/919425505875?text=${encodeURIComponent(
      `Hello! I am interested in: ${product.name} (Price: \u20B9${product.price})`
    )}`}
    target="_blank"
    rel="noopener noreferrer"
    className="w-full py-2.5 px-3 sm:px-4 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer text-center"
  >
            <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Chat on WhatsApp for Live Saree Photos &amp; Video Call</span>
          </a>

          {
    /* Delivery & Assurance Strip */
  }
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 pt-2 border-t border-[#D4AF37]/20 text-center text-[10px] sm:text-[11px] text-[#241B1D]">
            <div className="p-2.5 bg-[#FFF8EE] rounded-lg border border-[#D4AF37]/25">
              <Award className="w-4 h-4 text-[#641C32] mx-auto mb-1" />
              <span className="font-semibold block leading-tight">Silk Mark</span>
              <span className="text-[9px] sm:text-[10px] text-stone-500">100% Pure Silk</span>
            </div>
            <div className="p-2.5 bg-[#FFF8EE] rounded-lg border border-[#D4AF37]/25">
              <Truck className="w-4 h-4 text-[#641C32] mx-auto mb-1" />
              <span className="font-semibold block leading-tight">Free Shipping</span>
              <span className="text-[9px] sm:text-[10px] text-stone-500">All over India</span>
            </div>
            <div className="p-2.5 bg-[#FFF8EE] rounded-lg border border-[#D4AF37]/25">
              <RotateCcw className="w-4 h-4 text-[#641C32] mx-auto mb-1" />
              <span className="font-semibold block leading-tight">7 Days Return</span>
              <span className="text-[9px] sm:text-[10px] text-stone-500">Easy Exchange</span>
            </div>
          </div>
        </div>
      </div>

      {
    /* Product Highlights & Description */
  }
      <ScrollReveal distance={16} duration={0.45}>
        <div className="mt-10 pt-6 border-t border-[#D4AF37]/25">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#241B1D] mb-2">
            Product Description
          </h2>
          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed max-w-4xl">
            {product.description}
          </p>
        </div>
      </ScrollReveal>

      {
    /* Specifications Table */
  }
      <ScrollReveal distance={18} duration={0.45} delay={0.04}>
        <div className="mt-8 pt-6 border-t border-[#D4AF37]/25">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-[#241B1D] mb-3">
            Specifications
          </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl border border-[#D4AF37]/30 overflow-hidden">
            <table className="w-full text-xs text-left table-fixed">
              <tbody className="divide-y divide-stone-100">
                <tr className="bg-[#FFF8EE]/60">
                  <td className="px-3 sm:px-4 py-2.5 font-semibold text-stone-600 w-[40%] sm:w-1/3 align-top break-words">Fabric</td>
                  <td className="px-3 sm:px-4 py-2.5 text-[#241B1D] break-words">{product.fabric}</td>
                </tr>
                <tr>
                  <td className="px-3 sm:px-4 py-2.5 font-semibold text-stone-600 align-top break-words">Color</td>
                  <td className="px-3 sm:px-4 py-2.5 text-[#241B1D] break-words">{product.color}</td>
                </tr>
                <tr className="bg-[#FFF8EE]/60">
                  <td className="px-3 sm:px-4 py-2.5 font-semibold text-stone-600 align-top break-words">Occasion</td>
                  <td className="px-3 sm:px-4 py-2.5 text-[#241B1D] break-words">{product.occasion}</td>
                </tr>
                <tr>
                  <td className="px-3 sm:px-4 py-2.5 font-semibold text-stone-600 align-top break-words">Saree Length</td>
                  <td className="px-3 sm:px-4 py-2.5 text-[#241B1D] break-words">{product.sareeLength}</td>
                </tr>
                {product.weavingTechnique && <tr className="bg-[#FFF8EE]/60">
                    <td className="px-3 sm:px-4 py-2.5 font-semibold text-stone-600 align-top break-words">Weaving Technique</td>
                    <td className="px-3 sm:px-4 py-2.5 text-[#241B1D] break-words">{product.weavingTechnique}</td>
                  </tr>}
                {product.artisan && <tr>
                    <td className="px-3 sm:px-4 py-2.5 font-semibold text-stone-600 align-top break-words">Master Artisan</td>
                    <td className="px-3 sm:px-4 py-2.5 text-[#241B1D] break-words">{product.artisan}</td>
                  </tr>}
              </tbody>
            </table>
          </div>

          <div className="space-y-4">
            {product.specifications && Object.keys(product.specifications).length > 0 && <div className="bg-white rounded-xl border border-[#D4AF37]/30 overflow-hidden">
                <table className="w-full text-xs text-left table-fixed">
                  <tbody className="divide-y divide-stone-100">
                    {Object.entries(product.specifications).map(([key, val], idx) => <tr key={key} className={idx % 2 === 0 ? "bg-[#FFF8EE]/60" : ""}>
                        <td className="px-3 sm:px-4 py-2.5 font-semibold text-stone-600 w-[40%] sm:w-1/3 align-top break-words">{key}</td>
                        <td className="px-3 sm:px-4 py-2.5 text-[#241B1D] break-words">{val}</td>
                      </tr>)}
                  </tbody>
                </table>
              </div>}

            <div className="bg-[#FFF8EE] p-3.5 sm:p-4 rounded-xl border border-[#D4AF37]/30 space-y-1.5 text-xs">
              <h3 className="font-bold text-xs text-[#3B101F]">
                Care Instructions:
              </h3>
              <p className="text-stone-700 leading-relaxed break-words">
                {product.careInstructions || "Dry clean only. Wrap in breathable cotton or muslin covers."}
              </p>
            </div>
          </div>
        </div>
        </div>
      </ScrollReveal>

      {
    /* Customer Reviews Section */
  }
      <ScrollReveal distance={18} duration={0.45} id="customer-reviews" className="mt-12">
        <SareeReviews sareeId={product.id} sareeName={product.name} />
      </ScrollReveal>

      {
    /* Flipkart-Style Similar Sarees Widget */
  }
      {product && <RecommendedProductsWidget currentProduct={product} />}

      {
    /* High-Res Lightbox Modal */
  }
      <AnimatePresence>
        {isLightboxOpen && <motion.div
    initial={prefersReduced ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="fixed inset-0 z-50 bg-[#241B1D]/90 backdrop-blur-sm flex items-center justify-center p-4"
    onClick={() => setIsLightboxOpen(false)}
  >
            <button
    type="button"
    onClick={() => setIsLightboxOpen(false)}
    className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white text-[#241B1D] flex items-center justify-center shadow-lg cursor-pointer active:scale-90 transition-transform"
    aria-label="Close enlarged view"
  >
              <X className="w-5 h-5" />
            </button>
            <motion.img
    initial={prefersReduced ? false : { scale: 0.92, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    exit={prefersReduced ? void 0 : { scale: 0.94, opacity: 0 }}
    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
    src={activeImage}
    alt={product.name}
    className="max-h-[88vh] max-w-full object-contain rounded-xl border border-[#D4AF37]/50 shadow-2xl"
    onClick={(e) => e.stopPropagation()}
    referrerPolicy="no-referrer"
    onError={(e) => handleImageError(e, heroBridalImg)}
  />
          </motion.div>}
      </AnimatePresence>

      {
    /* Size Guide Modal */
  }
      {product && <SizeGuideModal
    isOpen={isSizeGuideOpen}
    onClose={() => setIsSizeGuideOpen(false)}
    sareeLength={product.sareeLength}
    blouseDetails={product.blousePieceIncluded ? "0.8m Unstitched Blouse Piece Included" : void 0}
  />}

      {
    /* Mobile Sticky Bottom CTA Bar */
  }
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#D4AF37]/30 px-3 py-2 flex items-center justify-between gap-2 md:hidden shadow-[0_-4px_16px_rgba(59,16,31,0.1)]">
        <div className="flex flex-col min-w-0">
          <div className="flex items-baseline gap-1 flex-wrap">
            <span className="font-bold text-sm sm:text-base text-[#241B1D] font-mono tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.originalPrice > product.price && <span className="text-[10px] text-stone-400 line-through font-mono tabular-nums">
                {formatINR(product.originalPrice)}
              </span>}
          </div>
          <span className="text-[10px] text-emerald-700 font-semibold truncate">Free Delivery</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
    type="button"
    onClick={handleAddToBagClick}
    disabled={product.stock <= 0}
    className="min-h-[42px] px-3 py-2 border border-[#641C32] text-[#641C32] text-[11px] font-bold rounded-lg transition-colors active:scale-95 disabled:opacity-40 cursor-pointer whitespace-nowrap"
  >
            Add to Cart
          </button>
          <button
    type="button"
    onClick={() => {
      addToCart(product, quantity);
      navigate("/checkout");
    }}
    disabled={product.stock <= 0}
    className="min-h-[42px] px-3.5 py-2 bg-[#641C32] active:bg-[#3B101F] text-white text-[11px] font-bold rounded-lg shadow-xs transition-all active:scale-95 disabled:opacity-40 flex items-center gap-1 cursor-pointer whitespace-nowrap"
  >
            <Zap className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </div>;
};
export default ProductDetails;

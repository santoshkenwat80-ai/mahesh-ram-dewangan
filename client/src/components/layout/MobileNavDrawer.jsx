import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  X,
  Home,
  Grid,
  Sparkles,
  MapPin,
  User,
  ShoppingBag,
  Heart,
  Truck,
  ChevronRight,
  Phone,
  LogOut,
  ExternalLink,
  Award,
  Layers,
  MessageCircle,
  Shield
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { formatINR } from "../../utils/currency";
export const MobileNavDrawer = ({
  isOpen,
  onClose,
  onOpenAddressModal
}) => {
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalItemsCount, subtotal, setIsCartDrawerOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const defaultAddress = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);
  useEffect(() => {
    onClose();
  }, [location.pathname, location.search]);
  const heritageCategories = [
    {
      name: "Handloom Kosa Silk",
      href: "/products?search=kosa",
      badge: "Champa Loom",
      badgeColor: "bg-amber-100 text-amber-950 border-amber-300",
      tag: "Pitloom Kosa"
    },
    {
      name: "Tussar Silk Sarees",
      href: "/products?fabric=Tussar",
      badge: "Wild Silk",
      badgeColor: "bg-rose-100 text-[#881930] border-rose-200",
      tag: "Temple Zari"
    },
    {
      name: "Banarasi Silk Sarees",
      href: "/products?category=banarasi-silk",
      badge: "Varanasi",
      badgeColor: "bg-amber-100 text-amber-900 border-amber-300",
      tag: "Katan & Tanchoi"
    },
    {
      name: "Kanjivaram Temple Silk",
      href: "/products?category=kanjivaram-silk",
      badge: "Korvai Zari",
      badgeColor: "bg-rose-100 text-[#881930] border-rose-200",
      tag: "Mulberry Silk"
    },
    {
      name: "Chanderi & Sheer Organza",
      href: "/products?category=chanderi-organza",
      badge: "Featherlight",
      badgeColor: "bg-emerald-100 text-emerald-900 border-emerald-200",
      tag: "Gold Buti"
    },
    {
      name: "Kosa Salwar Suits & Dupattas",
      href: "/products?search=salwar",
      badge: "Unstitched",
      badgeColor: "bg-purple-100 text-purple-900 border-purple-200",
      tag: "Champa Zari"
    },
    {
      name: "Handloom Cotton & Jamdani",
      href: "/products?category=handloom-cotton",
      badge: "Breathable",
      badgeColor: "bg-stone-100 text-stone-800 border-stone-200",
      tag: "Pure Cotton"
    },
    {
      name: "Bridal Heritage Trousseau",
      href: "/products?category=bridal-heritage",
      badge: "Heirloom",
      badgeColor: "bg-amber-100 text-amber-950 border-amber-400 font-bold",
      tag: "Grand Kadwa"
    }
  ];
  return <AnimatePresence>
      {isOpen && <div className="fixed inset-0 z-50 lg:hidden overflow-hidden">
          {
    /* 1. Backdrop Overlay */
  }
          <motion.div
    initial={prefersReduced ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0 }}
    transition={{ duration: 0.22 }}
    className="fixed inset-0 bg-stone-950/65 backdrop-blur-xs cursor-pointer"
    onClick={onClose}
    aria-label="Close navigation menu"
  />

          {
    /* 2. Slide-Over Drawer Container */
  }
          <div className="fixed inset-y-0 left-0 max-w-full flex pointer-events-none">
            <motion.aside
    initial={prefersReduced ? false : { x: "-100%" }}
    animate={{ x: 0 }}
    exit={prefersReduced ? void 0 : { x: "-100%" }}
    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    className="pointer-events-auto w-[86vw] max-w-[340px] bg-white text-stone-900 shadow-2xl flex flex-col justify-between overflow-hidden border-r border-stone-200"
    role="dialog"
    aria-modal="true"
    aria-label="Mobile Navigation"
  >
          {
    /* Top Brand & User Card Section */
  }
          <div className="bg-gradient-to-br from-[#4a0e1b] via-[#6b1426] to-[#520f1d] text-white p-4 sm:p-5 relative overflow-hidden shrink-0">
            {
    /* Subtle background decorative pattern */
  }
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#f2ce6e_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

            {
    /* Top Close Button & Silk Mark Tag */
  }
            <div className="flex items-center justify-between mb-3.5 relative z-10">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-[#f2ce6e]/30 text-[10px] text-[#f2ce6e] font-semibold">
                <Sparkles className="w-3 h-3 text-[#f2ce6e]" />
                <span>Silk Mark Certified 100% Pure</span>
              </div>

              <button
    type="button"
    onClick={onClose}
    className="min-w-[40px] min-h-[40px] rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
    aria-label="Close menu"
  >
                <X className="w-5 h-5" />
              </button>
            </div>

            {
    /* Brand Logo & Name */
  }
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#f2ce6e] via-[#dfb746] to-[#b38827] text-[#4a0e1b] flex items-center justify-center shadow-md font-serif font-bold text-lg shrink-0 border border-amber-300">
                MD
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-serif text-base font-bold text-stone-50 truncate leading-snug">
                  Maheshram Dewangan &amp; Bros.
                </h2>
                <p className="text-[10px] text-amber-200 uppercase tracking-wider font-semibold truncate">
                  Handloom Tussar Silk · Champa (C.G.)
                </p>
              </div>
            </div>

            {
    /* User Profile Mini Banner */
  }
            <div className="mt-3.5 pt-3 border-t border-white/15 relative z-10">
              {isAuthenticated && user ? <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-[#f2ce6e] text-[#4a0e1b] font-bold text-xs flex items-center justify-center shrink-0">
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{user.name}</p>
                      <p className="text-[10px] text-amber-200/90 truncate">
                        {user.role === "admin" ? "\u2B50 Administrator" : "Valued Patron"}
                      </p>
                    </div>
                  </div>
                  <Link
    to="/profile"
    onClick={onClose}
    className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-semibold transition-colors shrink-0"
  >
                    Profile
                  </Link>
                </div> : <div className="grid grid-cols-2 gap-2">
                  <Link
    to="/login"
    onClick={onClose}
    className="py-1.5 px-3 rounded-lg bg-[#f2ce6e] hover:bg-[#ffe394] text-[#4a0e1b] text-xs font-bold text-center transition-colors shadow-xs"
  >
                    Sign In
                  </Link>
                  <Link
    to="/register"
    onClick={onClose}
    className="py-1.5 px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/20 text-xs font-bold text-center transition-colors"
  >
                    Register
                  </Link>
                </div>}
            </div>
          </div>

          {
    /* Quick Deliver To Address Strip */
  }
          <div className="bg-[#fcfaf7] px-4 py-2.5 border-b border-stone-200 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#881930] shrink-0" />
              <div className="text-[11px] truncate">
                <span className="text-stone-500 font-medium mr-1">Deliver to:</span>
                <span className="font-bold text-stone-900">
                  {defaultAddress ? `${defaultAddress.city} - ${defaultAddress.pincode}` : "Select Pincode"}
                </span>
              </div>
            </div>
            <button
    type="button"
    onClick={() => {
      onClose();
      onOpenAddressModal();
    }}
    className="text-[11px] font-bold text-[#881930] hover:underline shrink-0"
  >
              {defaultAddress ? "Change" : "Set"}
            </button>
          </div>

          {
    /* Scrollable Navigation Body */
  }
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-5 text-xs divide-y divide-stone-100">
            {
    /* Section 1: Main Destinations */
  }
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#a07817] px-2 mb-1.5">
                Explore Store
              </p>

              <Link
    to="/"
    onClick={onClose}
    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${location.pathname === "/" ? "bg-[#881930] text-white font-bold shadow-xs" : "text-stone-800 hover:bg-stone-50"}`}
  >
                <div className="flex items-center gap-2.5">
                  <Home className="w-4 h-4 text-inherit" />
                  <span className="text-xs font-medium">Home Storefront</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </Link>

              <Link
    to="/products"
    onClick={onClose}
    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${location.pathname === "/products" && !location.search ? "bg-[#881930] text-white font-bold shadow-xs" : "text-stone-800 hover:bg-stone-50"}`}
  >
                <div className="flex items-center gap-2.5">
                  <Grid className="w-4 h-4 text-inherit" />
                  <span className="text-xs font-medium">All Sarees Catalogue</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-50 text-[#881930] font-bold border border-amber-200">
                  All Weaves
                </span>
              </Link>

              <Link
    to="/categories"
    onClick={onClose}
    className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${location.pathname === "/categories" ? "bg-[#881930] text-white font-bold shadow-xs" : "text-stone-800 hover:bg-stone-50"}`}
  >
                <div className="flex items-center gap-2.5">
                  <Layers className="w-4 h-4 text-inherit" />
                  <span className="text-xs font-medium">Weaving Traditions &amp; Guilds</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </Link>
            </div>

            {
    /* Section 2: Authentic Handloom Categories */
  }
            <div className="pt-4 space-y-1">
              <div className="flex items-center justify-between px-2 mb-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#a07817]">
                  Handloom Varieties
                </p>
                <span className="text-[10px] text-stone-400">Pure Silk Mark</span>
              </div>

              {heritageCategories.map((cat) => {
    const isActive = location.pathname + location.search === cat.href;
    return <Link
      key={cat.name}
      to={cat.href}
      onClick={onClose}
      className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all ${isActive ? "bg-[#881930] text-white font-bold shadow-xs" : "text-stone-700 hover:bg-stone-50 hover:text-[#881930]"}`}
    >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
      className={`w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? "bg-[#f2ce6e]" : "bg-[#881930]"}`}
    />
                      <span className="truncate text-xs font-medium">{cat.name}</span>
                    </div>

                    <span
      className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border shrink-0 ${isActive ? "bg-[#f2ce6e] text-stone-950 border-transparent" : cat.badgeColor}`}
    >
                      {cat.badge}
                    </span>
                  </Link>;
  })}
            </div>

            {
    /* Section 3: Customer Bag & Quick Links */
  }
            <div className="pt-4 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#a07817] px-2 mb-1.5">
                My Shopping &amp; Orders
              </p>

              <button
    type="button"
    onClick={() => {
      onClose();
      setIsCartDrawerOpen(true);
    }}
    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-stone-800 hover:bg-stone-50 transition-colors cursor-pointer text-left"
  >
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4 text-[#881930]" />
                  <span className="text-xs font-medium">Shopping Bag</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {totalItemsCount > 0 ? <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#881930] text-white">
                      {totalItemsCount} sarees · {formatINR(subtotal)}
                    </span> : <span className="text-[10px] text-stone-400">Empty</span>}
                </div>
              </button>

              <Link
    to="/wishlist"
    onClick={onClose}
    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-stone-800 hover:bg-stone-50 transition-colors"
  >
                <div className="flex items-center gap-2.5">
                  <Heart className="w-4 h-4 text-rose-600" />
                  <span className="text-xs font-medium">Saved Sarees (Wishlist)</span>
                </div>
                {wishlistCount > 0 && <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                    {wishlistCount}
                  </span>}
              </Link>

              <Link
    to="/order-tracking"
    onClick={onClose}
    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-stone-800 hover:bg-stone-50 transition-colors"
  >
                <div className="flex items-center gap-2.5">
                  <Truck className="w-4 h-4 text-[#881930]" />
                  <span className="text-xs font-medium">Track Shipment &amp; Orders</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
              </Link>

              <Link
    to="/profile"
    onClick={onClose}
    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-stone-800 hover:bg-stone-50 transition-colors"
  >
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-stone-600" />
                  <span className="text-xs font-medium">Manage Account &amp; Invoices</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
              </Link>
            </div>

            {
    /* Section 4: Store Information & Direct Support */
  }
            <div className="pt-4 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#a07817] px-2 mb-1">
                Artisan Assistance
              </p>

              <a
    href="https://wa.me/919425505875?text=Hello%2C%20I%20am%20interested%20in%20your%20Handloom%20Tussar%20Silk%20Sarees."
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 hover:bg-emerald-100 transition-colors"
  >
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <p className="text-xs font-bold leading-tight">WhatsApp Saree Consultation</p>
                    <p className="text-[10px] text-emerald-700">Live Video Call &amp; Custom Orders</p>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </a>

              <a
    href="tel:09425505875"
    className="flex items-center gap-2 px-3 py-2 rounded-xl text-stone-700 hover:bg-stone-50 transition-colors"
  >
                <Phone className="w-3.5 h-3.5 text-[#881930]" />
                <span className="text-xs">Direct Call: +91 94255 05875</span>
              </a>

              <Link
    to="/about"
    onClick={onClose}
    className="flex items-center gap-2 px-3 py-2 rounded-xl text-stone-700 hover:bg-stone-50 transition-colors"
  >
                <Award className="w-3.5 h-3.5 text-[#a07817]" />
                <span className="text-xs">About Champa Handloom Weaving</span>
              </Link>
            </div>

            {
    /* Admin Portal Shortcut if Admin */
  }
            {isAdmin && <div className="pt-3">
                <Link
    to="/admin/dashboard"
    onClick={onClose}
    className="flex items-center justify-between p-2.5 rounded-xl bg-stone-900 text-amber-300 font-semibold text-xs shadow-sm hover:bg-stone-800 transition-colors"
  >
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-400" />
                    <span>Admin Control Dashboard</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>}
          </div>

          {
    /* Bottom Footer: Sign Out / Store Address */
  }
          <div className="p-3 bg-stone-50 border-t border-stone-200 shrink-0">
            {isAuthenticated ? <button
    type="button"
    onClick={() => {
      logout();
      onClose();
    }}
    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-rose-700 hover:bg-rose-50 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
  >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out from Account</span>
              </button> : <div className="text-center">
                <p className="text-[10px] text-stone-500 font-medium">
                  Opp. Post Office, Gowshala Road, Champa - 495 671 (C.G.)
                </p>
                <p className="text-[9px] text-[#a07817] font-semibold mt-0.5">
                  Silk Mark Authenticated · Handloom Direct
                </p>
              </div>}
          </div>
            </motion.aside>
          </div>
        </div>}
    </AnimatePresence>;
};
export default MobileNavDrawer;

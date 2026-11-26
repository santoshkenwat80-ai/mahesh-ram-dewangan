import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Shield,
  Sparkles,
  ChevronDown,
  Truck,
  Images,
  Search
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
import { AddressModalWithOtp } from "../common/AddressModalWithOtp";
import { GlobalSearchBar } from "./GlobalSearchBar";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { AnimatedBadgeCount } from "../common/LuxuryMotion";
export const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const accountDropdownRef = useRef(null);
  const { totalItemsCount, setIsCartDrawerOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  useEffect(() => {
    const handleClickOutside = (event) => {
      const target = event.target;
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(target)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
  }, [location.pathname, location.search]);
  const isProductDetailPage = location.pathname.startsWith("/products/") && location.pathname !== "/products" || location.pathname.startsWith("/product/") || location.pathname.startsWith("/sarees/");
  const categoryNavLinks = [
    { name: "Handloom Kosa", href: "/products?search=kosa" },
    { name: "Tussar Silk", href: "/products?fabric=Tussar" },
    { name: "Salwar Suits", href: "/products?search=salwar" },
    { name: "Dupattas", href: "/products?search=dupatta" },
    { name: "Shawls", href: "/products?search=shawl" },
    { name: "Dress Materials", href: "/products?search=dress" },
    { name: "Banarasi Silk", href: "/products?category=banarasi-silk" },
    { name: "All Sarees", href: "/products" }
  ];
  return <>
      {
    /* 1. Royal Deep Maroon Announcement Bar */
  }
      <div className="bg-[#3B101F] text-[#FFF8EE] text-xs py-1.5 px-3 sm:px-4 border-b border-[#D4AF37]/25">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
            <span className="truncate text-[#FFF8EE]/95">
              Pure Champa Kosa &amp; Silk · Silk Mark Certified · Complimentary Pan-India Insured Shipping
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link
    to="/order-tracking"
    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D4AF37] hover:text-white transition-colors whitespace-nowrap"
  >
              <Truck className="w-3 h-3 sm:hidden" />
              <span>Track Order</span>
            </Link>
          </div>
        </div>
      </div>

      {
    /* 2. Main Sticky Navigation Header */
  }
      <header
    className={`sticky top-0 z-40 transition-all duration-300 border-b ${isScrolled ? "bg-white/95 backdrop-blur-md shadow-[0_6px_24px_rgba(59,16,31,0.08)] border-[#D4AF37]/40" : "bg-white/98 backdrop-blur-sm shadow-2xs border-stone-200/80"}`}
  >
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 flex items-center justify-between gap-1 sm:gap-4 h-14 sm:h-18 lg:h-20">
          {
    /* Mobile Hamburger Toggle */
  }
          <div className="flex items-center lg:hidden shrink-0">
            <button
    type="button"
    onClick={() => setMobileMenuOpen(true)}
    className="text-[#241B1D] min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-[#FFF8EE] active:bg-[#F5E8D3] rounded-xl transition-colors cursor-pointer"
    aria-label="Open navigation menu"
    aria-expanded={mobileMenuOpen}
  >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          {
    /* Brand Logo & Wordmark */
  }
          <Link
    to="/"
    className="flex items-center gap-2 sm:gap-3 group flex-1 lg:flex-none min-w-0 focus-visible:outline-none"
    aria-label="Maheshram Dewangan & Bros. Home"
  >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#641C32] to-[#3B101F] text-[#D4AF37] flex items-center justify-center shadow-sm border border-[#D4AF37]/50 shrink-0 group-hover:shadow-md group-hover:scale-105 transition-all duration-200">
              <span className="font-serif text-xs sm:text-lg font-bold tracking-tight select-none">MD</span>
            </div>
            <div className="flex flex-col leading-none min-w-0 flex-1">
              <span className="font-serif text-[13.5px] sm:text-lg lg:text-xl font-bold tracking-tight text-[#641C32] group-hover:text-[#3B101F] transition-colors truncate block">
                Maheshram Dewangan<span className="hidden sm:inline"> &amp; Bros.</span>
              </span>
              <span className="text-[8.5px] sm:text-[9px] uppercase tracking-[0.06em] sm:tracking-[0.14em] text-[#99791D] font-semibold mt-0.5 truncate block">
                Handloom Tussar Silk · Champa
              </span>
            </div>
          </Link>

          {
    /* Global Search Bar (Desktop & Tablet >= md) */
  }
          <div className="hidden md:flex flex-1 max-w-lg mx-4">
            <GlobalSearchBar variant="desktop" />
          </div>

          {
    /* Action Icons */
  }
          <div className="flex items-center gap-0.5 sm:gap-2.5 shrink-0">
            {
    /* Mobile Search Toggle (< md) */
  }
            {!isProductDetailPage && <button
    type="button"
    onClick={() => setMobileSearchOpen((prev) => !prev)}
    className={`md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-all active:scale-95 cursor-pointer ${mobileSearchOpen ? "bg-[#641C32] text-white" : "text-[#241B1D] hover:text-[#641C32] hover:bg-[#FFF8EE]"}`}
    aria-label={mobileSearchOpen ? "Close search" : "Search sarees"}
    aria-expanded={mobileSearchOpen}
  >
                {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
              </button>}

            {
    /* Account Icon & Dropdown (Tablet/Desktop) */
  }
            <div className="hidden sm:block relative" ref={accountDropdownRef}>
              <button
    type="button"
    onClick={() => setAccountMenuOpen(!accountMenuOpen)}
    className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 text-[#241B1D] hover:text-[#641C32] hover:bg-[#FFF8EE] rounded-full sm:rounded-lg transition-colors cursor-pointer active:scale-95"
    aria-label="Account Options"
    aria-expanded={accountMenuOpen}
  >
                <User className="w-5 h-5" />
                <span className="hidden xl:inline text-xs font-medium">
                  {isAuthenticated ? user?.name ? user.name.split(" ")[0] : "Account" : "Sign In"}
                </span>
                <ChevronDown
    className={`hidden xl:inline w-3 h-3 text-stone-400 transition-transform duration-200 ${accountMenuOpen ? "rotate-180 text-[#641C32]" : ""}`}
  />
              </button>

              <AnimatePresence>
                {accountMenuOpen && <motion.div
    initial={prefersReduced ? false : { opacity: 0, scale: 0.95, y: -6 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={prefersReduced ? void 0 : { opacity: 0, scale: 0.96, y: -4 }}
    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
    className="absolute right-0 mt-2 w-60 bg-white border border-[#D4AF37]/40 rounded-xl shadow-xl py-2 z-50 origin-top-right"
  >
                  {isAuthenticated ? <>
                      <div className="px-4 py-2.5 border-b border-stone-100 bg-[#FFF8EE]/70">
                        <p className="text-[11px] text-stone-500">Signed in as</p>
                        <p className="text-sm font-semibold text-[#241B1D] truncate">
                          {user?.name}
                        </p>
                        <span className="inline-block mt-0.5 text-[10px] text-[#99791D] font-semibold uppercase tracking-wider">
                          {user?.role === "admin" ? "Administrator" : "Valued Patron"}
                        </span>
                      </div>
                      <Link
    to="/profile?tab=contact"
    onClick={() => setAccountMenuOpen(false)}
    className="block px-4 py-2 text-xs font-medium text-[#241B1D] hover:bg-[#FFF8EE] hover:text-[#641C32]"
  >
                        My Account Details
                      </Link>
                      <Link
    to="/profile?tab=orders"
    onClick={() => setAccountMenuOpen(false)}
    className="block px-4 py-2 text-xs font-medium text-[#241B1D] hover:bg-[#FFF8EE] hover:text-[#641C32]"
  >
                        Order History
                      </Link>
                      <Link
    to="/profile?tab=tracking"
    onClick={() => setAccountMenuOpen(false)}
    className="flex items-center justify-between px-4 py-2 text-xs font-medium text-[#241B1D] hover:bg-[#FFF8EE] hover:text-[#641C32]"
  >
                        <span>Track Current Shipments</span>
                        <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-semibold">
                          Live
                        </span>
                      </Link>
                      <Link
    to="/profile?tab=addresses"
    onClick={() => setAccountMenuOpen(false)}
    className="block px-4 py-2 text-xs font-medium text-[#241B1D] hover:bg-[#FFF8EE] hover:text-[#641C32]"
  >
                        Saved Delivery Addresses
                      </Link>
                      {isAdmin && <>
                          <Link
    to="/admin/dashboard"
    onClick={() => setAccountMenuOpen(false)}
    className="flex items-center gap-2 px-4 py-2 text-xs text-[#641C32] font-semibold hover:bg-[#FFF8EE]"
  >
                            <Shield className="w-3.5 h-3.5" /> Admin Console
                          </Link>
                          <Link
    to="/admin/hero-slides"
    onClick={() => setAccountMenuOpen(false)}
    className="flex items-center gap-2 px-4 py-2 text-xs text-[#99791D] font-semibold hover:bg-[#FFF8EE]"
  >
                            <Images className="w-3.5 h-3.5" /> Edit Hero Slideshow
                          </Link>
                        </>}
                      <div className="border-t border-stone-100 mt-1 pt-1">
                        <button
    type="button"
    onClick={() => {
      logout();
      setAccountMenuOpen(false);
    }}
    className="w-full text-left px-4 py-2 text-xs font-medium text-[#641C32] hover:bg-rose-50 cursor-pointer"
  >
                          Sign Out
                        </button>
                      </div>
                    </> : <>
                      <div className="px-4 py-2.5 border-b border-stone-100 bg-[#FFF8EE]/70">
                        <p className="text-xs font-semibold text-[#241B1D]">
                          Welcome to Maheshram Dewangan &amp; Bros.
                        </p>
                        <p className="text-[11px] text-stone-500">
                          Access your saved sarees and orders
                        </p>
                      </div>
                      <Link
    to="/login"
    onClick={() => setAccountMenuOpen(false)}
    className="flex items-center justify-between px-4 py-2.5 text-xs font-bold text-[#641C32] hover:bg-[#FFF8EE] transition-colors"
  >
                        <div className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-[#641C32]" />
                          <span>Sign In with Password</span>
                        </div>
                      </Link>
                      <Link
    to="/register"
    onClick={() => setAccountMenuOpen(false)}
    className="block px-4 py-2 text-xs font-medium text-[#241B1D] hover:bg-[#FFF8EE]"
  >
                        Create New Account (Register)
                      </Link>
                    </>}
                  </motion.div>}
              </AnimatePresence>
            </div>

            {
    /* Direct Track Order Button (Tablet/Desktop) */
  }
            <Link
    to="/order-tracking"
    className="hidden sm:flex relative p-2 sm:px-3 sm:py-2 text-[#241B1D] hover:text-[#641C32] hover:bg-[#FFF8EE] rounded-full sm:rounded-lg transition-colors items-center gap-1.5"
    title="Track Order Status"
    aria-label="Track Order"
  >
              <Truck className="w-5 h-5" />
              <span className="hidden xl:inline text-xs font-medium">Track</span>
            </Link>

            {
    /* Wishlist Icon */
  }
            <Link
    to="/wishlist"
    className="relative min-w-[44px] min-h-[44px] flex items-center justify-center p-2 sm:px-3 sm:py-2 text-[#241B1D] hover:text-[#641C32] hover:bg-[#FFF8EE] rounded-full sm:rounded-lg transition-colors gap-1.5"
    title="Wishlist (Saved Sarees)"
    aria-label="Wishlist"
  >
              <div className="relative">
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && <AnimatedBadgeCount
    count={wishlistCount}
    className="sm:hidden absolute -top-1.5 -right-2 bg-[#641C32] text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center font-mono tabular-nums shadow-xs ring-1 ring-white"
  />}
              </div>
              <span className="hidden xl:inline text-xs font-medium">Wishlist</span>
              {wishlistCount > 0 && <AnimatedBadgeCount
    count={wishlistCount}
    className="hidden sm:inline-flex bg-[#641C32] text-white text-[10px] font-bold rounded-full h-4.5 px-1.5 items-center justify-center font-mono tabular-nums shadow-xs"
  />}
            </Link>

            {
    /* Cart Icon & Drawer Trigger */
  }
            <button
    type="button"
    onClick={() => setIsCartDrawerOpen(true)}
    className="relative min-w-[44px] min-h-[44px] flex items-center justify-center p-2 sm:px-3 sm:py-2 text-[#241B1D] hover:text-[#641C32] hover:bg-[#FFF8EE] rounded-full sm:rounded-lg transition-colors gap-1.5 cursor-pointer active:scale-95"
    title="Shopping Cart (Shopping Bag)"
    aria-label="Cart"
  >
              <div className="relative">
                <ShoppingBag className="w-5 h-5" />
                {totalItemsCount > 0 && <AnimatedBadgeCount
    count={totalItemsCount}
    className="sm:hidden absolute -top-1.5 -right-2 bg-[#641C32] text-white text-[10px] font-bold rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center font-mono tabular-nums shadow-xs ring-1 ring-white"
  />}
              </div>
              <span className="hidden xl:inline text-xs font-medium">Cart</span>
              {totalItemsCount > 0 && <AnimatedBadgeCount
    count={totalItemsCount}
    className="hidden sm:inline-flex bg-[#641C32] text-white text-[10px] font-bold rounded-full h-4.5 px-1.5 items-center justify-center font-mono tabular-nums shadow-xs"
  />}
            </button>
          </div>
        </div>

        {
    /* Lower Zone: Clean Single-Line Category Navigation Links (Desktop >= lg) */
  }
        <div className="hidden lg:block border-t border-[#D4AF37]/20 bg-[#FFF8EE]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center justify-center gap-6 xl:gap-8 h-11 text-xs font-semibold uppercase tracking-wider text-[#241B1D]">
              {categoryNavLinks.map((link) => {
    const isActive = location.pathname + location.search === link.href;
    return <Link
      key={link.name}
      to={link.href}
      className={`relative whitespace-nowrap shrink-0 transition-colors py-2 ${isActive ? "text-[#641C32] font-bold" : "text-[#241B1D]/85 hover:text-[#641C32]"}`}
    >
                    <span>{link.name}</span>
                    {isActive && <motion.span
      layoutId="headerNavUnderline"
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#641C32] rounded-full"
    />}
                  </Link>;
  })}
            </nav>
          </div>
        </div>

        {
    /* Collapsible Mobile Search Row (< md) */
  }
        <AnimatePresence>
          {mobileSearchOpen && !isProductDetailPage && <motion.div
    initial={prefersReduced ? false : { opacity: 0, y: -6 }}
    animate={{ opacity: 1, y: 0 }}
    exit={prefersReduced ? void 0 : { opacity: 0, y: -6 }}
    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
    className="md:hidden border-t border-[#D4AF37]/25 px-3 py-2.5 bg-[#FFF8EE]"
  >
              <GlobalSearchBar
    variant="mobile"
    onCloseMobile={() => setMobileSearchOpen(false)}
  />
            </motion.div>}
        </AnimatePresence>
      </header>

      {
    /* Mobile Slide-Over Navigation Drawer */
  }
      <MobileNavDrawer
    isOpen={mobileMenuOpen}
    onClose={() => setMobileMenuOpen(false)}
    onOpenAddressModal={() => setIsAddressModalOpen(true)}
  />

      {
    /* Mobile Quick Category Ribbon */
  }
      {!isProductDetailPage && <div className="lg:hidden border-b border-[#D4AF37]/25 bg-[#FFF8EE] px-3 py-2 overflow-x-auto no-scrollbar scroll-smooth snap-x">
          <div className="flex items-center gap-2 whitespace-nowrap min-w-max pr-2">
            {categoryNavLinks.map((cat) => {
    const isActive = location.pathname + location.search === cat.href;
    return <Link
      key={cat.name}
      to={cat.href}
      className={`snap-start inline-flex items-center min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95 ${isActive ? "bg-[#641C32] text-white shadow-xs font-bold border border-[#D4AF37]/50" : "bg-white text-[#241B1D] hover:bg-stone-50 hover:text-[#641C32] border border-[#D4AF37]/30"}`}
    >
                  <span>{cat.name}</span>
                </Link>;
  })}
          </div>
        </div>}

      {
    /* Delivery Address Modal */
  }
      <AddressModalWithOtp
    isOpen={isAddressModalOpen}
    onClose={() => setIsAddressModalOpen(false)}
    onSuccess={() => setIsAddressModalOpen(false)}
    title="Delivery Address &amp; Contact Details"
  />
    </>;
};

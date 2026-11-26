import { Link, useLocation } from "react-router-dom";
import { Home, Grid, Search, ShoppingBag, User } from "lucide-react";
import { motion } from "motion/react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { AnimatedBadgeCount } from "../common/LuxuryMotion";
export const MobileBottomNav = () => {
  const location = useLocation();
  const { totalItemsCount } = useCart();
  const { isAuthenticated } = useAuth();
  const navItems = [
    { label: "Home", icon: Home, path: "/" },
    { label: "Sarees", icon: Grid, path: "/products" },
    { label: "Search", icon: Search, path: "/search" },
    { label: "Bag", icon: ShoppingBag, path: "/cart", badge: totalItemsCount },
    { label: isAuthenticated ? "Profile" : "Sign In", icon: User, path: isAuthenticated ? "/profile" : "/login" }
  ];
  return <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 px-1 py-1 shadow-lg pb-safe">
      <div className="grid grid-cols-5 items-center">
        {navItems.map((item) => {
    const Icon = item.icon;
    const isActive = location.pathname === item.path;
    return <Link
      key={item.path}
      to={item.path}
      className={`min-h-[48px] flex flex-col items-center justify-center py-1 rounded-lg transition-all active:scale-95 relative ${isActive ? "text-[#881930] font-bold" : "text-stone-500 hover:text-stone-800"}`}
    >
              {isActive && <motion.span
      layoutId="mobileBottomNavPill"
      transition={{ type: "spring", stiffness: 450, damping: 32 }}
      className="absolute top-0 w-7 h-0.5 rounded-full bg-[#881930]"
    />}
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform duration-150 ${isActive ? "stroke-[2.5px] scale-105" : "stroke-2"}`} />
                {item.badge !== void 0 && item.badge > 0 ? <AnimatedBadgeCount
      count={item.badge}
      className="absolute -top-1.5 -right-2.5 bg-[#881930] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-1 ring-white"
    /> : null}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
            </Link>;
  })}
      </div>
    </nav>;
};

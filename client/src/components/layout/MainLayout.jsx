import { Outlet, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartDrawer } from "../cart/CartDrawer";
import { MobileBottomNav } from "./MobileBottomNav";
export const MainLayout = () => {
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const isProductDetailPage = location.pathname.startsWith("/products/") && location.pathname !== "/products" || location.pathname.startsWith("/product/") || location.pathname.startsWith("/sarees/");
  return <div className="min-h-screen flex flex-col bg-[#FFF8EE] text-[#241B1D]">
      <Header />
      <main className={`flex-1 ${isProductDetailPage ? "pb-0" : "pb-16 md:pb-0"}`}>
        <motion.div
    key={location.pathname}
    initial={prefersReduced ? false : { opacity: 0.94, y: 4 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
  >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <CartDrawer />
      {!isProductDetailPage && <MobileBottomNav />}
    </div>;
};

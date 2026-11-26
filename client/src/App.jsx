import { useEffect } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { MotionConfig } from "motion/react";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { AppRoutes } from "./routes/AppRoutes";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};
export default function App() {
  return <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <ScrollToTop />
                <Toaster
    position="top-right"
    toastOptions={{
      duration: 3500,
      style: {
        background: "#FFFFFF",
        color: "#241B1D",
        border: "1px solid #D4AF37",
        boxShadow: "0 8px 24px rgba(59, 16, 31, 0.12)",
        borderRadius: "12px",
        fontSize: "13px",
        fontWeight: 500
      },
      success: {
        iconTheme: {
          primary: "#059669",
          secondary: "#FFFFFF"
        }
      },
      error: {
        iconTheme: {
          primary: "#641C32",
          secondary: "#FFFFFF"
        }
      }
    }}
  />
                <AppRoutes />
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </BrowserRouter>
      </MotionConfig>
    </ErrorBoundary>;
}

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { useCart } from "./CartContext";
import toast from "react-hot-toast";
const WishlistContext = createContext(void 0);
const LOCAL_WISHLIST_KEY = "saree_sansar_wishlist";
const parseStoredWishlist = (raw) => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = /* @__PURE__ */ new Set();
    const valid = [];
    for (const item of parsed) {
      if (item && typeof item === "object" && typeof item.id === "string" && !seen.has(item.id)) {
        seen.add(item.id);
        valid.push(item);
      }
    }
    return valid;
  } catch {
    return [];
  }
};
export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(() => {
    try {
      return parseStoredWishlist(localStorage.getItem(LOCAL_WISHLIST_KEY));
    } catch {
      return [];
    }
  });
  const { addToCart } = useCart();
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
    }
  }, [wishlist]);
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === LOCAL_WISHLIST_KEY) {
        setWishlist(parseStoredWishlist(e.newValue));
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);
  const toggleWishlist = useCallback((product) => {
    if (!product || !product.id) return;
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        toast.success("Removed from wishlist");
        return prev.filter((p) => p.id !== product.id);
      }
      toast.success(`Saved ${product.name} to wishlist`);
      return [...prev, product];
    });
  }, []);
  const addToWishlist = toggleWishlist;
  const removeFromWishlist = useCallback((productId) => {
    setWishlist((prev) => {
      if (!prev.some((p) => p.id === productId)) return prev;
      toast.success("Removed from wishlist");
      return prev.filter((p) => p.id !== productId);
    });
  }, []);
  const clearWishlist = useCallback((silent = false) => {
    setWishlist([]);
    if (!silent) {
      toast.success("Wishlist cleared");
    }
  }, []);
  const wishlistIdSet = useMemo(() => new Set(wishlist.map((p) => p.id)), [wishlist]);
  const isInWishlist = useCallback(
    (productId) => wishlistIdSet.has(productId),
    [wishlistIdSet]
  );
  const moveToCart = useCallback(
    (product) => {
      addToCart(product, 1);
      setWishlist((prev) => prev.filter((p) => p.id !== product.id));
    },
    [addToCart]
  );
  const moveAllToCart = useCallback(() => {
    if (wishlist.length === 0) return;
    wishlist.forEach((product) => addToCart(product, 1));
    setWishlist([]);
  }, [wishlist, addToCart]);
  return <WishlistContext.Provider
    value={{
      wishlist,
      addToWishlist,
      toggleWishlist,
      removeFromWishlist,
      clearWishlist,
      isInWishlist,
      moveToCart,
      moveAllToCart,
      wishlistCount: wishlist.length
    }}
  >
      {children}
    </WishlistContext.Provider>;
};
export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used within a WishlistProvider");
  return context;
};

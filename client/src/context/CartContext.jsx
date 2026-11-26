import { createContext, useContext, useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
const CartContext = createContext(void 0);
const LOCAL_CART_KEY = "saree_sansar_cart";
export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const stored = localStorage.getItem(LOCAL_CART_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) => item && typeof item === "object" && item.product && typeof item.product.price === "number" && typeof item.quantity === "number"
      );
    } catch {
      return [];
    }
  });
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  useEffect(() => {
    try {
      localStorage.removeItem("saree_sansar_applied_coupon");
    } catch {
    }
  }, []);
  useEffect(() => {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
  }, [items]);
  const addToCart = (product, quantity = 1, selectedBlouseOption = "Unstitched Fabric (Included)") => {
    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.productId === product.id);
      if (existingIndex > -1) {
        const updated = [...prevItems];
        const newQty = updated[existingIndex].quantity + quantity;
        if (newQty > product.stock) {
          toast.error(`Only ${product.stock} pieces available in stock`);
          return prevItems;
        }
        updated[existingIndex].quantity = newQty;
        toast.success(`Updated quantity for ${product.name}`);
        return updated;
      } else {
        if (quantity > product.stock) {
          toast.error(`Only ${product.stock} pieces available in stock`);
          return prevItems;
        }
        const newItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          productId: product.id,
          product,
          quantity,
          selectedBlouseOption
        };
        toast.success(`Added ${product.name} to cart!`);
        return [...prevItems, newItem];
      }
    });
    setIsCartDrawerOpen(true);
  };
  const removeFromCart = (itemId) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId));
    toast.success("Removed from cart");
  };
  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setItems(
      (prev) => prev.map((item) => {
        if (item.id === itemId) {
          if (quantity > item.product.stock) {
            toast.error(`Maximum available stock is ${item.product.stock}`);
            return item;
          }
          return { ...item, quantity };
        }
        return item;
      })
    );
  };
  const clearCart = () => {
    setItems([]);
  };
  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [items]);
  const totalItemsCount = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);
  const shippingFee = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal >= 2e3 ? 0 : 150;
  }, [subtotal]);
  const totalAmount = useMemo(() => {
    return Math.max(0, subtotal + shippingFee);
  }, [subtotal, shippingFee]);
  return <CartContext.Provider
    value={{
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      subtotal,
      shippingFee,
      totalAmount,
      totalItemsCount,
      isCartDrawerOpen,
      setIsCartDrawerOpen
    }}
  >
      {children}
    </CartContext.Provider>;
};
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};

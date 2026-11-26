import { useNavigate } from "react-router-dom";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCart } from "../../context/CartContext";
import { formatINR } from "../../utils/currency";
import { resolveProductImage, handleImageError } from "../../utils/image";
import { Button } from "../common/Button";
export const CartDrawer = () => {
  const {
    items,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    totalItemsCount
  } = useCart();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  return <AnimatePresence>
      {isCartDrawerOpen && <div className="fixed inset-0 z-50 overflow-hidden">
          <motion.div
    initial={prefersReduced ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="fixed inset-0 bg-[#241B1D]/55 backdrop-blur-xs"
    onClick={() => setIsCartDrawerOpen(false)}
  />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-8 sm:pl-10">
            <motion.div
    initial={prefersReduced ? false : { x: "100%" }}
    animate={{ x: 0 }}
    exit={prefersReduced ? void 0 : { x: "100%" }}
    transition={{ type: "spring", damping: 28, stiffness: 300 }}
    className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-[#D4AF37]/40"
  >
              {
    /* Header */
  }
              <div className="p-5 border-b border-[#D4AF37]/25 flex items-center justify-between bg-[#FFF8EE]">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-5 h-5 text-[#641C32]" />
                  <h2 className="font-serif font-semibold text-lg text-[#241B1D]">
                    Shopping Bag ({totalItemsCount})
                  </h2>
                </div>
                <button
    type="button"
    onClick={() => setIsCartDrawerOpen(false)}
    className="text-stone-500 hover:text-[#641C32] p-1.5 rounded-lg hover:bg-white transition-colors cursor-pointer"
    aria-label="Close cart"
  >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {
    /* Body */
  }
              <div className="flex-1 overflow-y-auto p-5 divide-y divide-stone-100">
                {items.length === 0 ? <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="w-20 h-20 rounded-full bg-[#FFF8EE] border border-[#D4AF37]/40 flex items-center justify-center text-[#641C32] mb-4 shadow-xs">
                      <ShoppingBag className="w-9 h-9" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-[#241B1D] mb-2">
                      Your Bag is Empty
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-500 mb-6 max-w-xs leading-relaxed">
                      Discover our timeless handwoven Kosa &amp; Banarasi sarees and add royal elegance to your wardrobe.
                    </p>
                    <Button
    onClick={() => {
      setIsCartDrawerOpen(false);
      navigate("/products");
    }}
    variant="luxury"
  >
                      <Sparkles className="w-4 h-4 mr-2 text-[#D4AF37]" />
                      <span>Explore Sarees</span>
                    </Button>
                  </div> : <AnimatePresence initial={false}>
                    {items.map((item) => <motion.div
    key={item.id}
    layout={!prefersReduced}
    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={prefersReduced ? void 0 : { opacity: 0, x: 40 }}
    transition={{ duration: 0.22 }}
    className="py-4 first:pt-0 last:pb-0 flex gap-4"
  >
                        <img
    src={resolveProductImage(item.product.images[0])}
    alt={item.product.name}
    className="w-20 h-26 object-cover rounded-lg bg-[#FFF8EE] shrink-0 border border-[#D4AF37]/30"
    referrerPolicy="no-referrer"
    onError={handleImageError}
  />
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <h4 className="text-sm font-semibold text-[#241B1D] line-clamp-2 leading-snug">
                                {item.product.name}
                              </h4>
                              <button
    type="button"
    onClick={() => removeFromCart(item.id)}
    className="text-stone-400 hover:text-[#641C32] p-1 transition-colors cursor-pointer"
    title="Remove item"
  >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="text-xs text-stone-500 mt-1">
                              {item.product.fabric} · {item.product.color}
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            <div className="flex items-center border border-[#D4AF37]/40 rounded-lg bg-[#FFF8EE]/50">
                              <button
    type="button"
    onClick={() => updateQuantity(item.id, item.quantity - 1)}
    className="px-2 py-1 text-[#241B1D] hover:bg-white rounded-l-lg transition-colors cursor-pointer disabled:opacity-40"
    disabled={item.quantity <= 1}
  >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2.5 py-1 text-xs font-semibold font-mono tabular-nums text-[#241B1D]">
                                {item.quantity}
                              </span>
                              <button
    type="button"
    onClick={() => updateQuantity(item.id, item.quantity + 1)}
    className="px-2 py-1 text-[#241B1D] hover:bg-white rounded-r-lg transition-colors cursor-pointer"
  >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="text-right">
                              <span className="text-sm font-bold font-mono tabular-nums text-[#241B1D]">
                                {formatINR(item.product.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>)}
                  </AnimatePresence>}
              </div>

              {
    /* Footer */
  }
              {items.length > 0 && <div className="p-5 border-t border-[#D4AF37]/30 bg-[#FFF8EE] space-y-4">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-stone-700">
                      <span>Subtotal</span>
                      <span className="font-mono tabular-nums font-bold text-[#241B1D]">
                        {formatINR(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs text-stone-500">
                      <span>Shipping</span>
                      <span>{subtotal >= 2e3 ? "FREE" : "Calculated at checkout"}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Button
    onClick={() => {
      setIsCartDrawerOpen(false);
      navigate("/checkout");
    }}
    variant="luxury"
    className="w-full justify-between"
    size="lg"
  >
                      <span>Proceed to Checkout</span>
                      <span className="flex items-center gap-1 font-mono tabular-nums">
                        {formatINR(subtotal)} <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
                      </span>
                    </Button>
                    <Button
    onClick={() => {
      setIsCartDrawerOpen(false);
      navigate("/cart");
    }}
    variant="outline"
    className="w-full text-xs"
    size="sm"
  >
                      View Shopping Bag
                    </Button>
                  </div>
                </div>}
            </motion.div>
          </div>
        </div>}
    </AnimatePresence>;
};

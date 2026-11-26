import { Link, useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus, ArrowRight, ShieldCheck, Sparkles, Smartphone } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCart } from "../../context/CartContext";
import { formatINR } from "../../utils/currency";
import { resolveProductImage, handleImageError } from "../../utils/image";
import { Button } from "../../components/common/Button";
import { EmptyState } from "../../components/common/EmptyState";
export const Cart = () => {
  const {
    items,
    removeFromCart,
    updateQuantity,
    subtotal,
    shippingFee,
    totalAmount,
    totalItemsCount
  } = useCart();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const freeShippingThreshold = 2e3;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  if (items.length === 0) {
    return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
      title="Your Shopping Bag is Empty"
      description="You haven't added any handloom sarees to your bag yet. Explore our curated collections from Champa, Varanasi, and Kanchipuram."
      actionText="Discover Collections"
      onAction={() => navigate("/products")}
    />
      </div>;
  }
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 pb-28 sm:pb-14">
      <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#241B1D] mb-8">
        Shopping Bag ({totalItemsCount} {totalItemsCount === 1 ? "item" : "items"})
      </h1>

      {
    /* Free Shipping Tracker */
  }
      {amountNeededForFreeShipping > 0 ? <div className="bg-white border border-[#D4AF37]/50 rounded-xl p-4 mb-8 flex items-center justify-between text-xs text-[#241B1D]">
          <span>
            Add <strong className="text-[#641C32]">{formatINR(amountNeededForFreeShipping)}</strong> more to unlock{" "}
            <strong>Free Express Shipping</strong>!
          </span>
          <Link to="/products" className="font-semibold text-[#641C32] underline ml-2 shrink-0">
            Continue Shopping
          </Link>
        </div> : <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-8 flex items-center gap-2 text-xs text-emerald-800 font-medium">
          <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Congratulations! You qualify for complimentary insured shipping across India.</span>
        </div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {
    /* Items List */
  }
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#D4AF37]/30 divide-y divide-stone-100 overflow-hidden shadow-xs">
          <AnimatePresence initial={false}>
            {items.map((item) => <motion.div
    key={item.id}
    layout={!prefersReduced}
    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={prefersReduced ? void 0 : { opacity: 0, x: -24 }}
    transition={{ duration: 0.22 }}
    className="p-4 sm:p-6 flex flex-col sm:flex-row gap-5"
  >
                <Link to={`/products/${item.product.slug}`} className="shrink-0">
                  <img
    src={resolveProductImage(item.product.images[0])}
    alt={item.product.name}
    className="w-24 h-32 sm:w-28 sm:h-36 object-cover rounded-xl bg-[#FFF8EE] border border-[#D4AF37]/30"
    referrerPolicy="no-referrer"
    onError={handleImageError}
  />
                </Link>

                <div className="flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-[11px] font-semibold text-[#99791D] uppercase tracking-wider">
                          {item.product.fabric}
                        </span>
                        <Link
    to={`/products/${item.product.slug}`}
    className="block font-medium text-[#241B1D] text-sm sm:text-base hover:text-[#641C32] transition-colors mt-0.5"
  >
                          {item.product.name}
                        </Link>
                      </div>
                      <button
    type="button"
    onClick={() => removeFromCart(item.id)}
    className="text-stone-400 hover:text-[#641C32] p-1.5 transition-colors cursor-pointer"
    title="Remove Saree"
  >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-stone-500 mt-1">
                      Color: {item.product.color} · SKU: {item.product.sku}
                    </p>
                    <p className="text-xs text-stone-600 mt-1">
                      Blouse: {item.selectedBlouseOption || "Unstitched Fabric (Included)"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                    <div className="flex items-center border border-[#D4AF37]/40 rounded-lg bg-[#FFF8EE]/50">
                      <button
    type="button"
    onClick={() => updateQuantity(item.id, item.quantity - 1)}
    disabled={item.quantity <= 1}
    className="px-2.5 py-1 text-[#241B1D] hover:bg-white disabled:opacity-40 cursor-pointer rounded-l-lg"
  >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 py-1 text-xs font-mono font-semibold text-[#241B1D]">
                        {item.quantity}
                      </span>
                      <button
    type="button"
    onClick={() => updateQuantity(item.id, item.quantity + 1)}
    disabled={item.quantity >= item.product.stock}
    className="px-2.5 py-1 text-[#241B1D] hover:bg-white disabled:opacity-40 cursor-pointer rounded-r-lg"
  >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-bold text-[#241B1D] font-mono tabular-nums">
                        {formatINR(item.product.price * item.quantity)}
                      </span>
                      {item.quantity > 1 && <span className="block text-[11px] text-stone-400 font-mono">
                          ({formatINR(item.product.price)} each)
                        </span>}
                    </div>
                  </div>
                </div>
              </motion.div>)}
          </AnimatePresence>
        </div>

        {
    /* Order Summary Sidebar */
  }
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-[#D4AF37]/30 shadow-xs space-y-4">
            <h3 className="font-serif font-semibold text-base text-[#241B1D] border-b border-stone-100 pb-3">
              Order Summary
            </h3>

            <div className="space-y-2.5 text-xs text-stone-600">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-mono tabular-nums text-[#241B1D] font-medium">
                  {formatINR(subtotal)}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Insured Express Shipping</span>
                <span className="font-mono tabular-nums">
                  {shippingFee === 0 ? <span className="text-emerald-700 font-semibold uppercase">Free</span> : formatINR(shippingFee)}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-200 flex justify-between items-baseline">
              <div>
                <span className="text-sm font-bold text-[#241B1D]">Total Payable</span>
                <span className="block text-[10px] text-stone-400">Direct weaver pricing</span>
              </div>
              <span className="font-serif text-2xl font-bold text-[#641C32] font-mono tabular-nums">
                {formatINR(totalAmount)}
              </span>
            </div>

            <Button
    onClick={() => navigate("/checkout")}
    variant="luxury"
    size="lg"
    className="w-full mt-4"
  >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4 ml-2 text-[#D4AF37]" />
            </Button>

            <div className="mt-3 p-2.5 rounded-xl bg-[#FFF8EE] border border-[#D4AF37]/40 flex items-center justify-center gap-2 text-xs text-[#641C32] font-medium text-center">
              <Smartphone className="w-4 h-4 shrink-0 text-[#641C32]" />
              <span>Fast 1-Click Checkout with UPI &amp; Cash on Delivery</span>
            </div>

            <div className="pt-3 flex items-center justify-center gap-2 text-[11px] text-stone-500 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-[#641C32]" />
              <span>Razorpay 256-bit Bank Grade Encryption</span>
            </div>
          </div>
        </div>
      </div>

      {
    /* Mobile Sticky Checkout Bar */
  }
      <div className="sm:hidden fixed bottom-14 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#D4AF37]/30 px-4 py-2.5 flex items-center justify-between shadow-lg">
        <div>
          <span className="text-[10px] text-stone-500 block uppercase font-semibold">Total Payable</span>
          <span className="font-bold text-base text-[#241B1D] font-mono tabular-nums">
            {formatINR(totalAmount)}
          </span>
        </div>
        <button
    type="button"
    onClick={() => navigate("/checkout")}
    className="min-h-[44px] px-5 bg-[#641C32] hover:bg-[#3B101F] active:scale-95 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer border border-[#D4AF37]/40"
  >
          <span>Proceed to Checkout</span>
          <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
        </button>
      </div>
    </div>;
};

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Package,
  Truck,
  Ban,
  Eye,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  RotateCcw,
  Star,
  MessageSquare
} from "lucide-react";
import { orderService } from "../../services/orderService";
import { reviewService } from "../../services/reviewService";
import { useAuth } from "../../context/AuthContext";
import { formatINR, formatDate } from "../../utils/currency";
import { resolveProductImage, handleImageError } from "../../utils/image";
import { Button } from "../../components/common/Button";
import { Loader } from "../../components/common/Loader";
import { EmptyState } from "../../components/common/EmptyState";
import { Modal } from "../../components/common/Modal";
import { OrderTracking } from "../../components/orders/OrderTracking";
import { OrderProgressBar } from "../../components/orders/OrderProgressBar";
import heroBridalImg from "../../assets/images/hero_banarasi_bridal_1791698980254.jpg";
import toast from "react-hot-toast";
export const MyOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [searchTrackingId, setSearchTrackingId] = useState("");
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [isCancelling, setIsCancelling] = useState(false);
  const [returnModalOrder, setReturnModalOrder] = useState(null);
  const [returnReason, setReturnReason] = useState("");
  const [customReturnReason, setCustomReturnReason] = useState("");
  const [isReturning, setIsReturning] = useState(false);
  const [reviewItem, setReviewItem] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHoverRating, setReviewHoverRating] = useState(0);
  const [reviewOccasion, setReviewOccasion] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const navigate = useNavigate();
  const loadOrders = () => {
    setLoading(true);
    orderService.getMyOrders(user?.id, user?.email).then(setOrders).finally(() => setLoading(false));
  };
  useEffect(() => {
    loadOrders();
  }, [user]);
  const handleOrderUpdated = (updatedOrder) => {
    setOrders(
      (prev) => prev.map(
        (o) => o.id === updatedOrder.id || o.orderNumber === updatedOrder.orderNumber ? updatedOrder : o
      )
    );
  };
  const handleConfirmCancel = async () => {
    if (!cancelModalOrder) return;
    if (!cancelReason) {
      toast.error("Please select a cancellation reason");
      return;
    }
    setIsCancelling(true);
    const finalReason = cancelReason === "Other" && customReason.trim() ? customReason.trim() : cancelReason;
    try {
      const orderIdentifier = cancelModalOrder.id || cancelModalOrder.orderNumber;
      const updated = await orderService.cancelOrder(orderIdentifier, finalReason);
      handleOrderUpdated(updated);
      toast.success("Order cancelled successfully. Saree stock has been replenished.");
      setCancelModalOrder(null);
      setCancelReason("");
      setCustomReason("");
    } catch (err) {
      toast.error(err.message || "Failed to cancel order");
    } finally {
      setIsCancelling(false);
    }
  };
  const handleConfirmReturn = async () => {
    if (!returnModalOrder) return;
    if (!returnReason) {
      toast.error("Please select a return reason");
      return;
    }
    const finalReason = returnReason === "Other" && customReturnReason.trim() ? customReturnReason.trim() : returnReason;
    setIsReturning(true);
    try {
      const orderIdentifier = returnModalOrder.id || returnModalOrder.orderNumber;
      const updated = await orderService.requestReturn(orderIdentifier, finalReason);
      handleOrderUpdated(updated);
      toast.success("Return request submitted! Pickup details will be shared shortly.");
      setReturnModalOrder(null);
      setReturnReason("");
      setCustomReturnReason("");
    } catch (err) {
      toast.error(err.message || "Failed to submit return request");
    } finally {
      setIsReturning(false);
    }
  };
  const handleSubmitOrderReview = async (e) => {
    e.preventDefault();
    if (!reviewItem) return;
    if (!user) {
      toast.error("Please sign in to submit your review.");
      setReviewItem(null);
      navigate("/login");
      return;
    }
    if (!reviewComment.trim()) {
      toast.error("Please write your experience with this saree.");
      return;
    }
    const defaultAddr = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
    const cityLabel = defaultAddr ? [defaultAddr.city, defaultAddr.state].filter(Boolean).join(", ") : "";
    setIsSubmittingReview(true);
    try {
      await reviewService.submitReview({
        sareeId: reviewItem.sareeId,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userCity: cityLabel || void 0,
        rating: reviewRating,
        comment: reviewComment.trim(),
        occasion: reviewOccasion.trim() || void 0
      });
      toast.success(`Thank you! Your review for ${reviewItem.sareeName} has been published.`);
      setReviewItem(null);
      setReviewRating(5);
      setReviewHoverRating(0);
      setReviewOccasion("");
      setReviewComment("");
    } catch (err) {
      toast.error(err.message || "Could not submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };
  const toggleExpand = (orderId) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };
  const handleQuickTrackSubmit = (e) => {
    e.preventDefault();
    if (searchTrackingId.trim()) {
      navigate(`/order-tracking/${searchTrackingId.trim()}`);
    }
  };
  const getStatusBadge = (status) => {
    switch (status) {
      case "DELIVERED":
        return "bg-emerald-100 text-emerald-800";
      case "SHIPPED":
      case "OUT_FOR_DELIVERY":
        return "bg-blue-100 text-blue-800";
      case "RETURN_REQUESTED":
        return "bg-orange-100 text-orange-800";
      case "RETURNED":
        return "bg-stone-200 text-stone-800";
      case "CANCELLED":
        return "bg-rose-100 text-rose-800";
      case "CONFIRMED":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-amber-100 text-amber-800";
    }
  };
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      {
    /* Page Header */
  }
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-stone-900">
            My Orders &amp; Shipment Tracking
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Click any ordered saree to view details, write reviews, track deliveries, or request returns
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {
    /* Quick Tracking Search Bar */
  }
          <form onSubmit={handleQuickTrackSubmit} className="flex gap-1.5 text-xs">
            <input
    type="text"
    placeholder="Enter Order # or AWB..."
    value={searchTrackingId}
    onChange={(e) => setSearchTrackingId(e.target.value)}
    className="px-3 py-2 border border-stone-300 rounded-lg bg-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-[#881930] w-48"
  />
            <Button type="submit" size="sm" variant="secondary">
              Track
            </Button>
          </form>

          <Button onClick={loadOrders} variant="outline" size="sm" title="Refresh Orders">
            <RefreshCw className="w-3.5 h-3.5 text-stone-500" />
          </Button>

          <Button onClick={() => navigate("/products")} variant="primary" size="sm">
            Explore Sarees
          </Button>
        </div>
      </div>

      {loading ? <Loader message="Loading your orders &amp; tracking history..." /> : orders.length === 0 ? <EmptyState
    icon={<Package className="w-8 h-8 text-stone-400" />}
    title="No Orders Found"
    description="You haven't placed any orders yet. Discover our pure Mulberry silk collections and experience heirloom craftsmanship."
    actionText="Explore Handloom Sarees"
    onAction={() => navigate("/products")}
  /> : <div className="space-y-6">
          {orders.map((order) => {
    const isExpanded = expandedOrderId === order.id || expandedOrderId === order.orderNumber;
    const canCancel = ![
      "CANCELLED",
      "SHIPPED",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "RETURN_REQUESTED",
      "RETURNED"
    ].includes(order.orderStatus);
    const canReturn = order.orderStatus === "DELIVERED";
    return <div
      key={order.id || order.orderNumber}
      className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-2xs transition-shadow hover:shadow-xs"
    >
                {
      /* Order Summary Header Strip */
    }
                <div className="p-4 sm:p-5 bg-stone-50/70 border-b border-stone-200 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div className="flex flex-wrap items-center gap-5 sm:gap-8">
                    <div>
                      <span className="text-stone-400 block text-[11px]">Order Date</span>
                      <span className="font-medium text-stone-900">{formatDate(order.createdAt)}</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[11px]">Order ID</span>
                      <span className="font-mono font-bold text-stone-900">{order.orderNumber}</span>
                    </div>
                    <div>
                      <span className="text-stone-400 block text-[11px]">Total Paid</span>
                      <span className="font-bold text-[#6b1426] font-mono text-sm">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
      className={`px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wider ${getStatusBadge(
        order.orderStatus
      )}`}
    >
                      {order.orderStatus.replace(/_/g, " ")}
                    </span>

                    <button
      type="button"
      onClick={() => toggleExpand(order.id || order.orderNumber)}
      className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-stone-200 text-stone-700 hover:bg-stone-50 rounded-lg text-xs font-semibold cursor-pointer shadow-2xs"
    >
                      <Truck className="w-3.5 h-3.5 text-[#881930]" />
                      <span>{isExpanded ? "Hide Details" : "Timeline Details"}</span>
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {
      /* Real-Time Order Status Progression Bar Component */
    }
                <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-stone-50/50 border-b border-stone-200/80">
                  <OrderProgressBar order={order} />
                </div>

                {
      /* Inline Detailed Order Tracking Accordion */
    }
                {isExpanded && <div className="p-4 sm:p-6 bg-stone-50/40 border-b border-stone-200 animate-fade-in">
                    <OrderTracking
      order={order}
      onOrderUpdated={handleOrderUpdated}
      showCancelButton={canCancel}
    />
                  </div>}

                {
      /* Order Saree Items Listing */
    }
                <div className="p-4 sm:p-6 divide-y divide-stone-100">
                  {order.items.map((item, idx) => {
      const product = item.product || {};
      const rawImg = product.images && product.images[0] || item.image || heroBridalImg;
      const img = resolveProductImage(rawImg);
      const title = product.name || product.title || item.sareeTitle || "Handloom Pure Silk Saree";
      const productSlugOrId = product.slug || item.productId || product.id || "";
      const productPath = productSlugOrId ? `/products/${productSlugOrId}` : "/products";
      return <div
        key={item.id || idx}
        className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row gap-4 justify-between sm:items-center"
      >
                        <Link
        to={productPath}
        className="flex gap-4 items-center group flex-1 min-w-0"
        title={`Open ${title}`}
      >
                          <img
        src={img}
        alt={title}
        className="w-16 h-20 object-cover rounded-lg bg-stone-100 border border-stone-200 shrink-0 group-hover:scale-105 transition-transform"
        referrerPolicy="no-referrer"
        onError={handleImageError}
      />
                          <div className="min-w-0">
                            <h4 className="font-serif font-bold text-stone-900 group-hover:text-[#881930] transition-colors text-sm truncate">
                              {title}
                            </h4>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {product.fabric || item.fabric || "Pure Silk"} · Qty:{" "}
                              <strong className="font-mono text-stone-800">{item.quantity}</strong>
                            </p>
                            <p className="text-xs font-mono font-bold text-stone-900 mt-1">
                              {formatINR((product.price || item.unitPrice || 0) * (item.quantity || 1))}
                            </p>
                          </div>
                        </Link>

                        {
        /* Action buttons per ordered saree */
      }
                        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-2 sm:pt-0 shrink-0">
                          {order.orderStatus !== "CANCELLED" && <button
        type="button"
        onClick={() => {
          if (!user) {
            toast.error("Please sign in first to write a review.");
            navigate("/login");
            return;
          }
          setReviewItem({
            sareeId: String(product.id || item.productId || product.slug || "default"),
            sareeName: title,
            sareeImage: img,
            sareeFabric: product.fabric || item.fabric || "Pure Handloom Silk"
          });
        }}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-[#881930] border border-amber-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
      >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Write Review</span>
                            </button>}

                          <Link
        to={`/order-tracking/${order.orderNumber || order.id}`}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f5eedf] hover:bg-[#ebd9c3] text-[#6b1426] rounded-lg text-xs font-semibold transition-colors"
      >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Track Order</span>
                          </Link>

                          {idx === 0 && canReturn && <button
        type="button"
        onClick={() => setReturnModalOrder(order)}
        className="inline-flex items-center gap-1 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
      >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Return Order</span>
                            </button>}

                          {idx === 0 && canCancel && <button
        type="button"
        onClick={() => setCancelModalOrder(order)}
        className="text-xs text-rose-600 hover:text-rose-800 hover:underline inline-flex items-center gap-1 cursor-pointer font-medium px-2"
      >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Cancel</span>
                            </button>}
                        </div>
                      </div>;
    })}
                </div>
              </div>;
  })}
        </div>}

      {
    /* In-App Cancellation Confirmation Modal */
  }
      {cancelModalOrder && <Modal
    isOpen={!!cancelModalOrder}
    onClose={() => !isCancelling && setCancelModalOrder(null)}
    title={`Cancel Order #${cancelModalOrder.orderNumber}`}
    maxWidth="md"
  >
          <div className="space-y-5 text-xs text-stone-700">
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
              <p className="font-semibold text-rose-900 text-sm">
                Are you sure you want to cancel this order?
              </p>
              <p className="text-rose-700 text-xs">
                Total Amount: <strong>{formatINR(cancelModalOrder.totalAmount)}</strong> ({cancelModalOrder.paymentMethod})
              </p>
              <p className="text-[11px] text-rose-600">
                The handloom saree inventory reserved for this order will be released back into the catalog immediately.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-2">
                Reason for Cancellation
              </label>
              <select
    value={cancelReason}
    onChange={(e) => setCancelReason(e.target.value)}
    required
    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs focus:ring-1 focus:ring-[#881930] focus:outline-none"
  >
                <option value="">-- Select Cancellation Reason --</option>
                <option value="Change of plan / Found another saree design">
                  Change of plan / Found another saree design
                </option>
                <option value="Ordered by mistake / Duplicate order">
                  Ordered by mistake / Duplicate order
                </option>
                <option value="Incorrect shipping address or pin code">
                  Incorrect shipping address or pin code
                </option>
                <option value="Need delivery earlier than estimated date">
                  Need delivery earlier than estimated date
                </option>
                <option value="Price or payment method preference change">
                  Price or payment method preference change
                </option>
                <option value="Other">Other / Custom feedback</option>
              </select>
            </div>

            {cancelReason === "Other" && <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Please specify reason
                </label>
                <textarea
    rows={2}
    value={customReason}
    onChange={(e) => setCustomReason(e.target.value)}
    placeholder="Tell us why you wish to cancel..."
    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs focus:ring-1 focus:ring-[#881930] focus:outline-none"
  />
              </div>}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-200">
              <Button
    type="button"
    variant="outline"
    size="sm"
    disabled={isCancelling}
    onClick={() => setCancelModalOrder(null)}
  >
                Keep Order
              </Button>
              <Button
    type="button"
    size="sm"
    disabled={isCancelling}
    onClick={handleConfirmCancel}
    className="bg-rose-700 hover:bg-rose-800 text-white font-medium"
  >
                {isCancelling ? "Cancelling..." : "Confirm Cancellation"}
              </Button>
            </div>
          </div>
        </Modal>}

      {
    /* Return Delivered Order Modal */
  }
      {returnModalOrder && <Modal
    isOpen={!!returnModalOrder}
    onClose={() => !isReturning && setReturnModalOrder(null)}
    title={`Return Order #${returnModalOrder.orderNumber}`}
    maxWidth="md"
  >
          <div className="space-y-5 text-xs text-stone-700">
            <div className="p-3.5 bg-orange-50 border border-orange-200 rounded-xl space-y-1">
              <p className="font-semibold text-orange-900 text-sm">
                7-Day Handloom Return Request
              </p>
              <p className="text-[11px] text-orange-700">
                Please keep the saree unworn with the Silk Mark tag and original gift box intact for courier pickup.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-2">
                Reason for Return
              </label>
              <select
    value={returnReason}
    onChange={(e) => setReturnReason(e.target.value)}
    required
    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-lg text-xs focus:ring-1 focus:ring-[#881930] focus:outline-none"
  >
                <option value="">-- Select Return Reason --</option>
                <option value="Color or shade looks different from expectation">
                  Color or shade looks different from expectation
                </option>
                <option value="Fabric feel / weave not as expected">
                  Fabric feel / weave not as expected
                </option>
                <option value="Received damaged or defective saree">
                  Received damaged or defective saree
                </option>
                <option value="Wrong saree design or blouse piece delivered">
                  Wrong saree design or blouse piece delivered
                </option>
                <option value="Other">Other / Custom feedback</option>
              </select>
            </div>

            {returnReason === "Other" && <div>
                <label className="block text-xs font-medium text-stone-700 mb-1">
                  Please specify return reason
                </label>
                <textarea
    rows={2}
    value={customReturnReason}
    onChange={(e) => setCustomReturnReason(e.target.value)}
    placeholder="Share details for our quality team..."
    className="w-full px-3 py-2 border border-stone-300 rounded-lg text-xs focus:ring-1 focus:ring-[#881930] focus:outline-none"
  />
              </div>}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-200">
              <Button
    type="button"
    variant="outline"
    size="sm"
    disabled={isReturning}
    onClick={() => setReturnModalOrder(null)}
  >
                Keep Order
              </Button>
              <Button
    type="button"
    size="sm"
    disabled={isReturning}
    onClick={handleConfirmReturn}
    className="bg-orange-700 hover:bg-orange-800 text-white font-medium"
  >
                {isReturning ? "Submitting..." : "Submit Return Request"}
              </Button>
            </div>
          </div>
        </Modal>}

      {
    /* Write Review Modal (Auto-uses account details, no Full Name or Headline fields) */
  }
      {reviewItem && <Modal
    isOpen={!!reviewItem}
    onClose={() => !isSubmittingReview && setReviewItem(null)}
    title="Rate & Review Purchased Saree"
    maxWidth="md"
  >
          <form onSubmit={handleSubmitOrderReview} className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-200">
              <img
    src={reviewItem.sareeImage}
    alt={reviewItem.sareeName}
    className="w-12 h-14 object-cover rounded-lg border border-stone-200 shrink-0"
  />
              <div className="min-w-0">
                <h4 className="font-serif font-bold text-sm text-stone-900 truncate">
                  {reviewItem.sareeName}
                </h4>
                <p className="text-[11px] text-stone-500">
                  {reviewItem.sareeFabric}
                  {user ? ` \xB7 Posting as ${user.name}` : ""}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Your Rating <span className="text-rose-600">*</span>
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => <button
    key={star}
    type="button"
    onClick={() => setReviewRating(star)}
    onMouseEnter={() => setReviewHoverRating(star)}
    onMouseLeave={() => setReviewHoverRating(0)}
    className="p-1 cursor-pointer hover:scale-110 transition-transform"
  >
                    <Star
    className={`w-6 h-6 ${star <= (reviewHoverRating || reviewRating) ? "fill-current text-amber-500" : "text-stone-300"}`}
  />
                  </button>)}
                <span className="text-xs font-bold text-stone-700 ml-2 font-mono">
                  {reviewHoverRating || reviewRating} / 5
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Occasion / Event (Optional)
              </label>
              <input
    type="text"
    value={reviewOccasion}
    onChange={(e) => setReviewOccasion(e.target.value)}
    placeholder="e.g. Bridal Trousseau, Puja, Reception"
    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#881930]"
  />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Your Review <span className="text-rose-600">*</span>
              </label>
              <textarea
    rows={3}
    required
    value={reviewComment}
    onChange={(e) => setReviewComment(e.target.value)}
    placeholder="Share your thoughts on silk texture, zari work, pallu, and packaging..."
    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#881930] resize-none"
  />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t">
              <Button
    type="button"
    variant="outline"
    size="sm"
    disabled={isSubmittingReview}
    onClick={() => setReviewItem(null)}
  >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isSubmittingReview}>
                {isSubmittingReview ? "Publishing..." : "Publish Review"}
              </Button>
            </div>
          </form>
        </Modal>}
    </div>;
};
export default MyOrders;

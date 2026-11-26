import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  User as UserIcon,
  MapPin,
  Package,
  Plus,
  Trash2,
  Check,
  Shield,
  Lock,
  Key,
  Smartphone,
  Laptop,
  LogOut,
  Edit3,
  AlertTriangle,
  CheckCircle2,
  Bell,
  Calendar,
  Mail,
  Phone,
  Home,
  Briefcase,
  Eye,
  EyeOff,
  QrCode,
  Sparkles,
  ShieldCheck,
  Copy,
  Truck,
  Search,
  RefreshCw,
  FileText,
  Ban,
  Images,
  RotateCcw,
  Star,
  MessageSquare
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/common/Button";
import { Input } from "../../components/common/Input";
import { Modal } from "../../components/common/Modal";
import { AddressModalWithOtp } from "../../components/common/AddressModalWithOtp";
import { OrderTracking } from "../../components/orders/OrderTracking";
import { OrderProgressBar } from "../../components/orders/OrderProgressBar";
import { orderService } from "../../services/orderService";
import { reviewService } from "../../services/reviewService";
import { formatINR, formatDate } from "../../utils/currency";
import { isValidIndianPhone } from "../../utils/validators";
import heroBridalImg from "../../assets/images/hero_banarasi_bridal_1791698980254.jpg";
import { resolveProductImage, handleImageError } from "../../utils/image";
import toast from "react-hot-toast";
const PINCODE_MAP = {
  "110001": { city: "New Delhi", state: "Delhi", locality: "Connaught Place" },
  "122002": { city: "Gurugram", state: "Haryana", locality: "Cyber City" },
  "400001": { city: "Mumbai", state: "Maharashtra", locality: "Fort / Colaba" },
  "560001": { city: "Bengaluru", state: "Karnataka", locality: "MG Road" },
  "600001": { city: "Chennai", state: "Tamil Nadu", locality: "George Town" },
  "700001": { city: "Kolkata", state: "West Bengal", locality: "BBD Bagh" },
  "221001": { city: "Varanasi", state: "Uttar Pradesh", locality: "Varanasi Cantt / Silk Chowk" },
  "631501": { city: "Kanchipuram", state: "Tamil Nadu", locality: "Temple Silk Enclave" },
  "473446": { city: "Chanderi", state: "Madhya Pradesh", locality: "Chanderi Handloom Nagar" },
  "495671": { city: "Champa", state: "Chhattisgarh", locality: "Gowshala Road / Handloom Nagar" },
  "500001": { city: "Hyderabad", state: "Telangana", locality: "Abids" },
  "380001": { city: "Ahmedabad", state: "Gujarat", locality: "Bhadra" },
  "302001": { city: "Jaipur", state: "Rajasthan", locality: "Johari Bazaar" }
};
const AVATAR_OPTIONS = [
  { id: "av-1", label: "Crimson Silk", bg: "bg-[#6b1426] text-amber-200" },
  { id: "av-2", label: "Royal Gold", bg: "bg-[#b8860b] text-[#2c0e16]" },
  { id: "av-3", label: "Peacock Indigo", bg: "bg-[#1b3b6f] text-cyan-200" },
  { id: "av-4", label: "Emerald Brocade", bg: "bg-[#1b4332] text-emerald-200" },
  { id: "av-5", label: "Plum Zari", bg: "bg-[#4a1236] text-rose-200" }
];
export const Profile = () => {
  const {
    user,
    updateProfile,
    deleteAddress,
    setDefaultAddress,
    changePassword,
    toggleTwoFactor,
    terminateOtherSessions,
    deleteAccount,
    logout,
    isAdmin
  } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get("tab");
  const initialTab = tabFromUrl && ["contact", "orders", "tracking", "addresses", "security", "preferences"].includes(tabFromUrl) ? tabFromUrl : "contact";
  const [activeTab, setActiveTabState] = useState(initialTab);
  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    setSearchParams({ tab }, { replace: true });
  };
  useEffect(() => {
    if (tabFromUrl && tabFromUrl !== activeTab) {
      if (["contact", "orders", "tracking", "addresses", "security", "preferences"].includes(tabFromUrl)) {
        setActiveTabState(tabFromUrl);
      }
    }
  }, [tabFromUrl]);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [selectedTrackingOrder, setSelectedTrackingOrder] = useState(null);
  const [viewingInvoiceOrder, setViewingInvoiceOrder] = useState(null);
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [customCancelReason, setCustomCancelReason] = useState("");
  const [isCancellingOrder, setIsCancellingOrder] = useState(false);
  const [returnModalOrder, setReturnModalOrder] = useState(null);
  const [returnReason, setReturnReason] = useState("");
  const [customReturnReason, setCustomReturnReason] = useState("");
  const [isReturningOrder, setIsReturningOrder] = useState(false);
  const [reviewModalItem, setReviewModalItem] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHoverRating, setReviewHoverRating] = useState(0);
  const [reviewOccasion, setReviewOccasion] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingOrderReview, setIsSubmittingOrderReview] = useState(false);
  const [manualTrackingQuery, setManualTrackingQuery] = useState("");
  const [searchedOrder, setSearchedOrder] = useState(null);
  const [searchNotFound, setSearchNotFound] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    alternatePhone: user?.alternatePhone || "",
    gender: user?.gender || "female",
    dateOfBirth: user?.dateOfBirth || "",
    anniversary: user?.anniversary || "",
    avatar: user?.avatar || "av-1",
    whatsappAlerts: user?.preferences?.whatsappAlerts ?? true,
    smsTracking: user?.preferences?.smsTracking ?? true,
    newsletter: user?.preferences?.newsletter ?? true
  });
  const [isSavingContact, setIsSavingContact] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [deleteConfirmAddressId, setDeleteConfirmAddressId] = useState(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [is2FAModalOpen, setIs2FAModalOpen] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [isVerifying2FA, setIsVerifying2FA] = useState(false);
  const [backupCodes] = useState([
    "SS-8921-XK82",
    "SS-4412-PQ90",
    "SS-7729-MN31",
    "SS-1294-ZK55",
    "SS-6034-BR78",
    "SS-9381-LT40"
  ]);
  const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
  const loadCustomerOrders = () => {
    setLoadingOrders(true);
    orderService.getMyOrders(user?.id, user?.email).then((data) => {
      setOrders(data);
      const inTransit = data.filter(
        (o) => ["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY"].includes(o.orderStatus)
      );
      if (inTransit.length > 0) {
        setSelectedTrackingOrder(inTransit[0]);
      } else if (data.length > 0) {
        setSelectedTrackingOrder(data[0]);
      }
    }).catch((err) => {
      console.error("Failed to load orders", err);
    }).finally(() => {
      setLoadingOrders(false);
    });
  };
  useEffect(() => {
    if (user) {
      loadCustomerOrders();
    }
  }, [user]);
  useEffect(() => {
    if (user) {
      setContactForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        alternatePhone: user.alternatePhone || "",
        gender: user.gender || "female",
        dateOfBirth: user.dateOfBirth || "",
        anniversary: user.anniversary || "",
        avatar: user.avatar || "av-1",
        whatsappAlerts: user.preferences?.whatsappAlerts ?? true,
        smsTracking: user.preferences?.smsTracking ?? true,
        newsletter: user.preferences?.newsletter ?? true
      });
    }
  }, [user]);
  if (!user) {
    return <div className="py-24 text-center max-w-md mx-auto px-4">
        <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4 text-[#881930] border border-amber-200">
          <UserIcon className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-2xl font-bold text-stone-900">Sign in to your Account</h2>
        <p className="text-sm text-stone-500 mt-2 mb-6">
          Access your royal silk profile, order history, live shipment tracking, and saved delivery addresses.
        </p>
        <Button onClick={() => navigate("/login")} className="w-full">
          Sign In / Register
        </Button>
      </div>;
  }
  const activeShipments = orders.filter(
    (o) => ["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY"].includes(o.orderStatus)
  );
  const deliveredOrders = orders.filter((o) => o.orderStatus === "DELIVERED");
  const returnOrders = orders.filter((o) => ["RETURN_REQUESTED", "RETURNED"].includes(o.orderStatus));
  const cancelledOrders = orders.filter((o) => o.orderStatus === "CANCELLED");
  const filteredOrders = orders.filter((order) => {
    if (orderStatusFilter === "ACTIVE") {
      if (!["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY"].includes(order.orderStatus)) return false;
    } else if (orderStatusFilter === "DELIVERED") {
      if (order.orderStatus !== "DELIVERED") return false;
    } else if (orderStatusFilter === "RETURN_REQUESTED") {
      if (!["RETURN_REQUESTED", "RETURNED"].includes(order.orderStatus)) return false;
    } else if (orderStatusFilter === "CANCELLED") {
      if (order.orderStatus !== "CANCELLED") return false;
    }
    if (orderSearchQuery.trim()) {
      const q = orderSearchQuery.toLowerCase().trim();
      const matchNumber = order.orderNumber.toLowerCase().includes(q);
      const matchTracking = order.trackingNumber?.toLowerCase().includes(q);
      const matchCourier = order.courierPartner?.toLowerCase().includes(q);
      const matchItems = order.items.some((it) => {
        const prod = it.product || {};
        const title = (prod.title || it.sareeTitle || "").toLowerCase();
        const fabric = (prod.fabric || it.fabric || "").toLowerCase();
        return title.includes(q) || fabric.includes(q);
      });
      if (!matchNumber && !matchTracking && !matchCourier && !matchItems) {
        return false;
      }
    }
    return true;
  });
  const handleSaveContactDetails = async (e) => {
    e.preventDefault();
    if (!contactForm.name.trim()) {
      toast.error("Full Name cannot be empty");
      return;
    }
    if (contactForm.phone && !isValidIndianPhone(contactForm.phone)) {
      toast.error("Please enter a valid 10-digit Indian phone number");
      return;
    }
    if (contactForm.alternatePhone && !isValidIndianPhone(contactForm.alternatePhone)) {
      toast.error("Please enter a valid 10-digit alternate phone number");
      return;
    }
    setIsSavingContact(true);
    try {
      await updateProfile({
        name: contactForm.name.trim(),
        phone: contactForm.phone.trim(),
        alternatePhone: contactForm.alternatePhone.trim(),
        gender: contactForm.gender,
        dateOfBirth: contactForm.dateOfBirth,
        anniversary: contactForm.anniversary,
        avatar: contactForm.avatar,
        preferences: {
          whatsappAlerts: contactForm.whatsappAlerts,
          smsTracking: contactForm.smsTracking,
          newsletter: contactForm.newsletter
        }
      });
      toast.success("Account and personal details saved successfully");
    } catch {
      toast.error("Failed to update details");
    } finally {
      setIsSavingContact(false);
    }
  };
  const handleOrderUpdated = (updatedOrder) => {
    setOrders(
      (prev) => prev.map((o) => o.id === updatedOrder.id || o.orderNumber === updatedOrder.orderNumber ? updatedOrder : o)
    );
    if (selectedTrackingOrder?.id === updatedOrder.id || selectedTrackingOrder?.orderNumber === updatedOrder.orderNumber) {
      setSelectedTrackingOrder(updatedOrder);
    }
  };
  const handleConfirmCancelOrder = async () => {
    if (!cancelModalOrder) return;
    if (!cancelReason) {
      toast.error("Please select a cancellation reason");
      return;
    }
    setIsCancellingOrder(true);
    const finalReason = cancelReason === "Other" && customCancelReason.trim() ? customCancelReason.trim() : cancelReason;
    try {
      const orderIdentifier = cancelModalOrder.id || cancelModalOrder.orderNumber;
      const updated = await orderService.cancelOrder(orderIdentifier, finalReason);
      handleOrderUpdated(updated);
      toast.success("Order cancelled successfully. Saree stock has been replenished.");
      setCancelModalOrder(null);
      setCancelReason("");
      setCustomCancelReason("");
    } catch (err) {
      toast.error(err.message || "Failed to cancel order");
    } finally {
      setIsCancellingOrder(false);
    }
  };
  const handleConfirmReturnOrder = async () => {
    if (!returnModalOrder) return;
    if (!returnReason) {
      toast.error("Please select a return reason");
      return;
    }
    const finalReason = returnReason === "Other" && customReturnReason.trim() ? customReturnReason.trim() : returnReason;
    setIsReturningOrder(true);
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
      setIsReturningOrder(false);
    }
  };
  const handleSubmitOrderReview = async (e) => {
    e.preventDefault();
    if (!reviewModalItem || !user) return;
    if (!reviewComment.trim()) {
      toast.error("Please write your experience with this saree");
      return;
    }
    const defaultAddr = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
    const cityLabel = defaultAddr ? [defaultAddr.city, defaultAddr.state].filter(Boolean).join(", ") : "";
    setIsSubmittingOrderReview(true);
    try {
      await reviewService.submitReview({
        sareeId: reviewModalItem.sareeId,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        userCity: cityLabel || void 0,
        rating: reviewRating,
        comment: reviewComment.trim(),
        occasion: reviewOccasion.trim() || void 0
      });
      toast.success(`Thank you! Your review for ${reviewModalItem.sareeName} has been published.`);
      setReviewModalItem(null);
      setReviewRating(5);
      setReviewHoverRating(0);
      setReviewOccasion("");
      setReviewComment("");
    } catch (err) {
      toast.error(err.message || "Could not submit review");
    } finally {
      setIsSubmittingOrderReview(false);
    }
  };
  const handleManualTrackLookup = (e) => {
    e.preventDefault();
    const query = manualTrackingQuery.trim().toLowerCase();
    if (!query) return;
    setSearchNotFound(false);
    const found = orders.find(
      (o) => o.orderNumber.toLowerCase() === query || o.id.toLowerCase() === query || o.trackingNumber?.toLowerCase() === query
    );
    if (found) {
      setSearchedOrder(found);
      setSelectedTrackingOrder(found);
      toast.success(`Found Order #${found.orderNumber}`);
    } else {
      setSearchedOrder(null);
      setSearchNotFound(true);
    }
  };
  const handleOpenEditAddress = (addr) => {
    setEditingAddressId(addr.id);
    setIsAddressModalOpen(true);
  };
  const handleOpenAddAddress = () => {
    setEditingAddressId(null);
    setIsAddressModalOpen(true);
  };
  const handleConfirmDeleteAddress = async () => {
    if (!deleteConfirmAddressId) return;
    try {
      await deleteAddress(deleteConfirmAddressId);
      toast.success("Delivery address removed");
    } catch {
      toast.error("Could not remove address");
    } finally {
      setDeleteConfirmAddressId(null);
    }
  };
  const passwordLengthOk = newPassword.length >= 8;
  const passwordHasNumber = /\d/.test(newPassword);
  const passwordHasUpper = /[A-Z]/.test(newPassword);
  const passwordHasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const getPasswordStrength = () => {
    if (!newPassword) return { score: 0, label: "", color: "bg-stone-200" };
    let score = 0;
    if (passwordLengthOk) score += 1;
    if (passwordHasNumber) score += 1;
    if (passwordHasUpper) score += 1;
    if (passwordHasSpecial) score += 1;
    if (score <= 1) return { score: 25, label: "Weak", color: "bg-rose-500 text-rose-700" };
    if (score === 2) return { score: 50, label: "Fair", color: "bg-amber-500 text-amber-700" };
    if (score === 3) return { score: 75, label: "Good", color: "bg-emerald-500 text-emerald-700" };
    return { score: 100, label: "Strong", color: "bg-emerald-600 text-emerald-800" };
  };
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error("Please enter your current password");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setIsUpdatingPassword(true);
    const success = await changePassword(currentPassword, newPassword);
    setIsUpdatingPassword(false);
    if (success) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };
  const handleVerifyAndActivate2FA = async (e) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      toast.error("Please enter the 6-digit verification code from your authenticator app");
      return;
    }
    setIsVerifying2FA(true);
    setTimeout(async () => {
      await toggleTwoFactor(true);
      setIsVerifying2FA(false);
      setIs2FAModalOpen(false);
      setOtpCode("");
      toast.success("Two-factor authentication has been enabled on your account");
    }, 700);
  };
  const handleDeleteAccountConfirm = async () => {
    if (deleteConfirmationText !== "DELETE") {
      toast.error('Please type "DELETE" exactly to confirm account closure');
      return;
    }
    await deleteAccount();
    setIsDeleteAccountModalOpen(false);
    navigate("/");
  };
  const currentAvatar = AVATAR_OPTIONS.find((a) => a.id === (user.avatar || "av-1")) || AVATAR_OPTIONS[0];
  const getOrderStatusBadgeClass = (status) => {
    switch (status) {
      case "DELIVERED":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "SHIPPED":
      case "OUT_FOR_DELIVERY":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "RETURN_REQUESTED":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "RETURNED":
        return "bg-stone-200 text-stone-800 border-stone-300";
      case "CANCELLED":
        return "bg-rose-100 text-rose-800 border-rose-200";
      case "CONFIRMED":
      case "PACKED":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-amber-100 text-amber-800 border-amber-200";
    }
  };
  return <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 lg:py-12 space-y-5 sm:space-y-8">
      {
    /* Royal Profile Header Banner */
  }
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#380913] via-[#540d1e] to-[#78142b] text-white p-4 sm:p-8 border border-[#881930] shadow-md">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-20 -mb-10 w-48 h-48 rounded-full bg-rose-500/10 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-5 min-w-0 w-full md:w-auto">
            {
    /* Avatar */
  }
            <div
    className={`w-14 h-14 sm:w-20 sm:h-20 rounded-full flex items-center justify-center font-serif text-xl sm:text-3xl font-bold shadow-lg border-2 border-amber-300/40 shrink-0 ${currentAvatar.bg}`}
  >
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h1 className="font-serif text-xl sm:text-3xl font-bold text-stone-100 tracking-wide break-words">
                  {user.name}
                </h1>
                {isAdmin ? <span className="text-[10px] sm:text-[11px] font-bold text-amber-900 bg-amber-300 px-2 sm:px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                    Store Manager (Admin)
                  </span> : <span className="text-[10px] sm:text-[11px] font-semibold text-amber-200 bg-black/30 border border-amber-300/30 px-2 sm:px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    Royal Silk Patron
                  </span>}
                {user.twoFactorEnabled && <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-200 bg-emerald-950/50 border border-emerald-400/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    2FA Secured
                  </span>}
                <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-300 bg-emerald-950/60 border border-emerald-400/40 px-2 sm:px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Check className="w-3 h-3 text-emerald-400" />
                  Verified Customer
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-y-1 gap-x-3 sm:gap-x-4 text-xs text-stone-300 mt-2">
                <span className="flex items-center gap-1.5 min-w-0 truncate max-w-full">
                  <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </span>
                {user.phone && <span className="flex items-center gap-1.5 font-mono shrink-0">
                    <Phone className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    +91 {user.phone}
                  </span>}
                <span className="flex items-center gap-1.5 text-amber-200/80 shrink-0">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  Member since {new Date(user.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full md:w-auto">
            {isAdmin && <>
                <Link
    to="/admin/dashboard"
    className="flex-1 md:flex-initial min-h-[44px] px-4 py-2 bg-amber-300 hover:bg-amber-200 text-amber-950 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
  >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </Link>
                <Link
    to="/admin/hero-slides"
    className="flex-1 md:flex-initial min-h-[44px] px-4 py-2 bg-white/15 hover:bg-white/25 text-amber-200 rounded-lg text-xs font-semibold border border-amber-300/40 transition-all flex items-center justify-center gap-1.5"
  >
                  <Images className="w-3.5 h-3.5" />
                  <span>Edit Hero Slides</span>
                </Link>
              </>}
            <button
    onClick={() => setActiveTab("orders")}
    className="flex-1 md:flex-initial min-h-[44px] px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-medium border border-white/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
  >
              <Package className="w-3.5 h-3.5 text-amber-300" />
              <span>Orders ({orders.length})</span>
            </button>
            <button
    onClick={logout}
    className="flex-1 md:flex-initial min-h-[44px] px-4 py-2 bg-rose-950/60 hover:bg-rose-900 text-rose-200 rounded-lg text-xs font-medium border border-rose-800/40 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
  >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {
    /* Quick Dashboard Stat Cards */
  }
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {
    /* Card 1: Account Details */
  }
        <button
    onClick={() => setActiveTab("contact")}
    className={`p-3 sm:p-4 rounded-xl border text-left transition-all flex items-center justify-between gap-2 group cursor-pointer min-h-[68px] ${activeTab === "contact" ? "bg-[#881930]/5 border-[#881930] shadow-xs" : "bg-white border-stone-200 hover:border-[#881930] hover:shadow-2xs"}`}
  >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-amber-50 text-[#881930] flex items-center justify-center border border-amber-100 group-hover:scale-105 transition-transform shrink-0">
              <UserIcon className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-stone-900 text-xs sm:text-sm truncate">Account Details</h3>
              <p className="text-[11px] sm:text-xs text-stone-500 truncate">Contact &amp; Profile</p>
            </div>
          </div>
          <span className="hidden sm:inline text-xs text-[#881930] font-semibold group-hover:translate-x-0.5 transition-transform shrink-0">
            Edit &rarr;
          </span>
        </button>

        {
    /* Card 2: Order History */
  }
        <button
    onClick={() => setActiveTab("orders")}
    className={`p-3 sm:p-4 rounded-xl border text-left transition-all flex items-center justify-between gap-2 group cursor-pointer min-h-[68px] ${activeTab === "orders" ? "bg-[#881930]/5 border-[#881930] shadow-xs" : "bg-white border-stone-200 hover:border-[#881930] hover:shadow-2xs"}`}
  >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-rose-50 text-[#881930] flex items-center justify-center border border-rose-100 group-hover:scale-105 transition-transform shrink-0">
              <Package className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-stone-900 text-xs sm:text-sm truncate">Orders</h3>
                <span className="text-[10px] sm:text-[11px] font-bold bg-stone-100 text-stone-700 px-1.5 py-0.2 rounded-full shrink-0">
                  {orders.length}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-stone-500 truncate">History &amp; receipts</p>
            </div>
          </div>
          <span className="hidden sm:inline text-xs text-[#881930] font-semibold group-hover:translate-x-0.5 transition-transform shrink-0">
            View &rarr;
          </span>
        </button>

        {
    /* Card 3: Track Current Shipments */
  }
        <button
    onClick={() => setActiveTab("tracking")}
    className={`p-3 sm:p-4 rounded-xl border text-left transition-all flex items-center justify-between gap-2 group cursor-pointer min-h-[68px] ${activeTab === "tracking" ? "bg-blue-50/60 border-blue-600 shadow-xs" : "bg-white border-stone-200 hover:border-blue-500 hover:shadow-2xs"}`}
  >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100 group-hover:scale-105 transition-transform relative shrink-0">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-stone-900 text-xs sm:text-sm truncate">Shipments</h3>
                {activeShipments.length > 0 ? <span className="text-[10px] font-bold bg-blue-600 text-white px-1.5 py-0.5 rounded-full shrink-0">
                    {activeShipments.length}
                  </span> : <span className="hidden sm:inline text-[10px] font-medium bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded">
                    0 Active
                  </span>}
              </div>
              <p className="text-[11px] sm:text-xs text-stone-500 truncate">Live courier journey</p>
            </div>
          </div>
          <span className="hidden sm:inline text-xs text-blue-700 font-semibold group-hover:translate-x-0.5 transition-transform shrink-0">
            Track &rarr;
          </span>
        </button>

        {
    /* Card 4: Saved Addresses */
  }
        <button
    onClick={() => setActiveTab("addresses")}
    className={`p-3 sm:p-4 rounded-xl border text-left transition-all flex items-center justify-between gap-2 group cursor-pointer min-h-[68px] ${activeTab === "addresses" ? "bg-[#881930]/5 border-[#881930] shadow-xs" : "bg-white border-stone-200 hover:border-[#881930] hover:shadow-2xs"}`}
  >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-amber-50 text-amber-800 flex items-center justify-center border border-amber-100 group-hover:scale-105 transition-transform shrink-0">
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-stone-900 text-xs sm:text-sm truncate">Addresses</h3>
                <span className="text-[10px] sm:text-[11px] font-bold bg-stone-100 text-stone-700 px-1.5 py-0.2 rounded-full shrink-0">
                  {user.addresses?.length || 0}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-stone-500 truncate">Home, work &amp; gifts</p>
            </div>
          </div>
          <span className="hidden sm:inline text-xs text-amber-800 font-semibold group-hover:translate-x-0.5 transition-transform shrink-0">
            Manage &rarr;
          </span>
        </button>
      </div>

      {
    /* Main Navigation Tabs (Scroll cleanly on mobile without overlapping text) */
  }
      <div className="border-b border-stone-200 -mx-3 px-3 sm:mx-0 sm:px-0">
        <nav
    className="flex items-center gap-1.5 sm:gap-6 overflow-x-auto no-scrollbar scroll-smooth"
    aria-label="Profile navigation tabs"
  >
          <button
    type="button"
    onClick={() => setActiveTab("contact")}
    className={`shrink-0 whitespace-nowrap min-h-[44px] py-2.5 sm:py-3 px-3 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 cursor-pointer transition-colors ${activeTab === "contact" ? "border-[#881930] text-[#881930] font-semibold" : "border-transparent text-stone-600 hover:text-stone-900 hover:border-stone-300"}`}
  >
            <UserIcon className="w-4 h-4 shrink-0" />
            <span>Contact &amp; Details</span>
          </button>

          <button
    type="button"
    onClick={() => setActiveTab("orders")}
    className={`shrink-0 whitespace-nowrap min-h-[44px] py-2.5 sm:py-3 px-3 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 cursor-pointer transition-colors ${activeTab === "orders" ? "border-[#881930] text-[#881930] font-semibold" : "border-transparent text-stone-600 hover:text-stone-900 hover:border-stone-300"}`}
  >
            <Package className="w-4 h-4 shrink-0" />
            <span>Order History</span>
            <span className="text-[10px] bg-stone-100 text-stone-700 font-bold px-2 py-0.5 rounded-full">
              {orders.length}
            </span>
          </button>

          <button
    type="button"
    onClick={() => setActiveTab("tracking")}
    className={`shrink-0 whitespace-nowrap min-h-[44px] py-2.5 sm:py-3 px-3 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 cursor-pointer transition-colors ${activeTab === "tracking" ? "border-[#881930] text-[#881930] font-semibold" : "border-transparent text-stone-600 hover:text-stone-900 hover:border-stone-300"}`}
  >
            <Truck className="w-4 h-4 shrink-0" />
            <span>Track Shipments</span>
            {activeShipments.length > 0 && <span className="text-[10px] bg-blue-600 text-white font-bold px-2 py-0.5 rounded-full">
                {activeShipments.length} Active
              </span>}
          </button>

          <button
    type="button"
    onClick={() => setActiveTab("addresses")}
    className={`shrink-0 whitespace-nowrap min-h-[44px] py-2.5 sm:py-3 px-3 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 cursor-pointer transition-colors ${activeTab === "addresses" ? "border-[#881930] text-[#881930] font-semibold" : "border-transparent text-stone-600 hover:text-stone-900 hover:border-stone-300"}`}
  >
            <MapPin className="w-4 h-4 shrink-0" />
            <span>Delivery Addresses</span>
            <span className="text-[10px] bg-stone-100 text-stone-700 font-bold px-2 py-0.5 rounded-full">
              {user.addresses?.length || 0}
            </span>
          </button>

          <button
    type="button"
    onClick={() => setActiveTab("security")}
    className={`shrink-0 whitespace-nowrap min-h-[44px] py-2.5 sm:py-3 px-3 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 cursor-pointer transition-colors ${activeTab === "security" ? "border-[#881930] text-[#881930] font-semibold" : "border-transparent text-stone-600 hover:text-stone-900 hover:border-stone-300"}`}
  >
            <Shield className="w-4 h-4 shrink-0" />
            <span>Security &amp; 2FA</span>
            {user.twoFactorEnabled && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
          </button>

          <button
    type="button"
    onClick={() => setActiveTab("preferences")}
    className={`shrink-0 whitespace-nowrap min-h-[44px] py-2.5 sm:py-3 px-3 text-xs sm:text-sm font-medium border-b-2 flex items-center gap-2 cursor-pointer transition-colors ${activeTab === "preferences" ? "border-[#881930] text-[#881930] font-semibold" : "border-transparent text-stone-600 hover:text-stone-900 hover:border-stone-300"}`}
  >
            <Bell className="w-4 h-4 shrink-0" />
            <span>Preferences &amp; Club</span>
          </button>
        </nav>
      </div>

      {
    /* ========================================================================= */
  }
      {
    /* TAB 1: CONTACT & ACCOUNT DETAILS                                          */
  }
      {
    /* ========================================================================= */
  }
      {activeTab === "contact" && <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          <div className="lg:col-span-2 space-y-6">
            <form
    onSubmit={handleSaveContactDetails}
    className="bg-white p-4 sm:p-8 rounded-xl border border-stone-200 shadow-xs space-y-5 sm:space-y-6"
  >
              <div className="border-b pb-4">
                <h2 className="font-serif font-bold text-lg sm:text-xl text-stone-900 flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-[#881930] shrink-0" />
                  Personal Information &amp; Contact
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Keep your phone and contact details up-to-date for delivery confirmations and courier tracking.
                </p>
              </div>

              {
    /* Avatar Selector */
  }
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
                  Choose Royal Avatar Style
                </label>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3">
                  {AVATAR_OPTIONS.map((av) => <button
    type="button"
    key={av.id}
    onClick={() => setContactForm({ ...contactForm, avatar: av.id })}
    className={`px-3 py-2.5 min-h-[44px] rounded-lg text-xs font-semibold flex items-center gap-2 border-2 transition-all cursor-pointer ${contactForm.avatar === av.id ? "border-[#881930] bg-rose-50/50 shadow-xs ring-1 ring-[#881930]" : "border-stone-200 bg-white hover:border-stone-300"}`}
  >
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${av.bg}`}>
                        {user.name.charAt(0)}
                      </span>
                      <span className="truncate">{av.label}</span>
                    </button>)}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Input
    label="Full Name"
    required
    value={contactForm.name}
    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
    placeholder="Enter full name"
  />

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
    type="email"
    disabled
    value={contactForm.email}
    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 bg-stone-50 text-stone-600 text-sm cursor-not-allowed pr-24"
  />
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-600" />
                      Verified
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Primary email used for order receipts and password resets.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5 text-[#881930]" />
                    <span>Primary Mobile (Indian 10-Digit) *</span>
                  </label>
                  <div className="relative flex">
                    <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-stone-200 bg-stone-50 text-stone-600 text-xs font-mono font-medium">
                      +91
                    </span>
                    <input
    type="tel"
    maxLength={10}
    required
    placeholder="9876543210"
    value={contactForm.phone}
    onChange={(e) => {
      setContactForm({ ...contactForm, phone: e.target.value.replace(/\D/g, "") });
    }}
    className="w-full px-3.5 py-2.5 rounded-r-lg border border-stone-200 bg-white text-stone-900 text-sm focus:border-[#881930] focus:ring-1 focus:ring-[#881930] outline-none font-mono font-semibold"
  />
                  </div>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Used for courier dispatch notifications and order delivery updates.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Alternate / Emergency Phone
                  </label>
                  <div className="relative flex">
                    <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-stone-200 bg-stone-50 text-stone-600 text-xs font-mono font-medium">
                      +91
                    </span>
                    <input
    type="tel"
    maxLength={10}
    placeholder="Optional 10-digit number"
    value={contactForm.alternatePhone}
    onChange={(e) => setContactForm({ ...contactForm, alternatePhone: e.target.value.replace(/\D/g, "") })}
    className="w-full px-3.5 py-2.5 rounded-r-lg border border-stone-200 bg-white text-stone-900 text-sm focus:border-[#881930] focus:ring-1 focus:ring-[#881930] outline-none font-mono"
  />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Gender
                  </label>
                  <select
    value={contactForm.gender}
    onChange={(e) => setContactForm({ ...contactForm, gender: e.target.value })}
    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 bg-white text-stone-900 text-sm focus:border-[#881930] focus:ring-1 focus:ring-[#881930] outline-none"
  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Non-binary / Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Date of Birth
                  </label>
                  <input
    type="date"
    value={contactForm.dateOfBirth}
    onChange={(e) => setContactForm({ ...contactForm, dateOfBirth: e.target.value })}
    className="w-full px-3.5 py-2 rounded-lg border border-stone-200 bg-white text-stone-900 text-sm focus:border-[#881930] focus:ring-1 focus:ring-[#881930] outline-none"
  />
                  <span className="text-[10px] text-amber-800 font-medium">Earn birthday silk gift voucher</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Wedding Anniversary
                  </label>
                  <input
    type="date"
    value={contactForm.anniversary}
    onChange={(e) => setContactForm({ ...contactForm, anniversary: e.target.value })}
    className="w-full px-3.5 py-2 rounded-lg border border-stone-200 bg-white text-stone-900 text-sm focus:border-[#881930] focus:ring-1 focus:ring-[#881930] outline-none"
  />
                  <span className="text-[10px] text-amber-800 font-medium">Bridal anniversary perks</span>
                </div>
              </div>

              {
    /* Communication Preferences */
  }
              <div className="pt-4 border-t space-y-3">
                <h3 className="text-xs font-semibold text-stone-800 uppercase tracking-wider">
                  Order Dispatch &amp; Tracking Alerts
                </h3>

                <label className="flex items-start gap-3 p-3 bg-stone-50 rounded-lg cursor-pointer hover:bg-stone-100/70 transition-colors">
                  <input
    type="checkbox"
    checked={contactForm.whatsappAlerts}
    onChange={(e) => setContactForm({ ...contactForm, whatsappAlerts: e.target.checked })}
    className="w-4 h-4 mt-0.5 rounded text-[#881930] accent-[#881930] cursor-pointer"
  />
                  <div>
                    <span className="text-xs font-semibold text-stone-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Receive Real-Time Tracking on WhatsApp
                    </span>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Get live delivery notifications, courier agent contact details, and OTP directly on your WhatsApp number.
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-3 bg-stone-50 rounded-lg cursor-pointer hover:bg-stone-100/70 transition-colors">
                  <input
    type="checkbox"
    checked={contactForm.smsTracking}
    onChange={(e) => setContactForm({ ...contactForm, smsTracking: e.target.checked })}
    className="w-4 h-4 mt-0.5 rounded text-[#881930] accent-[#881930] cursor-pointer"
  />
                  <div>
                    <span className="text-xs font-semibold text-stone-900">SMS Dispatch Notifications</span>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Receive tracking airway bill (AWB) links via SMS when packages leave Champa, Varanasi or Kanchipuram loom hubs.
                    </p>
                  </div>
                </label>
              </div>

              <div className="pt-4 border-t flex justify-end">
                <Button type="submit" disabled={isSavingContact} className="w-full sm:w-auto min-h-[44px]">
                  {isSavingContact ? "Saving Changes..." : "Save Account Details"}
                </Button>
              </div>
            </form>
          </div>

          {
    /* Side Info Cards */
  }
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-[#fcf9f2] to-[#f7eedc] p-6 rounded-xl border border-amber-200/80 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-[#7a520e]">
                <Sparkles className="w-5 h-5 text-[#b8860b]" />
                <h3 className="font-serif font-bold text-base text-stone-900">Silk Mark Patron Guarantee</h3>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                As a registered patron of Maheshram Dewangan &amp; Bros., all orders placed under your account include authenticated Silk Mark India QR certifications and verified artisan lineage certificates.
              </p>
              <div className="pt-3 border-t border-amber-200/60 text-xs text-stone-700 space-y-1.5 font-medium">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Complimentary Handloom Gift Box</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Personal Draping &amp; Styling Support</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Free insured express shipping across India</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs space-y-3">
              <h4 className="font-semibold text-xs text-stone-800 uppercase tracking-wider">
                Direct Handloom Weaver Contact
              </h4>
              <p className="text-xs text-stone-500">
                Opp. Post Office, Gowshala Road, Champa - 495 671 (C.G.). Ph: 07819-245152 / 244075.
              </p>
              <p className="text-xs font-mono text-[#881930] font-semibold">
                maheshramdewangan1@gmail.com
              </p>
            </div>
          </div>
        </div>}

      {
    /* ========================================================================= */
  }
      {
    /* TAB 2: ORDER HISTORY VIEW                                                 */
  }
      {
    /* ========================================================================= */
  }
      {activeTab === "orders" && <div className="space-y-6">
          {
    /* Orders Header & Search Bar */
  }
          <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-stone-900 flex items-center gap-2">
                  <Package className="w-5 h-5 text-[#881930]" />
                  Your Order History
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  View past handloom purchases, item receipts, payment methods, and live shipment stages.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button onClick={loadCustomerOrders} variant="outline" size="sm" title="Refresh Orders">
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? "animate-spin" : ""}`} />
                  <span className="hidden sm:inline ml-1">Refresh</span>
                </Button>
                <Button onClick={() => navigate("/products")} size="sm">
                  Explore New Sarees
                </Button>
              </div>
            </div>

            {
    /* Search and Filters */
  }
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
    type="text"
    placeholder="Search by Order #, Saree name, or AWB..."
    value={orderSearchQuery}
    onChange={(e) => setOrderSearchQuery(e.target.value)}
    className="w-full pl-9 pr-3 py-2 text-xs border border-stone-200 rounded-lg bg-stone-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#881930] focus:border-[#881930]"
  />
              </div>

              {
    /* Status Filter Chips */
  }
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
                <button
    type="button"
    onClick={() => setOrderStatusFilter("ALL")}
    className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 ${orderStatusFilter === "ALL" ? "bg-[#881930] text-white shadow-xs" : "bg-stone-100 text-stone-600 hover:bg-stone-200"}`}
  >
                  All ({orders.length})
                </button>
                <button
    type="button"
    onClick={() => setOrderStatusFilter("ACTIVE")}
    className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 ${orderStatusFilter === "ACTIVE" ? "bg-blue-600 text-white shadow-xs" : "bg-blue-50 text-blue-700 hover:bg-blue-100"}`}
  >
                  In Transit ({activeShipments.length})
                </button>
                <button
    type="button"
    onClick={() => setOrderStatusFilter("DELIVERED")}
    className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 ${orderStatusFilter === "DELIVERED" ? "bg-emerald-700 text-white shadow-xs" : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"}`}
  >
                  Delivered ({deliveredOrders.length})
                </button>
                <button
    type="button"
    onClick={() => setOrderStatusFilter("RETURN_REQUESTED")}
    className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 ${orderStatusFilter === "RETURN_REQUESTED" ? "bg-orange-700 text-white shadow-xs" : "bg-orange-50 text-orange-800 hover:bg-orange-100"}`}
  >
                  Returns ({returnOrders.length})
                </button>
                <button
    type="button"
    onClick={() => setOrderStatusFilter("CANCELLED")}
    className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 ${orderStatusFilter === "CANCELLED" ? "bg-rose-700 text-white shadow-xs" : "bg-rose-50 text-rose-800 hover:bg-rose-100"}`}
  >
                  Cancelled ({cancelledOrders.length})
                </button>
              </div>
            </div>
          </div>

          {
    /* Orders Listing */
  }
          {loadingOrders ? <div className="py-16 text-center bg-white rounded-xl border border-stone-200">
              <RefreshCw className="w-8 h-8 text-[#881930] animate-spin mx-auto mb-3" />
              <p className="text-sm font-semibold text-stone-800">Loading your saree orders...</p>
              <p className="text-xs text-stone-400 mt-1">Retrieving fulfillment records and tracking status</p>
            </div> : filteredOrders.length === 0 ? <div className="py-16 text-center bg-white rounded-xl border border-dashed border-stone-300 p-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-50 text-[#881930] flex items-center justify-center mx-auto border border-amber-200">
                <Package className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  {orderSearchQuery ? "No matching orders found" : "No orders in your history yet"}
                </h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
                  {orderSearchQuery ? "Try refining your search keyword or clearing the status filter." : "Explore our master-weaver collections of Kosa Tussar, Banarasi, and Kanchipuram sarees with Silk Mark certification."}
                </p>
              </div>
              <Button onClick={() => navigate("/products")} size="sm">
                Explore Saree Collection
              </Button>
            </div> : <div className="space-y-4">
              {filteredOrders.map((order) => {
    const canCancel = !["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "RETURN_REQUESTED", "RETURNED", "CANCELLED"].includes(
      order.orderStatus
    );
    const canReturn = order.orderStatus === "DELIVERED";
    return <div
      key={order.id || order.orderNumber}
      className="bg-white rounded-xl border border-stone-200 shadow-xs overflow-hidden hover:border-stone-300 transition-all"
    >
                    {
      /* Order Top Bar */
    }
                    <div className="bg-stone-50/70 p-4 sm:px-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <div>
                          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">
                            Order ID
                          </span>
                          <span className="font-mono font-bold text-stone-900 text-sm">
                            #{order.orderNumber}
                          </span>
                        </div>
                        <div className="h-6 w-px bg-stone-200 hidden sm:block" />
                        <div>
                          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">
                            Date Placed
                          </span>
                          <span className="text-xs text-stone-700 font-medium">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                        <div className="h-6 w-px bg-stone-200 hidden sm:block" />
                        <div>
                          <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider block">
                            Total Amount
                          </span>
                          <span className="font-bold text-[#881930] text-sm">
                            {formatINR(order.totalAmount)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {
      /* Status Badge */
    }
                        <span
      className={`text-xs font-bold px-3 py-1 rounded-full border ${getOrderStatusBadgeClass(
        order.orderStatus
      )}`}
    >
                          {order.orderStatus.replace(/_/g, " ")}
                        </span>
                        {
      /* Payment method badge */
    }
                        <span className="text-[11px] font-mono text-stone-600 bg-white border border-stone-200 px-2 py-1 rounded">
                          {order.paymentMethod === "COD" ? "Cash on Delivery" : "Razorpay Paid"}
                        </span>
                      </div>
                    </div>

                    {
      /* Order Body with Items & Progress */
    }
                    <div className="p-4 sm:p-6 space-y-5">
                      {
      /* Items Row — clicking saree opens product detail page + Review button */
    }
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {order.items.map((item, idx) => {
      const product = item.product || {};
      const rawImg = product.images && product.images[0] || item.image || heroBridalImg;
      const img = resolveProductImage(rawImg);
      const title = product.name || product.title || item.sareeTitle || "Handloom Silk Saree";
      const fabric = product.fabric || item.fabric || "Pure Handloom Silk";
      const price = product.price || item.unitPrice || 0;
      const productSlugOrId = product.slug || item.productId || product.id || "";
      const productPath = productSlugOrId ? `/products/${productSlugOrId}` : "/products";
      return <div
        key={idx}
        className="flex items-center justify-between gap-3 p-3 rounded-lg border border-stone-100 bg-stone-50/40 hover:border-[#881930]/35 transition-colors"
      >
                              <Link
        to={productPath}
        className="flex items-center gap-3.5 min-w-0 flex-1 group"
        title={`View ${title}`}
      >
                                <img
        src={img}
        alt={title}
        className="w-16 h-16 rounded-md object-cover border border-stone-200 shrink-0 group-hover:scale-105 transition-transform"
        referrerPolicy="no-referrer"
        onError={handleImageError}
      />
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-serif font-bold text-sm text-stone-900 group-hover:text-[#881930] transition-colors truncate">
                                    {title}
                                  </h4>
                                  <p className="text-[11px] text-stone-500 mt-0.5">
                                    {fabric} · Qty: {item.quantity}
                                  </p>
                                  <p className="text-xs font-semibold text-[#881930] mt-1">
                                    {formatINR(price * item.quantity)}
                                  </p>
                                </div>
                              </Link>

                              {order.orderStatus !== "CANCELLED" && <button
        type="button"
        onClick={() => setReviewModalItem({
          sareeId: String(product.id || item.productId || product.slug || "default"),
          sareeName: title,
          sareeImage: img,
          sareeFabric: fabric
        })}
        className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#881930] border border-amber-200 text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
      >
                                  <MessageSquare className="w-3 h-3" />
                                  <span>Write Review</span>
                                </button>}
                            </div>;
    })}
                      </div>

                      {order.orderStatus === "RETURN_REQUESTED" && <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg text-xs text-orange-900 flex items-start gap-2">
                          <RotateCcw className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="font-semibold">Return Requested:</strong>{" "}
                            <span>{order.returnReason || "Return pickup scheduled with courier partner."}</span>
                          </div>
                        </div>}

                      {
      /* Visual Progress Bar preview */
    }
                      <div className="pt-2 border-t border-stone-100">
                        <OrderProgressBar order={order} compact />
                      </div>

                      {
      /* Shipping & Courier Info */
    }
                      <div className="bg-stone-50/80 rounded-lg p-3 text-xs text-stone-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-stone-400 shrink-0" />
                          <span className="truncate">
                            Delivering to: <strong className="text-stone-800">{order.shippingAddress?.fullName}</strong>,{" "}
                            {order.shippingAddress?.city}, {order.shippingAddress?.state} ({order.shippingAddress?.pincode})
                          </span>
                        </div>

                        {order.trackingNumber && <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-stone-400 font-medium">AWB:</span>
                            <span className="font-mono font-bold text-stone-800 bg-white px-2 py-0.5 rounded border border-stone-200">
                              {order.trackingNumber}
                            </span>
                            <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(order.trackingNumber).catch(() => {
        });
        toast.success("AWB copied to clipboard");
      }}
      className="text-stone-400 hover:text-[#881930] p-1 cursor-pointer"
      title="Copy AWB"
    >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>}
                      </div>

                      {
      /* Action Buttons */
    }
                      <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                          {
      /* Track Button -> Switches to tracking tab with this order */
    }
                          <button
      type="button"
      onClick={() => {
        setSelectedTrackingOrder(order);
        setActiveTab("tracking");
      }}
      className="flex-1 sm:flex-initial min-h-[40px] px-3.5 py-2 bg-[#881930] hover:bg-[#6b1426] text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
    >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Track Shipment</span>
                          </button>

                          {
      /* View Order Summary Modal Button */
    }
                          <button
      type="button"
      onClick={() => setViewingInvoiceOrder(order)}
      className="flex-1 sm:flex-initial min-h-[40px] px-3.5 py-2 bg-white hover:bg-stone-50 text-stone-700 rounded-lg text-xs font-semibold border border-stone-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
    >
                            <FileText className="w-3.5 h-3.5 text-stone-500" />
                            <span>Receipt</span>
                          </button>

                          {
      /* Return Order Button (when Delivered) */
    }
                          {canReturn && <button
      type="button"
      onClick={() => setReturnModalOrder(order)}
      className="flex-1 sm:flex-initial min-h-[40px] px-3.5 py-2 bg-orange-50 hover:bg-orange-100 text-orange-800 rounded-lg text-xs font-semibold border border-orange-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
    >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Return Order</span>
                            </button>}
                        </div>

                        {
      /* Cancel Button if order is still at loom / warehouse */
    }
                        {canCancel && <button
      type="button"
      onClick={() => setCancelModalOrder(order)}
      className="text-xs font-semibold text-rose-600 hover:text-rose-800 hover:underline flex items-center gap-1 cursor-pointer"
    >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Cancel Order</span>
                          </button>}
                      </div>
                    </div>
                  </div>;
  })}
            </div>}
        </div>}

      {
    /* ========================================================================= */
  }
      {
    /* TAB 3: TRACK CURRENT SHIPMENTS                                            */
  }
      {
    /* ========================================================================= */
  }
      {activeTab === "tracking" && <div className="space-y-6">
          {
    /* Quick Tracking Search Bar */
  }
          <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-stone-900 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-blue-600" />
                  Live Saree Shipment Tracking
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Track express BlueDart &amp; Delhivery dispatches directly from our Champa handloom looms to your doorstep.
                </p>
              </div>

              {
    /* In transit active count badge */
  }
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-blue-800 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                  {activeShipments.length} Active Shipment{activeShipments.length === 1 ? "" : "s"}
                </span>
              </div>
            </div>

            {
    /* Quick Waybill / Order # Search */
  }
            <form onSubmit={handleManualTrackLookup} className="pt-4 flex flex-col sm:flex-row gap-2 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
    type="text"
    placeholder="Enter Order # (e.g. SS-ORD-9281) or Courier AWB..."
    value={manualTrackingQuery}
    onChange={(e) => {
      setManualTrackingQuery(e.target.value);
      if (searchNotFound) setSearchNotFound(false);
    }}
    className="w-full pl-9 pr-3 py-2 text-xs font-mono border border-stone-200 rounded-lg bg-stone-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#881930] focus:border-[#881930]"
  />
              </div>
              <Button type="submit" size="sm" variant="secondary">
                Track AWB
              </Button>
            </form>

            {searchNotFound && <p className="text-xs text-rose-600 mt-2 font-medium">
                No matching order or tracking number found in your account. Please verify the ID.
              </p>}
          </div>

          {
    /* Active Shipments Selector Tabs (if multiple exist) */
  }
          {activeShipments.length > 1 && <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs">
              <span className="text-xs font-bold text-stone-600 uppercase tracking-wider block mb-2">
                Active Shipments in Transit:
              </span>
              <div className="flex flex-wrap gap-2">
                {activeShipments.map((shipment) => {
    const isSelected = selectedTrackingOrder?.id === shipment.id;
    return <button
      key={shipment.id}
      type="button"
      onClick={() => setSelectedTrackingOrder(shipment)}
      className={`px-3.5 py-2 rounded-lg text-xs font-medium border flex items-center gap-2 transition-all cursor-pointer ${isSelected ? "border-blue-600 bg-blue-50 text-blue-900 font-bold ring-1 ring-blue-600" : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"}`}
    >
                      <Truck className="w-3.5 h-3.5 text-blue-600" />
                      <span>Order #{shipment.orderNumber}</span>
                      <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded uppercase font-bold">
                        {shipment.orderStatus.replace(/_/g, " ")}
                      </span>
                    </button>;
  })}
              </div>
            </div>}

          {
    /* Dedicated Order Tracking Render */
  }
          {selectedTrackingOrder ? <div className="space-y-6">
              {
    /* Using the full OrderTracking component */
  }
              <OrderTracking
    order={selectedTrackingOrder}
    onOrderUpdated={handleOrderUpdated}
    showCancelButton
  />
            </div> : activeShipments.length === 0 && orders.length > 0 ? <div className="bg-white p-8 sm:p-12 rounded-xl border border-stone-200 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="font-serif font-bold text-xl text-stone-900">
                  All Your Orders Have Been Delivered!
                </h3>
                <p className="text-xs text-stone-500 leading-relaxed">
                  You currently have no active parcels in transit. You can review your past handloom deliveries or place a new order.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Button onClick={() => setActiveTab("orders")} variant="outline" size="sm">
                  View Past Orders ({orders.length})
                </Button>
                <Button onClick={() => navigate("/products")} size="sm">
                  Explore Saree Catalog
                </Button>
              </div>
            </div> : <div className="bg-white p-8 sm:p-12 rounded-xl border border-stone-200 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-stone-100 text-stone-500 flex items-center justify-center mx-auto">
                <Truck className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  No Shipments Found
                </h3>
                <p className="text-xs text-stone-500 leading-relaxed">
                  When you place an order, live courier tracking and AWB waybill checkpoints will appear right here.
                </p>
              </div>
              <Button onClick={() => navigate("/products")} size="sm">
                Discover Handloom Sarees
              </Button>
            </div>}
        </div>}

      {
    /* ========================================================================= */
  }
      {
    /* TAB 4: SAVED DELIVERY ADDRESSES                                           */
  }
      {
    /* ========================================================================= */
  }
      {activeTab === "addresses" && <div className="space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-xl border border-stone-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-stone-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#881930]" />
                  Saved Delivery Addresses
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Save multiple addresses for your home, office, and family gifts. Your default address is automatically chosen at checkout.
                </p>
              </div>
              <Button onClick={handleOpenAddAddress} size="sm">
                <Plus className="w-4 h-4 mr-1.5" />
                Add New Address
              </Button>
            </div>

            {!user.addresses || user.addresses.length === 0 ? <div className="py-12 text-center bg-stone-50 rounded-xl border border-dashed border-stone-300">
                <MapPin className="w-10 h-10 text-stone-400 mx-auto mb-2" />
                <h3 className="font-serif font-semibold text-stone-800">No delivery addresses saved yet</h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-4">
                  Add your primary residential or work address for seamless, 1-click checkout and doorstep deliveries.
                </p>
                <Button onClick={handleOpenAddAddress} size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  Add First Address
                </Button>
              </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {user.addresses.map((addr) => <div
    key={addr.id}
    className={`p-5 rounded-xl border-2 flex flex-col justify-between transition-all relative ${addr.isDefault ? "border-[#881930] bg-[#881930]/[0.03] shadow-xs" : "border-stone-200 hover:border-stone-300 bg-white"}`}
  >
                    <div>
                      {
    /* Address Header Tag */
  }
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider bg-stone-100 px-2 py-0.5 rounded flex items-center gap-1.5">
                          {addr.type === "HOME" && <Home className="w-3 h-3 text-stone-600" />}
                          {addr.type === "WORK" && <Briefcase className="w-3 h-3 text-stone-600" />}
                          {addr.type === "OTHER" && <MapPin className="w-3 h-3 text-stone-600" />}
                          {addr.type}
                        </span>

                        {addr.isDefault ? <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <Check className="w-3 h-3 text-emerald-600" />
                            Default Shipping
                          </span> : <button
    onClick={() => setDefaultAddress(addr.id)}
    className="text-[11px] text-[#881930] hover:text-[#520d1c] font-semibold hover:underline cursor-pointer"
  >
                            Set as Default
                          </button>}
                      </div>

                      {
    /* Recipient and details */
  }
                      <p className="font-semibold text-stone-900 text-sm">{addr.fullName}</p>
                      <p className="text-xs text-stone-600 mt-1 leading-relaxed">{addr.addressLine}</p>
                      {addr.locality && <p className="text-xs text-stone-600">{addr.locality}</p>}
                      {addr.landmark && <p className="text-xs text-stone-500 italic mt-0.5">Landmark: {addr.landmark}</p>}
                      <p className="text-xs text-stone-800 font-medium mt-1">
                        {addr.city}, {addr.state} — <span className="font-mono font-semibold">{addr.pincode}</span>
                      </p>
                      <div className="mt-3 pt-2 border-t border-stone-100 space-y-0.5 text-xs text-stone-500 font-mono">
                        <p>Contact: +91 {addr.phone}</p>
                        {addr.alternatePhone && <p>Alt: +91 {addr.alternatePhone}</p>}
                      </div>
                    </div>

                    {
    /* Action buttons */
  }
                    <div className="pt-4 mt-4 border-t border-stone-100 flex items-center justify-between">
                      <button
    onClick={() => handleOpenEditAddress(addr)}
    className="text-xs font-semibold text-stone-700 hover:text-[#881930] flex items-center gap-1 cursor-pointer transition-colors"
  >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit Address</span>
                      </button>

                      <button
    onClick={() => setDeleteConfirmAddressId(addr.id)}
    className="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 cursor-pointer transition-colors"
  >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>)}
              </div>}
          </div>
        </div>}

      {
    /* ========================================================================= */
  }
      {
    /* TAB 5: ACCOUNT SECURITY & AUTHENTICATION                                  */
  }
      {
    /* ========================================================================= */
  }
      {activeTab === "security" && <div className="space-y-8">
          {
    /* Change Password Card */
  }
          <div className="bg-white p-6 sm:p-8 rounded-xl border border-stone-200 shadow-xs space-y-6">
            <div className="border-b pb-4 flex items-center justify-between">
              <div>
                <h2 className="font-serif font-bold text-xl text-stone-900 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-[#881930]" />
                  Password Management
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Ensure your account is protected with a strong, distinct password.
                </p>
              </div>
              <span className="text-xs bg-stone-100 text-stone-700 px-2.5 py-1 rounded font-mono">
                SHA-256 Encrypted
              </span>
            </div>

            <form onSubmit={handleUpdatePassword} className="space-y-5 max-w-xl">
              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Current Password *
                </label>
                <div className="relative">
                  <input
    type={showCurrentPass ? "text" : "password"}
    required
    value={currentPassword}
    onChange={(e) => setCurrentPassword(e.target.value)}
    placeholder="Enter existing password"
    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 bg-white text-stone-900 text-sm focus:border-[#881930] focus:ring-1 focus:ring-[#881930] outline-none pr-10"
  />
                  <button
    type="button"
    onClick={() => setShowCurrentPass(!showCurrentPass)}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
  >
                    {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  New Password *
                </label>
                <div className="relative">
                  <input
    type={showNewPass ? "text" : "password"}
    required
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
    placeholder="Minimum 8 characters"
    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 bg-white text-stone-900 text-sm focus:border-[#881930] focus:ring-1 focus:ring-[#881930] outline-none pr-10"
  />
                  <button
    type="button"
    onClick={() => setShowNewPass(!showNewPass)}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 cursor-pointer"
  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {
    /* Password Strength Indicator */
  }
                {newPassword && <div className="mt-2.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-stone-500 font-medium">Strength:</span>
                      <span className={`font-semibold ${getPasswordStrength().color.split(" ")[1]}`}>
                        {getPasswordStrength().label}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                      <div
    className={`h-full transition-all duration-300 ${getPasswordStrength().color.split(" ")[0]}`}
    style={{ width: `${getPasswordStrength().score}%` }}
  />
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-stone-600">
                      <span className={`flex items-center gap-1 ${passwordLengthOk ? "text-emerald-700 font-semibold" : ""}`}>
                        <Check className={`w-3 h-3 ${passwordLengthOk ? "text-emerald-600" : "text-stone-300"}`} />
                        8+ characters
                      </span>
                      <span className={`flex items-center gap-1 ${passwordHasUpper ? "text-emerald-700 font-semibold" : ""}`}>
                        <Check className={`w-3 h-3 ${passwordHasUpper ? "text-emerald-600" : "text-stone-300"}`} />
                        Uppercase letter
                      </span>
                      <span className={`flex items-center gap-1 ${passwordHasNumber ? "text-emerald-700 font-semibold" : ""}`}>
                        <Check className={`w-3 h-3 ${passwordHasNumber ? "text-emerald-600" : "text-stone-300"}`} />
                        Number (0-9)
                      </span>
                      <span className={`flex items-center gap-1 ${passwordHasSpecial ? "text-emerald-700 font-semibold" : ""}`}>
                        <Check className={`w-3 h-3 ${passwordHasSpecial ? "text-emerald-600" : "text-stone-300"}`} />
                        Special symbol (!@#)
                      </span>
                    </div>
                  </div>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Confirm New Password *
                </label>
                <input
    type="password"
    required
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
    placeholder="Re-enter new password"
    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 bg-white text-stone-900 text-sm focus:border-[#881930] focus:ring-1 focus:ring-[#881930] outline-none"
  />
              </div>

              <Button type="submit" disabled={isUpdatingPassword} size="sm">
                {isUpdatingPassword ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </div>

          {
    /* Two-Factor Authentication Card */
  }
          <div className="bg-white p-6 sm:p-8 rounded-xl border border-stone-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#881930]" />
                  <h2 className="font-serif font-bold text-xl text-stone-900">
                    Two-Factor Authentication (2FA)
                  </h2>
                  {user.twoFactorEnabled ? <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Enabled
                    </span> : <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      Recommended
                    </span>}
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  Add an extra layer of protection when logging into your account.
                </p>
              </div>

              {user.twoFactorEnabled ? <Button
    onClick={() => toggleTwoFactor(false)}
    variant="outline"
    size="sm"
    className="text-rose-600 border-rose-200 hover:bg-rose-50"
  >
                  Disable 2FA
                </Button> : <Button
    onClick={() => setIs2FAModalOpen(true)}
    size="sm"
    className="bg-emerald-700 hover:bg-emerald-800 text-white"
  >
                  <ShieldCheck className="w-4 h-4 mr-1.5" />
                  Enable Two-Factor Auth
                </Button>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-stone-50 rounded-lg border border-stone-200 space-y-1">
                <span className="font-semibold text-stone-800 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#881930]" />
                  Authenticator Apps Supported
                </span>
                <p className="text-stone-500 text-[11px] leading-relaxed">
                  Google Authenticator, Microsoft Authenticator, Authy, or Apple Keychain TOTP.
                </p>
              </div>
              <div className="p-4 bg-stone-50 rounded-lg border border-stone-200 space-y-1">
                <span className="font-semibold text-stone-800 flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-[#881930]" />
                  Emergency Backup Codes
                </span>
                <p className="text-stone-500 text-[11px] leading-relaxed">
                  Single-use recovery codes to regain access in case you lose your phone.
                </p>
              </div>
            </div>
          </div>

          {
    /* Active Devices & Sessions */
  }
          <div className="bg-white p-6 sm:p-8 rounded-xl border border-stone-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-stone-900 flex items-center gap-2">
                  <Laptop className="w-5 h-5 text-[#881930]" />
                  Active Login Sessions
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  Devices that are currently signed into your account.
                </p>
              </div>
              <Button
    onClick={terminateOtherSessions}
    variant="outline"
    size="sm"
    className="text-stone-700"
  >
                Log Out All Other Devices
              </Button>
            </div>

            <div className="space-y-3">
              {(user.activeSessions && user.activeSessions.length > 0 ? user.activeSessions : [
    {
      id: "sess-curr",
      device: "Current Browser / Web Device",
      browser: "Chrome 131",
      location: "Raipur / Champa, India",
      ip: "103.21.244.18",
      lastActive: "Active Now",
      isCurrent: true
    }
  ]).map((sess) => <div
    key={sess.id}
    className="p-4 rounded-lg border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-50/50"
  >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-stone-600">
                      {sess.device.includes("iPhone") || sess.device.includes("Android") ? <Smartphone className="w-5 h-5" /> : <Laptop className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-stone-900 text-xs sm:text-sm">
                          {sess.device}
                        </p>
                        {sess.isCurrent && <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                            This Device
                          </span>}
                      </div>
                      <p className="text-xs text-stone-500 font-mono mt-0.5">
                        {sess.browser} &bull; {sess.location} &bull; IP: {sess.ip}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs text-stone-500 font-mono">
                    {sess.lastActive}
                  </span>
                </div>)}
            </div>
          </div>

          {
    /* Danger Zone: Account Closure */
  }
          <div className="bg-rose-50/50 p-6 sm:p-8 rounded-xl border border-rose-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-rose-800">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <h2 className="font-serif font-bold text-lg">Danger Zone</h2>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed max-w-2xl">
              Permanently delete your account, saved addresses, wishlist items, and past order history. This action cannot be undone.
            </p>
            <div>
              <Button
    onClick={() => setIsDeleteAccountModalOpen(true)}
    variant="outline"
    size="sm"
    className="text-rose-700 border-rose-300 hover:bg-rose-100"
  >
                Delete Account
              </Button>
            </div>
          </div>
        </div>}

      {
    /* ========================================================================= */
  }
      {
    /* TAB 6: PREFERENCES & SILK CLUB                                            */
  }
      {
    /* ========================================================================= */
  }
      {activeTab === "preferences" && <div className="bg-white p-6 sm:p-8 rounded-xl border border-stone-200 shadow-xs space-y-6">
          <div className="border-b pb-4">
            <h2 className="font-serif font-bold text-xl text-stone-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#881930]" />
              Patron Preferences &amp; Silk Club
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Customize your heirloom saree recommendations and artisan alerts.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
                Preferred Handloom Fabrics
              </label>
              <div className="flex flex-wrap gap-2">
                {[
    "Handloom Tussar Silk (Kosa)",
    "Banarasi Katan Silk",
    "Kanchipuram Silk",
    "Chanderi & Organza",
    "Jamdani Cotton",
    "Georgette Brocade"
  ].map((fab) => <span
    key={fab}
    className="px-3 py-1.5 rounded-full text-xs font-medium bg-[#f5eedf] text-[#6b1426] border border-[#e2d5bc]"
  >
                    {fab}
                  </span>)}
              </div>
            </div>

            <div className="pt-4 border-t space-y-3">
              <h3 className="text-xs font-semibold text-stone-800 uppercase tracking-wider">
                Exclusive Silk Drop Notifications
              </h3>
              <p className="text-xs text-stone-600">
                Receive first-look alerts 12 hours before new Champa, Varanasi, and Kanchipuram master-weaver collections are released publicly.
              </p>
              <Button onClick={() => toast.success("Preferences saved successfully")} size="sm">
                Save Preferences
              </Button>
            </div>
          </div>
        </div>}

      {
    /* ========================================================================= */
  }
      {
    /* MODAL: VIEW ORDER INVOICE / SUMMARY                                      */
  }
      {
    /* ========================================================================= */
  }
      {viewingInvoiceOrder && <Modal
    isOpen={!!viewingInvoiceOrder}
    onClose={() => setViewingInvoiceOrder(null)}
    title={`Order Summary #${viewingInvoiceOrder.orderNumber}`}
    maxWidth="lg"
  >
          <div className="space-y-6">
            {
    /* Top Info Bar */
  }
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-semibold">Booking Date</span>
                <span className="font-semibold text-stone-800">{formatDate(viewingInvoiceOrder.createdAt)}</span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-semibold">Payment</span>
                <span className="font-semibold text-stone-800">
                  {viewingInvoiceOrder.paymentMethod === "COD" ? "Cash on Delivery" : "Razorpay (Paid Online)"}
                </span>
              </div>
              <div>
                <span className="text-stone-400 block text-[10px] uppercase font-semibold">Status</span>
                <span className={`font-bold px-2.5 py-0.5 rounded-full text-[11px] ${getOrderStatusBadgeClass(viewingInvoiceOrder.orderStatus)}`}>
                  {viewingInvoiceOrder.orderStatus.replace(/_/g, " ")}
                </span>
              </div>
              {viewingInvoiceOrder.trackingNumber && <div>
                  <span className="text-stone-400 block text-[10px] uppercase font-semibold">Courier AWB</span>
                  <span className="font-mono font-bold text-stone-900">{viewingInvoiceOrder.trackingNumber}</span>
                </div>}
            </div>

            {
    /* Saree Items List */
  }
            <div>
              <h4 className="text-xs font-bold text-stone-800 uppercase tracking-wider mb-3">
                Items in This Order
              </h4>
              <div className="space-y-3">
                {viewingInvoiceOrder.items.map((it, idx) => {
    const product = it.product || {};
    const rawImg = product.images && product.images[0] || it.image || heroBridalImg;
    const img = resolveProductImage(rawImg);
    const title = product.title || it.sareeTitle || "Handloom Silk Saree";
    const fabric = product.fabric || it.fabric || "Pure Handloom Silk";
    const price = product.price || it.unitPrice || 0;
    return <div
      key={idx}
      className="p-3 rounded-lg border border-stone-200 flex items-center justify-between gap-3"
    >
                      <div className="flex items-center gap-3">
                        <img
      src={img}
      alt={title}
      className="w-14 h-14 rounded object-cover border border-stone-200 shrink-0"
      referrerPolicy="no-referrer"
      onError={handleImageError}
    />
                        <div>
                          <p className="font-serif font-bold text-sm text-stone-900">{title}</p>
                          <p className="text-xs text-stone-500">
                            {fabric} &bull; Qty: {it.quantity} &times; {formatINR(price)}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-sm text-[#881930]">
                        {formatINR(price * it.quantity)}
                      </span>
                    </div>;
  })}
              </div>
            </div>

            {
    /* Price Breakdown */
  }
            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal:</span>
                <span>{formatINR(viewingInvoiceOrder.subtotal || viewingInvoiceOrder.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Silk Mark Box Packaging &amp; Insurance:</span>
                <span className="text-emerald-700 font-semibold">FREE</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Express Doorstep Delivery:</span>
                <span className="text-emerald-700 font-semibold">
                  {viewingInvoiceOrder.shippingFee > 0 ? formatINR(viewingInvoiceOrder.shippingFee) : "FREE"}
                </span>
              </div>
              <div className="flex justify-between font-bold text-stone-900 text-sm pt-2 border-t border-stone-200">
                <span>Total Amount:</span>
                <span className="text-[#881930]">{formatINR(viewingInvoiceOrder.totalAmount)}</span>
              </div>
            </div>

            {
    /* Delivery Address */
  }
            <div className="p-4 rounded-xl border border-stone-200 text-xs space-y-1">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                Destination Delivery Address
              </span>
              <p className="font-bold text-stone-900">{viewingInvoiceOrder.shippingAddress?.fullName}</p>
              <p className="text-stone-600">{viewingInvoiceOrder.shippingAddress?.addressLine}</p>
              <p className="text-stone-600">
                {viewingInvoiceOrder.shippingAddress?.city}, {viewingInvoiceOrder.shippingAddress?.state} —{" "}
                <span className="font-mono font-semibold">{viewingInvoiceOrder.shippingAddress?.pincode}</span>
              </p>
              <p className="text-stone-500 font-mono mt-1">
                Phone: +91 {viewingInvoiceOrder.shippingAddress?.phone}
              </p>
            </div>

            {
    /* Modal Actions */
  }
            <div className="flex items-center justify-between pt-3 border-t">
              <Button
    type="button"
    variant="outline"
    size="sm"
    onClick={() => setViewingInvoiceOrder(null)}
  >
                Close Summary
              </Button>

              <button
    type="button"
    onClick={() => {
      setSelectedTrackingOrder(viewingInvoiceOrder);
      setViewingInvoiceOrder(null);
      setActiveTab("tracking");
    }}
    className="px-4 py-2 bg-[#881930] hover:bg-[#6b1426] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
  >
                <Truck className="w-3.5 h-3.5" />
                <span>Track Current Shipment</span>
              </button>
            </div>
          </div>
        </Modal>}

      {
    /* ========================================================================= */
  }
      {
    /* MODAL: ORDER CANCELLATION                                                 */
  }
      {
    /* ========================================================================= */
  }
      {cancelModalOrder && <Modal
    isOpen={!!cancelModalOrder}
    onClose={() => setCancelModalOrder(null)}
    title={`Cancel Order #${cancelModalOrder.orderNumber}`}
    maxWidth="md"
  >
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs">
              <strong>Order Cancellation Note:</strong> Cancelling this order will release the reserved handloom saree
              stock back to our loom master inventory. If payment was made online, a full refund will be processed to
              your original payment method within 3-5 business days.
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Please select a cancellation reason:
              </label>
              <select
    value={cancelReason}
    onChange={(e) => setCancelReason(e.target.value)}
    required
    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-[#881930]"
  >
                <option value="">-- Select Cancellation Reason --</option>
                <option value="Change of plan / Found another saree design">Change of plan / Found another saree design</option>
                <option value="Ordered by mistake / Duplicate order">Ordered by mistake / Duplicate order</option>
                <option value="Expected delivery date is too late">Expected delivery date is too late</option>
                <option value="Need to change shipping address or payment method">Need to change shipping address or payment method</option>
                <option value="Other">Other reason (specify below)</option>
              </select>
            </div>

            {cancelReason === "Other" && <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Describe reason:
                </label>
                <textarea
    rows={3}
    value={customCancelReason}
    onChange={(e) => setCustomCancelReason(e.target.value)}
    placeholder="Tell us why you wish to cancel this saree order..."
    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-[#881930]"
  />
              </div>}

            <div className="flex justify-end gap-3 pt-3 border-t">
              <Button
    type="button"
    variant="outline"
    size="sm"
    onClick={() => setCancelModalOrder(null)}
  >
                Keep Order
              </Button>
              <Button
    type="button"
    onClick={handleConfirmCancelOrder}
    disabled={isCancellingOrder}
    className="bg-rose-700 hover:bg-rose-800 text-white"
    size="sm"
  >
                {isCancellingOrder ? "Cancelling..." : "Confirm Order Cancellation"}
              </Button>
            </div>
          </div>
        </Modal>}

      {
    /* ========================================================================= */
  }
      {
    /* MODAL: RETURN DELIVERED ORDER                                             */
  }
      {
    /* ========================================================================= */
  }
      {returnModalOrder && <Modal
    isOpen={!!returnModalOrder}
    onClose={() => !isReturningOrder && setReturnModalOrder(null)}
    title={`Return Order #${returnModalOrder.orderNumber}`}
    maxWidth="md"
  >
          <div className="space-y-4">
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg text-orange-900 text-xs">
              <strong>7-Day Handloom Return Assurance:</strong> Ensure the saree is unworn with original Silk Mark tag and blouse piece intact. Courier pickup will be arranged at your delivery address.
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Reason for Return:
              </label>
              <select
    value={returnReason}
    onChange={(e) => setReturnReason(e.target.value)}
    required
    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-[#881930]"
  >
                <option value="">-- Select Return Reason --</option>
                <option value="Color or shade looks different from expectation">Color or shade looks different from expectation</option>
                <option value="Fabric feel / weave not as expected">Fabric feel / weave not as expected</option>
                <option value="Received damaged or defective saree">Received damaged or defective saree</option>
                <option value="Wrong saree design or blouse piece delivered">Wrong saree design or blouse piece delivered</option>
                <option value="Other">Other reason (specify below)</option>
              </select>
            </div>

            {returnReason === "Other" && <div>
                <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                  Describe return reason:
                </label>
                <textarea
    rows={3}
    value={customReturnReason}
    onChange={(e) => setCustomReturnReason(e.target.value)}
    placeholder="Share details for our quality team..."
    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg bg-white text-stone-800 focus:outline-none focus:ring-1 focus:ring-[#881930]"
  />
              </div>}

            <div className="flex justify-end gap-3 pt-3 border-t">
              <Button
    type="button"
    variant="outline"
    size="sm"
    disabled={isReturningOrder}
    onClick={() => setReturnModalOrder(null)}
  >
                Cancel
              </Button>
              <Button
    type="button"
    onClick={handleConfirmReturnOrder}
    disabled={isReturningOrder}
    className="bg-orange-700 hover:bg-orange-800 text-white"
    size="sm"
  >
                {isReturningOrder ? "Submitting Return..." : "Submit Return Request"}
              </Button>
            </div>
          </div>
        </Modal>}

      {
    /* ========================================================================= */
  }
      {
    /* MODAL: WRITE REVIEW FROM ORDER HISTORY (AUTO ACCOUNT IDENTITY)            */
  }
      {
    /* ========================================================================= */
  }
      {reviewModalItem && <Modal
    isOpen={!!reviewModalItem}
    onClose={() => !isSubmittingOrderReview && setReviewModalItem(null)}
    title="Rate & Review Saree"
    maxWidth="md"
  >
          <form onSubmit={handleSubmitOrderReview} className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-200">
              <img
    src={reviewModalItem.sareeImage}
    alt={reviewModalItem.sareeName}
    className="w-12 h-14 object-cover rounded-lg border border-stone-200 shrink-0"
  />
              <div className="min-w-0">
                <h4 className="font-serif font-bold text-sm text-stone-900 truncate">
                  {reviewModalItem.sareeName}
                </h4>
                <p className="text-[11px] text-stone-500">
                  {reviewModalItem.sareeFabric} · Reviewing as <strong className="text-stone-800">{user.name}</strong>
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
    placeholder="e.g. Wedding Reception, Puja, Gifting"
    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#881930]"
  />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Your Experience <span className="text-rose-600">*</span>
              </label>
              <textarea
    rows={3}
    required
    value={reviewComment}
    onChange={(e) => setReviewComment(e.target.value)}
    placeholder="Share your experience with the silk drape, zari work, pallu, and packaging..."
    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#881930] resize-none"
  />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t">
              <Button
    type="button"
    variant="outline"
    size="sm"
    disabled={isSubmittingOrderReview}
    onClick={() => setReviewModalItem(null)}
  >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isSubmittingOrderReview}>
                {isSubmittingOrderReview ? "Publishing..." : "Publish Review"}
              </Button>
            </div>
          </form>
        </Modal>}

      {
    /* ========================================================================= */
  }
      {
    /* MODAL: ADD / EDIT DELIVERY ADDRESS WITH OTP & PINCODE LOOKUP              */
  }
      {
    /* ========================================================================= */
  }
      <AddressModalWithOtp
    isOpen={isAddressModalOpen}
    onClose={() => {
      setIsAddressModalOpen(false);
      setEditingAddressId(null);
    }}
    onSuccess={() => {
      setIsAddressModalOpen(false);
      setEditingAddressId(null);
    }}
    initialAddress={editingAddressId ? user?.addresses?.find((a) => a.id === editingAddressId) : null}
    title={editingAddressId ? "Edit Delivery Address" : "Add New Delivery Address"}
  />

      {
    /* ========================================================================= */
  }
      {
    /* MODAL: DELETE ADDRESS CONFIRMATION                                        */
  }
      {
    /* ========================================================================= */
  }
      <Modal
    isOpen={!!deleteConfirmAddressId}
    onClose={() => setDeleteConfirmAddressId(null)}
    title="Remove Delivery Address"
    maxWidth="sm"
  >
        <div className="space-y-4">
          <p className="text-xs text-stone-600 leading-relaxed">
            Are you sure you want to remove this delivery address from your profile? This cannot be undone.
          </p>
          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button
    type="button"
    variant="outline"
    onClick={() => setDeleteConfirmAddressId(null)}
  >
              Cancel
            </Button>
            <Button
    type="button"
    onClick={handleConfirmDeleteAddress}
    className="bg-rose-700 hover:bg-rose-800 text-white"
  >
              Delete Address
            </Button>
          </div>
        </div>
      </Modal>

      {
    /* ========================================================================= */
  }
      {
    /* MODAL: 2FA SETUP WIZARD                                                   */
  }
      {
    /* ========================================================================= */
  }
      <Modal
    isOpen={is2FAModalOpen}
    onClose={() => setIs2FAModalOpen(false)}
    title="Set Up Two-Factor Authentication (2FA)"
    maxWidth="md"
  >
        <div className="space-y-5">
          <p className="text-xs text-stone-600 leading-relaxed">
            Scan this QR code using Google Authenticator, Microsoft Authenticator, or 1Password on your mobile device.
          </p>

          <div className="p-4 bg-stone-50 rounded-xl border border-stone-200 flex flex-col items-center justify-center space-y-3">
            <div className="w-44 h-44 bg-white p-3 rounded-lg border border-stone-300 shadow-xs flex flex-col items-center justify-center">
              <QrCode className="w-36 h-36 text-stone-800" />
            </div>
            <div className="text-center">
              <span className="text-[11px] text-stone-500 uppercase tracking-wider font-semibold">
                Secret Setup Key:
              </span>
              <p className="font-mono text-xs font-bold text-stone-800 select-all mt-0.5">
                MD-CHAMPA-7789-QZ24
              </p>
            </div>
          </div>

          {
    /* Backup recovery codes */
  }
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-700">Backup Emergency Codes:</span>
              <button
    type="button"
    onClick={() => {
      navigator.clipboard?.writeText(backupCodes.join(", ")).catch(() => {
      });
      toast.success("Backup codes copied to clipboard");
    }}
    className="text-[11px] text-[#881930] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
  >
                <Copy className="w-3 h-3" />
                Copy Codes
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5 p-2.5 bg-stone-100 rounded-lg font-mono text-[11px] text-stone-700">
              {backupCodes.map((c, i) => <span key={i}>{c}</span>)}
            </div>
          </div>

          <form onSubmit={handleVerifyAndActivate2FA} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Enter 6-Digit App Code to Confirm:
              </label>
              <input
    type="text"
    maxLength={6}
    required
    placeholder="e.g. 123456"
    value={otpCode}
    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-200 bg-white text-stone-900 text-center tracking-widest text-lg font-mono font-bold focus:border-[#881930] outline-none"
  />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t">
              <Button
    type="button"
    variant="outline"
    onClick={() => setIs2FAModalOpen(false)}
  >
                Cancel
              </Button>
              <Button type="submit" disabled={isVerifying2FA}>
                {isVerifying2FA ? "Verifying..." : "Activate 2FA"}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      {
    /* ========================================================================= */
  }
      {
    /* MODAL: DELETE ACCOUNT CONFIRMATION                                        */
  }
      {
    /* ========================================================================= */
  }
      <Modal
    isOpen={isDeleteAccountModalOpen}
    onClose={() => setIsDeleteAccountModalOpen(false)}
    title="Permanently Delete Account"
    maxWidth="sm"
  >
        <div className="space-y-4">
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs">
            <strong className="block mb-1">Warning: Irreversible Action</strong>
            All your saved addresses, past orders, and royal member points will be wiped out immediately.
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
              Type <span className="font-mono text-rose-700 font-bold">DELETE</span> to confirm:
            </label>
            <input
    type="text"
    value={deleteConfirmationText}
    onChange={(e) => setDeleteConfirmationText(e.target.value)}
    placeholder="DELETE"
    className="w-full px-3 py-2 rounded-lg border border-stone-300 font-mono text-sm focus:border-rose-600 outline-none"
  />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t">
            <Button
    type="button"
    variant="outline"
    onClick={() => setIsDeleteAccountModalOpen(false)}
  >
              Cancel
            </Button>
            <Button
    type="button"
    onClick={handleDeleteAccountConfirm}
    disabled={deleteConfirmationText !== "DELETE"}
    className="bg-rose-700 hover:bg-rose-800 text-white disabled:opacity-50"
  >
              Confirm Account Deletion
            </Button>
          </div>
        </div>
      </Modal>
    </div>;
};

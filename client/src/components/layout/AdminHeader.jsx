import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Shield,
  Bell,
  BellRing,
  ShoppingBag,
  AlertTriangle,
  UserPlus,
  Mail,
  Info,
  CheckCheck,
  Send,
  Image as ImageIcon
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { adminService } from "../../services/adminService";
import toast from "react-hot-toast";
const DEFAULT_NOTICE_IMAGE = "/images/hero_saree_royal_palace_1792385155671.jpg";
const STUDIO_NOTICE_THUMBNAILS = [
  {
    label: "Royal Banarasi",
    url: "/images/hero_saree_royal_palace_1792385155671.jpg"
  },
  {
    label: "Bridal Crimson",
    url: "/images/hero_banarasi_bridal_1791698980254.jpg"
  },
  {
    label: "Emerald Kanjivaram",
    url: "/images/saree_kanjivaram_gold_1791698990300.jpg"
  },
  {
    label: "Chanderi Pastel",
    url: "/images/saree_chanderi_pastel_1791699001746.jpg"
  }
];
function formatRelativeTime(isoDate) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1e3));
  if (diffSec < 60) return "Abhi (Just now)";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
export const AdminHeader = ({ onToggleMobile, onTestAlarm }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notices, setNotices] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showAddNoticeForm, setShowAddNoticeForm] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeMessage, setNoticeMessage] = useState("");
  const [noticeImage, setNoticeImage] = useState("");
  const [savingNotice, setSavingNotice] = useState(false);
  const dropdownRef = useRef(null);
  const lastUnreadRef = useRef(0);
  const isFetchingNoticesRef = useRef(false);
  const loadNotices = useCallback(async (notifyOnIncrease = false) => {
    if (isFetchingNoticesRef.current) return;
    isFetchingNoticesRef.current = true;
    try {
      const data = await adminService.getNotifications();
      setNotices(data.notices);
      setUnreadCount(data.unreadCount);
      if (notifyOnIncrease && data.unreadCount > lastUnreadRef.current && data.notices[0]) {
        const latest = data.notices[0];
        toast(`Notice: ${latest.title}`, {
          icon: "\u{1F514}",
          duration: 4500
        });
      }
      lastUnreadRef.current = data.unreadCount;
    } finally {
      isFetchingNoticesRef.current = false;
    }
  }, []);
  useEffect(() => {
    const initialTimer = setTimeout(() => {
      loadNotices(false);
    }, 350);
    const interval = setInterval(() => {
      if (!document.hidden) {
        loadNotices(true);
      }
    }, 15e3);
    const handleNoticeRefresh = () => loadNotices(false);
    window.addEventListener("admin-notice-updated", handleNoticeRefresh);
    window.addEventListener("new-order-placed", handleNoticeRefresh);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener("admin-notice-updated", handleNoticeRefresh);
      window.removeEventListener("new-order-placed", handleNoticeRefresh);
    };
  }, [loadNotices]);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setNotificationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const handleOpenNotice = async (notice) => {
    if (!notice.isRead) {
      setNotices((prev) => prev.map((n) => n.id === notice.id ? { ...n, isRead: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
      await adminService.markNotificationRead(notice.id);
    }
    setNotificationOpen(false);
    if (notice.link) {
      navigate(notice.link);
    }
  };
  const handleMarkAllRead = async () => {
    setNotices((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    lastUnreadRef.current = 0;
    await adminService.markAllNotificationsRead();
    toast.success("All notices marked as read");
  };
  const handleDismissNotice = async (e, id) => {
    e.stopPropagation();
    const target = notices.find((n) => n.id === id);
    setNotices((prev) => prev.filter((n) => n.id !== id));
    if (target && !target.isRead) {
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    await adminService.deleteNotification(id);
  };
  const handleCreateCustomNotice = async (e) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeMessage.trim()) return;
    setSavingNotice(true);
    try {
      const created = await adminService.createNotification({
        type: "SYSTEM_NOTICE",
        title: noticeTitle.trim(),
        message: noticeMessage.trim(),
        severity: "info",
        link: "/admin/dashboard",
        image: noticeImage.trim() || DEFAULT_NOTICE_IMAGE
      });
      if (created) {
        setNotices((prev) => [created, ...prev]);
        setUnreadCount((c) => c + 1);
      } else {
        await loadNotices(false);
      }
      setNoticeTitle("");
      setNoticeMessage("");
      setNoticeImage("");
      setShowAddNoticeForm(false);
      toast.success("New admin notice with image added!");
    } finally {
      setSavingNotice(false);
    }
  };
  const getNoticeMeta = (notice) => {
    switch (notice.type) {
      case "NEW_ORDER":
        return {
          icon: <ShoppingBag className="w-3 h-3 text-emerald-700" />,
          bg: "bg-emerald-100 border-emerald-300",
          badge: "New Order",
          fallbackImg: "/images/hero_banarasi_bridal_1791698980254.jpg"
        };
      case "LOW_STOCK":
        return {
          icon: <AlertTriangle className="w-3 h-3 text-amber-700" />,
          bg: "bg-amber-100 border-amber-300",
          badge: "Stock Notice",
          fallbackImg: "/images/saree_kanjivaram_gold_1791698990300.jpg"
        };
      case "ORDER_CANCELLED":
        return {
          icon: <AlertTriangle className="w-3 h-3 text-rose-700" />,
          bg: "bg-rose-100 border-rose-300",
          badge: "Cancelled",
          fallbackImg: "/images/hero_banarasi_bridal_1791698980254.jpg"
        };
      case "NEW_CUSTOMER":
        return {
          icon: <UserPlus className="w-3 h-3 text-indigo-700" />,
          bg: "bg-indigo-100 border-indigo-300",
          badge: "New Customer",
          fallbackImg: "/images/saree_chanderi_pastel_1791699001746.jpg"
        };
      case "NEWSLETTER":
        return {
          icon: <Mail className="w-3 h-3 text-purple-700" />,
          bg: "bg-purple-100 border-purple-300",
          badge: "Subscriber",
          fallbackImg: "/images/saree_banarasi_blue_1791699014715.jpg"
        };
      default:
        return {
          icon: <Info className="w-3 h-3 text-stone-700" />,
          bg: "bg-stone-100 border-stone-300",
          badge: "Notice",
          fallbackImg: DEFAULT_NOTICE_IMAGE
        };
    }
  };
  return <header className="h-16 bg-white border-b border-stone-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
    onClick={onToggleMobile}
    className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center p-2 text-stone-600 hover:bg-stone-100 rounded-md"
    aria-label="Toggle menu"
  >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-xs text-stone-500">
          <Shield className="w-4 h-4 text-[#881930]" />
          <span>Maheshram Dewangan &amp; Bros. Operations</span>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {
    /* Test Order Alarm Siren Button */
  }
        {onTestAlarm && <button
    type="button"
    onClick={onTestAlarm}
    className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-[#881930] border border-rose-300 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
    title="Test Order Alert Siren & Notice"
  >
            <BellRing className="w-3.5 h-3.5 text-rose-700 animate-pulse" />
            <span className="hidden sm:inline">Test Alarm</span>
          </button>}

        {
    /* Live Notification & Notice Center */
  }
        <div className="relative" ref={dropdownRef}>
          <button
    type="button"
    onClick={() => {
      const next = !notificationOpen;
      setNotificationOpen(next);
      if (next) loadNotices(false);
    }}
    className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-full relative cursor-pointer"
    title="Store Notifications & Notices"
    aria-label="Admin notifications and notices"
  >
            <Bell className={`w-4 h-4 ${unreadCount > 0 ? "text-[#881930]" : ""}`} />
            {unreadCount > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-[#881930] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-xs">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>}
          </button>

          {notificationOpen && <div className="absolute right-0 mt-2 w-80 sm:w-[420px] bg-white rounded-xl shadow-2xl border border-stone-200 z-50 overflow-hidden text-xs">
              {
    /* Popover Header */
  }
              <div className="px-4 py-3 bg-stone-50 border-b border-stone-200 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-serif font-bold text-sm text-stone-900">Admin Notices</span>
                  {unreadCount > 0 && <span className="px-2 py-0.5 text-[10px] font-bold bg-[#881930] text-white rounded-full">
                      {unreadCount} New
                    </span>}
                </div>
                <div className="flex items-center gap-2">
                  <button
    type="button"
    onClick={() => {
      setNoticeTitle("");
      setNoticeMessage("");
      setNoticeImage("");
      setShowAddNoticeForm((s) => !s);
    }}
    className="text-[11px] font-semibold text-[#881930] hover:underline cursor-pointer"
  >
                    {showAddNoticeForm ? "Cancel" : "+ Add Notice"}
                  </button>
                  {unreadCount > 0 && <button
    type="button"
    onClick={handleMarkAllRead}
    className="text-[11px] font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1 cursor-pointer"
    title="Mark all notices as read"
  >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Read all</span>
                    </button>}
                </div>
              </div>

              {
    /* Optional Custom Admin Notice Composer with Image Picker */
  }
              {showAddNoticeForm && <form
    onSubmit={handleCreateCustomNotice}
    className="p-3 bg-amber-50/60 border-b border-amber-200 space-y-2.5"
  >
                  <input
    type="text"
    value={noticeTitle}
    onChange={(e) => setNoticeTitle(e.target.value)}
    placeholder="Notice title (e.g. New Bridal Dispatch Today)"
    className="w-full px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md focus:outline-none focus:border-[#881930]"
    required
  />
                  <div className="flex gap-2">
                    <input
    type="text"
    value={noticeMessage}
    onChange={(e) => setNoticeMessage(e.target.value)}
    placeholder="Short notice details..."
    className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md focus:outline-none focus:border-[#881930]"
    required
  />
                    <button
    type="submit"
    disabled={savingNotice}
    className="px-3 py-1.5 bg-[#881930] hover:bg-[#6b1426] text-white rounded-md font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
  >
                      <Send className="w-3 h-3" />
                      <span>Post</span>
                    </button>
                  </div>

                  {
    /* Thumbnail Picker + Custom Image URL */
  }
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-stone-600">
                      <ImageIcon className="w-3 h-3 text-[#881930]" />
                      <span>Select or paste notice image:</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {STUDIO_NOTICE_THUMBNAILS.map((thumb) => <button
    key={thumb.url}
    type="button"
    onClick={() => setNoticeImage(thumb.url)}
    className={`relative w-9 h-9 rounded-md overflow-hidden border-2 transition-all cursor-pointer ${noticeImage === thumb.url ? "border-[#881930] ring-2 ring-[#881930]/25" : "border-stone-200 opacity-75 hover:opacity-100"}`}
    title={thumb.label}
  >
                          <img
    src={thumb.url}
    alt={thumb.label}
    className="w-full h-full object-cover"
  />
                        </button>)}
                      <input
    type="text"
    value={noticeImage}
    onChange={(e) => setNoticeImage(e.target.value)}
    placeholder="Image URL..."
    className="flex-1 min-w-0 px-2 py-1 text-[11px] bg-white border border-stone-300 rounded-md focus:outline-none focus:border-[#881930]"
  />
                    </div>
                  </div>
                </form>}

              {
    /* Notices List */
  }
              <div className="max-h-96 overflow-y-auto divide-y divide-stone-100">
                {notices.length === 0 ? <div className="py-10 px-4 text-center text-stone-400">
                    <Bell className="w-7 h-7 mx-auto mb-2 opacity-30" />
                    <p className="font-medium text-stone-600">Koi naya notice nahi hai</p>
                    <p className="text-[11px] mt-0.5">
                      New orders, stock alerts, and customer updates will appear here.
                    </p>
                  </div> : notices.map((notice) => {
    const meta = getNoticeMeta(notice);
    const thumbSrc = notice.image || meta.fallbackImg;
    return <div
      key={notice.id}
      onClick={() => handleOpenNotice(notice)}
      className={`p-3.5 flex items-start gap-3 transition-colors cursor-pointer group ${notice.isRead ? "bg-white hover:bg-stone-50" : "bg-rose-50/45 hover:bg-rose-50/80"}`}
    >
                        {
      /* Product / Notice Thumbnail Image with Corner Badge */
    }
                        <div className="relative w-12 h-14 rounded-lg overflow-hidden border border-stone-200 bg-stone-100 shrink-0 shadow-2xs">
                          <img
      src={thumbSrc}
      alt={notice.title}
      className="w-full h-full object-cover"
      onError={(e) => {
        const img = e.currentTarget;
        if (img.src !== window.location.origin + meta.fallbackImg) {
          img.src = meta.fallbackImg;
        }
      }}
    />
                          <span
      className={`absolute bottom-0.5 right-0.5 w-5 h-5 rounded-full border ${meta.bg} flex items-center justify-center shadow-xs`}
    >
                            {meta.icon}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                              {meta.badge}
                            </span>
                            <span className="text-[10px] text-stone-400 shrink-0">
                              {formatRelativeTime(notice.createdAt)}
                            </span>
                          </div>
                          <p
      className={`mt-0.5 text-stone-900 leading-snug ${notice.isRead ? "font-medium" : "font-bold"}`}
    >
                            {!notice.isRead && <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#881930] mr-1.5 align-middle" />}
                            {notice.title}
                          </p>
                          <p className="text-[11px] text-stone-600 mt-0.5 line-clamp-2">
                            {notice.message}
                          </p>
                        </div>
                        <button
      type="button"
      onClick={(e) => handleDismissNotice(e, notice.id)}
      className="opacity-0 group-hover:opacity-100 p-1 text-stone-400 hover:text-stone-700 rounded transition-opacity cursor-pointer"
      title="Dismiss notice"
      aria-label="Dismiss notice"
    >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>;
  })}
              </div>
            </div>}
        </div>

        {
    /* User Info */
  }
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#6b1426] text-white flex items-center justify-center font-serif text-sm font-bold">
            {user?.name?.charAt(0) || "A"}
          </div>
          <div className="hidden sm:block text-left text-xs">
            <p className="font-semibold text-stone-900 leading-tight">{user?.name}</p>
            <p className="text-[10px] text-stone-400">Master Administrator</p>
          </div>
        </div>
      </div>
    </header>;
};

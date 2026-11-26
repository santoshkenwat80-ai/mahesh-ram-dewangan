import { useState, useEffect, useRef } from "react";
import { Outlet, NavLink } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";
import { AdminOrderAlarmModal } from "../admin/AdminOrderAlarmModal";
import { orderService } from "../../services/orderService";
import { adminService } from "../../services/adminService";
import heroBridalImg from "../../assets/images/hero_banarasi_bridal_1791698980254.jpg";
import toast from "react-hot-toast";
export const AdminLayout = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activeAlertOrder, setActiveAlertOrder] = useState(null);
  const prefersReduced = useReducedMotion();
  const knownOrderIdsRef = useRef(/* @__PURE__ */ new Set());
  const isInitialLoadRef = useRef(true);
  const isFetchingOrdersRef = useRef(false);
  useEffect(() => {
    let isMounted = true;
    const checkOrders = async () => {
      if (document.hidden || isFetchingOrdersRef.current) return;
      isFetchingOrdersRef.current = true;
      try {
        const orders = await orderService.getAllOrders();
        if (!isMounted) return;
        if (isInitialLoadRef.current) {
          orders.forEach((o) => knownOrderIdsRef.current.add(o.id));
          isInitialLoadRef.current = false;
          return;
        }
        const newOrders = orders.filter((o) => !knownOrderIdsRef.current.has(o.id));
        if (newOrders.length > 0) {
          const newest = newOrders[0];
          newOrders.forEach((o) => knownOrderIdsRef.current.add(o.id));
          setActiveAlertOrder(newest);
          window.dispatchEvent(new CustomEvent("admin-notice-updated"));
          toast.success(`\u{1F6A8} New Order Received: ${newest.orderNumber}! Alarm is ringing!`, {
            duration: 6e3,
            icon: "\u{1F514}"
          });
        }
      } catch (err) {
      } finally {
        isFetchingOrdersRef.current = false;
      }
    };
    const initialTimer = setTimeout(checkOrders, 600);
    const interval = setInterval(checkOrders, 15e3);
    const handleNewOrderEvent = (e) => {
      const order = e.detail;
      if (order && !knownOrderIdsRef.current.has(order.id)) {
        knownOrderIdsRef.current.add(order.id);
        setActiveAlertOrder(order);
      }
    };
    const handleStorageEvent = (e) => {
      if (e.key === "saree_sansar_latest_order_alert" && e.newValue) {
        try {
          const order = JSON.parse(e.newValue);
          if (order && !knownOrderIdsRef.current.has(order.id)) {
            knownOrderIdsRef.current.add(order.id);
            setActiveAlertOrder(order);
          }
        } catch {
        }
      }
    };
    window.addEventListener("new-order-placed", handleNewOrderEvent);
    window.addEventListener("storage", handleStorageEvent);
    return () => {
      isMounted = false;
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener("new-order-placed", handleNewOrderEvent);
      window.removeEventListener("storage", handleStorageEvent);
    };
  }, []);
  const handleTestAlarm = () => {
    const mockOrder = {
      id: `ord-test-${Date.now()}`,
      orderNumber: `SS-ORD-${Math.floor(1e3 + Math.random() * 9e3)}`,
      userId: "usr-santosh-test",
      userEmail: "santoshkumarkenwat2@gmail.com",
      userName: "Santosh Kumar Kenwat",
      items: [
        {
          id: "item-1",
          productId: "prod-1",
          product: {
            id: "prod-1",
            name: "Shahi Dulhan Crimson Banarasi Katan Silk",
            slug: "shahi-dulhan-crimson-banarasi-katan-silk",
            description: "Pure Katan silk bridal drape with tested gold zari brocade work.",
            price: 18999,
            originalPrice: 24999,
            discountPercent: 24,
            category: "Banarasi Silk",
            fabric: "Pure Katan Silk",
            images: [heroBridalImg],
            stock: 12,
            sku: "BAN-001",
            rating: 5,
            reviewsCount: 38,
            color: "Crimson Red",
            occasion: "BRIDAL",
            blousePieceIncluded: true,
            sareeLength: "5.5m + 0.8m blouse piece",
            careInstructions: "Dry clean only",
            specifications: {},
            createdAt: (/* @__PURE__ */ new Date()).toISOString()
          },
          quantity: 1
        }
      ],
      subtotal: 18999,
      discount: 0,
      shippingFee: 0,
      tax: 0,
      totalAmount: 18999,
      paymentMethod: "UPI",
      paymentStatus: "PAID",
      orderStatus: "CONFIRMED",
      shippingAddress: {
        id: "addr-1",
        fullName: "Santosh Kumar Kenwat",
        phone: "6267961163",
        pincode: "492001",
        state: "Chhattisgarh",
        city: "Raipur",
        addressLine: "Civil Lines, Near Raj Bhavan",
        locality: "Civil Lines",
        type: "HOME",
        isDefault: true
      },
      trackingNumber: "UPI-EXP-8921102",
      courierPartner: "BlueDart Express",
      estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1e3).toISOString().split("T")[0],
      timeline: [],
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    setActiveAlertOrder(mockOrder);
    adminService.createNotification({
      type: "NEW_ORDER",
      title: `Test Order Notice ${mockOrder.orderNumber}`,
      message: `${mockOrder.userName} test alert worth \u20B9${mockOrder.totalAmount.toLocaleString("en-IN")}.`,
      severity: "urgent",
      link: "/admin/orders",
      image: "/images/hero_banarasi_bridal_1791698980254.jpg"
    }).finally(() => {
      window.dispatchEvent(new CustomEvent("admin-notice-updated"));
    });
    toast.success("\u{1F514} Admin Order Alarm is Ringing!", { icon: "\u{1F6A8}" });
  };
  return <div className="min-h-screen flex bg-stone-100">
      {
    /* Desktop Sidebar */
  }
      <div className="hidden lg:block shrink-0 sticky top-0 h-screen">
        <AdminSidebar />
      </div>

      {
    /* Mobile Drawer */
  }
      <AnimatePresence>
        {mobileSidebarOpen && <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
    initial={prefersReduced ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0 }}
    transition={{ duration: 0.2 }}
    className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
    onClick={() => setMobileSidebarOpen(false)}
  />
            <motion.div
    initial={prefersReduced ? false : { x: "-100%" }}
    animate={{ x: 0 }}
    exit={prefersReduced ? void 0 : { x: "-100%" }}
    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
    className="relative w-64 h-full z-10"
  >
              <AdminSidebar onCloseMobile={() => setMobileSidebarOpen(false)} />
            </motion.div>
          </div>}
      </AnimatePresence>

      {
    /* Main Content Area */
  }
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
    onToggleMobile={() => setMobileSidebarOpen(true)}
    onTestAlarm={handleTestAlarm}
  />
        {
    /* Mobile Quick Admin Nav Strip */
  }
        <div className="lg:hidden bg-white border-b border-stone-200 px-3 py-2 overflow-x-auto no-scrollbar">
          <nav className="flex items-center gap-2 whitespace-nowrap min-w-max text-xs font-semibold">
            {[
    { name: "Dashboard", to: "/admin/dashboard" },
    { name: "Hero Slides", to: "/admin/hero-slides" },
    { name: "Products", to: "/admin/products" },
    { name: "Categories", to: "/admin/categories" },
    { name: "Orders", to: "/admin/orders" },
    { name: "Customers", to: "/admin/users" }
  ].map((item) => <NavLink
    key={item.to}
    to={item.to}
    className={({ isActive }) => `px-3 py-1.5 rounded-full border transition-colors ${isActive ? "bg-[#6b1426] text-white border-[#6b1426]" : "bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100"}`}
  >
                {item.name}
              </NavLink>)}
          </nav>
        </div>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {
    /* Global Order Alarm Modal & Sound Siren */
  }
      <AdminOrderAlarmModal
    order={activeAlertOrder}
    onClose={() => setActiveAlertOrder(null)}
  />
    </div>;
};

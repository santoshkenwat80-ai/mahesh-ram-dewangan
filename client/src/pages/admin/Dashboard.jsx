import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Shirt,
  AlertTriangle,
  Clock,
  ArrowUpRight,
  TrendingUp,
  SlidersHorizontal,
  Database
} from "lucide-react";
import { adminService } from "../../services/adminService";
import { formatINR, formatDate } from "../../utils/currency";
import { DatabaseConnector } from "../../components/admin/DatabaseConnector";
import { StorefrontCmsWorkspace } from "../../components/admin/StorefrontCmsWorkspace";
import { D3SalesTrendsSection } from "../../components/admin/D3SalesTrendsSection";
import { resolveProductImage, handleImageError } from "../../utils/image";
export const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dashboardView, setDashboardView] = useState("cms");
  const refreshMetrics = () => {
    adminService.getDashboardMetrics().then(setMetrics).finally(() => setLoading(false));
  };
  useEffect(() => {
    refreshMetrics();
  }, []);
  return <div className="space-y-6">
      {
    /* Page Header & Top Workspace Mode Switcher */
  }
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Admin Dashboard
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Monitor D3 sales and order trends, manage hero slides, upload saree images, and update product listings
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center p-1 bg-stone-200/75 rounded-lg">
            <button
    type="button"
    onClick={() => setDashboardView("cms")}
    className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${dashboardView === "cms" ? "bg-white text-[#6b1426] shadow-2xs" : "text-stone-600 hover:text-stone-900"}`}
  >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Storefront CMS</span>
            </button>
            <button
    type="button"
    onClick={() => setDashboardView("orders")}
    className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${dashboardView === "orders" ? "bg-white text-[#6b1426] shadow-2xs" : "text-stone-600 hover:text-stone-900"}`}
  >
              <Database className="w-3.5 h-3.5" />
              <span>Orders &amp; Database</span>
            </button>
          </div>

          <Link
    to="/admin/reports"
    className="px-3.5 py-2 min-h-[44px] inline-flex items-center bg-white border border-stone-200 text-stone-700 text-xs font-semibold rounded-lg hover:bg-stone-50 transition-colors whitespace-nowrap"
  >
            Sales Reports
          </Link>
        </div>
      </div>

      {
    /* 6 Key Stat Cards */
  }
      {loading || !metrics ? <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => <div
    key={idx}
    className="bg-white p-4 rounded-xl border border-[#D4AF37]/30 space-y-2 animate-pulse"
  >
              <div className="h-3 w-16 bg-stone-200 rounded" />
              <div className="h-6 w-20 bg-stone-200 rounded" />
              <div className="h-2.5 w-24 bg-stone-100 rounded" />
            </div>)}
        </div> : <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white p-4 rounded-xl border border-[#D4AF37]/30 space-y-1">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Revenue</span>
              <IndianRupee className="w-4 h-4 text-[#641C32]" />
            </div>
            <p className="text-lg font-bold text-[#241B1D] font-mono tabular-nums">
              {formatINR(metrics.totalRevenue)}
            </p>
            <span className="text-[10px] text-emerald-700 font-medium flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +18.4% vs last mo.
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#D4AF37]/30 space-y-1">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Orders</span>
              <ShoppingBag className="w-4 h-4 text-[#641C32]" />
            </div>
            <p className="text-lg font-bold text-[#241B1D] font-mono tabular-nums">
              {metrics.totalOrders}
            </p>
            <span className="text-[10px] text-stone-500">
              Avg {formatINR(metrics.avgOrderValue || Math.round(metrics.totalRevenue / Math.max(1, metrics.totalOrders)))}
            </span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#D4AF37]/30 space-y-1">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Patrons</span>
              <Users className="w-4 h-4 text-[#641C32]" />
            </div>
            <p className="text-lg font-bold text-[#241B1D] font-mono tabular-nums">
              {metrics.totalCustomers}
            </p>
            <span className="text-[10px] text-stone-500">Registered</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#D4AF37]/30 space-y-1">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Catalogue</span>
              <Shirt className="w-4 h-4 text-[#641C32]" />
            </div>
            <p className="text-lg font-bold text-[#241B1D] font-mono tabular-nums">
              {metrics.totalProducts}
            </p>
            <span className="text-[10px] text-stone-500">Active SKUs</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#D4AF37]/30 space-y-1">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Low Stock</span>
              <AlertTriangle className="w-4 h-4 text-[#99791D]" />
            </div>
            <p className="text-lg font-bold text-[#99791D] font-mono tabular-nums">
              {metrics.lowStockCount}
            </p>
            <Link to="/admin/inventory" className="text-[10px] text-[#641C32] font-medium hover:underline">
              Restock Looms →
            </Link>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#D4AF37]/30 space-y-1">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Pending</span>
              <Clock className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-lg font-bold text-blue-700 font-mono tabular-nums">
              {metrics.pendingOrdersCount}
            </p>
            <Link to="/admin/orders" className="text-[10px] text-blue-800 font-medium hover:underline">
              Process Shipments →
            </Link>
          </div>
        </div>}

      {
    /* D3.js Sales & Order Trends Section */
  }
      {metrics ? <D3SalesTrendsSection metrics={metrics} /> : <div className="bg-white rounded-xl border border-stone-200 p-6 h-72 animate-pulse flex items-center justify-center text-xs text-stone-400">
          Loading sales &amp; order analytics...
        </div>}

      {
    /* Workspace View 1: Simple Storefront CMS */
  }
      {dashboardView === "cms" && <StorefrontCmsWorkspace onDataUpdated={refreshMetrics} />}

      {
    /* Workspace View 2: Database & Recent Patron Orders */
  }
      {dashboardView === "orders" && <div className="space-y-6">
          <DatabaseConnector />

          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <div className="p-5 border-b border-stone-200 flex items-center justify-between">
              <h2 className="font-serif font-bold text-base text-stone-900">
                Recent Patron Orders
              </h2>
              <Link
    to="/admin/orders"
    className="text-xs font-semibold text-[#881930] hover:underline flex items-center gap-1"
  >
                <span>View All Orders</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-stone-50 text-stone-600 uppercase tracking-wider text-[11px] border-b border-stone-200">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Order ID</th>
                    <th className="px-5 py-3 font-semibold">Saree Ordered</th>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">Payment</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {(metrics?.recentOrders || []).map((order) => {
    const firstItem = order.items?.[0];
    const sareeImg = resolveProductImage(firstItem?.product?.images?.[0]);
    const sareeName = firstItem?.product?.name || "Handloom Silk Saree";
    const sareeFabric = firstItem?.product?.fabric || "Pure Silk";
    const itemsCount = order.items?.length || 1;
    return <tr key={order.id} className="hover:bg-stone-50/70 transition-colors">
                        <td className="px-5 py-3.5 font-mono font-bold text-stone-900 tabular-nums">
                          {order.orderNumber}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
      src={sareeImg}
      alt={sareeName}
      onError={handleImageError}
      referrerPolicy="no-referrer"
      className="w-11 h-14 rounded-md object-cover border border-stone-200 bg-stone-100 shrink-0"
    />
                            <div className="min-w-0 max-w-[200px]">
                              <p className="font-semibold text-stone-900 text-xs truncate" title={sareeName}>
                                {sareeName}
                              </p>
                              <p className="text-[11px] text-stone-500">
                                Qty: {firstItem?.quantity || 1} · {sareeFabric}
                                {itemsCount > 1 ? ` \xB7 +${itemsCount - 1} more` : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-stone-900">{order.userName}</p>
                          <p className="text-[10px] text-stone-500">{order.userEmail}</p>
                        </td>
                        <td className="px-5 py-3.5 text-stone-500 tabular-nums">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="font-semibold text-stone-700">{order.paymentMethod}</span>
                          <span className="text-[10px] text-stone-500 block">{order.paymentStatus}</span>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-stone-800 uppercase text-[11px]">
                          {order.orderStatus}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono tabular-nums font-bold text-[#6b1426]">
                          {formatINR(order.totalAmount)}
                        </td>
                      </tr>;
  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>}
    </div>;
};

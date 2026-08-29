"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface OrderItem {
  id: number;
  productName: string;
  productImage?: string | null;
  quantity: number;
  priceAtTime: string;
  total: string;
}

interface Order {
  id: number;
  orderNumber: string;
  status: string;
  total: string;
  createdAt: string;
  paymentMethod?: string | null;
  paymentStatus?: string | null;
  items: OrderItem[];
}

const STATUS_LABELS: Record<string, { label: string; color: string; icon: string }> = {
  pending: { label: "Pending", color: "bg-yellow-100 text-yellow-700", icon: "⏳" },
  confirmed: { label: "Confirmed", color: "bg-blue-100 text-blue-700", icon: "✅" },
  packed: { label: "Packed", color: "bg-indigo-100 text-indigo-700", icon: "📦" },
  shipped: { label: "Shipped", color: "bg-purple-100 text-purple-700", icon: "🚚" },
  out_for_delivery: { label: "Out for Delivery", color: "bg-orange-100 text-orange-700", icon: "🛵" },
  delivered: { label: "Delivered", color: "bg-green-100 text-green-700", icon: "🎉" },
  cancelled: { label: "Cancelled", color: "bg-red-100 text-red-700", icon: "❌" },
};

const TABS = ["All", "Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => {
        if (r.status === 401) { router.push("/login"); return r; }
        return r.json();
      })
      .then((data) => {
        if (data?.orders) setOrders(data.orders);
        setLoading(false);
      });
  }, []);

  const filteredOrders = activeTab === "All"
    ? orders
    : orders.filter((o) => o.status === activeTab.toLowerCase().replace(/ /g, "_"));

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">📦 My Orders</h1>

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab
                  ? "bg-green-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-green-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
                <div className="h-4 bg-gray-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">No orders found</h2>
            <p className="text-gray-500 mb-6">Your orders will appear here after you make a purchase</p>
            <Link href="/shop" className="bg-green-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-green-700">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const status = STATUS_LABELS[order.status] || { label: order.status, color: "bg-gray-100 text-gray-700", icon: "📦" };
              return (
                <div key={order.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                  {/* Order header */}
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50">
                    <div>
                      <p className="text-xs text-gray-500">ORDER ID</p>
                      <p className="font-bold text-gray-900 text-sm">{order.orderNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">PLACED ON</p>
                      <p className="text-sm text-gray-700">
                        {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.color}`}>
                        {status.icon} {status.label}
                      </span>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="p-5">
                    {order.items.slice(0, 2).map((item) => (
                      <div key={item.id} className="flex gap-3 mb-3">
                        <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                          {item.productImage ? (
                            <img src={item.productImage} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xl">🌱</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-gray-900 line-clamp-1">{item.productName}</p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                          <p className="text-sm font-bold text-gray-900">₹{parseFloat(item.total).toLocaleString("en-IN")}</p>
                        </div>
                      </div>
                    ))}
                    {order.items.length > 2 && (
                      <p className="text-xs text-gray-500">+{order.items.length - 2} more items</p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
                    <div>
                      <span className="text-sm text-gray-500">Total: </span>
                      <span className="font-bold text-green-700">₹{parseFloat(order.total).toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex gap-2">
                      <Link
                        href={`/orders/${order.id}`}
                        className="text-sm font-semibold text-green-700 hover:text-green-800 bg-green-50 hover:bg-green-100 px-4 py-2 rounded-xl transition-all"
                      >
                        View Details
                      </Link>
                      {order.status === "pending" && (
                        <button className="text-sm font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-xl transition-all">
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

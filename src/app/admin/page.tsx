"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  totalProducts: number;
  totalOrders: number;
  revenue: number;
  pendingOrders: number;
  pendingSellers: number;
}

interface RecentOrder {
  id: number;
  orderNumber: string;
  status: string;
  total: string;
  createdAt: string;
}

interface RecentUser {
  id: number;
  name: string;
  email: string;
  role: string;
  city?: string | null;
  createdAt: string;
}

export default function AdminPage() {
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState("");

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => {
        if (r.status === 403) { router.push("/"); throw new Error(); }
        if (r.status === 401) { router.push("/login"); throw new Error(); }
        return r.json();
      })
      .then((data) => {
        setStats(data.stats);
        setRecentOrders(data.recentOrders || []);
        setRecentUsers(data.recentUsers || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function seedData() {
    setSeeding(true);
    setSeedResult("");
    const res = await fetch("/api/seed", { method: "POST" });
    const data = await res.json();
    setSeedResult(res.ok ? "✅ Demo data seeded successfully!" : `❌ ${data.error}`);
    setSeeding(false);
    if (res.ok) {
      setTimeout(() => window.location.reload(), 1500);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading admin panel...</div>
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "📊 Overview" },
    { id: "users", label: "👥 Users" },
    { id: "orders", label: "📦 Orders" },
    { id: "settings", label: "⚙️ Settings" },
  ];

  const STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-blue-100 text-blue-700",
    shipped: "bg-purple-100 text-purple-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Admin navbar */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🌾</span>
          <div>
            <span className="text-white font-black">AGRIBAZZER</span>
            <span className="text-green-400 text-xs ml-2 bg-green-900 px-2 py-0.5 rounded-full">ADMIN</span>
          </div>
        </div>
        <a href="/" className="text-gray-400 hover:text-white text-sm">← Back to Site</a>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-48 bg-gray-900 min-h-screen border-r border-gray-800 p-3">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? "bg-green-700 text-white" : "text-gray-400 hover:text-white hover:bg-gray-800"}`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6">
          {activeTab === "overview" && stats && (
            <div>
              <h1 className="text-xl font-bold text-white mb-6">Platform Overview</h1>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[
                  { label: "Total Users", value: stats.totalUsers, icon: "👥", color: "blue" },
                  { label: "Total Sellers", value: stats.totalSellers, icon: "🏪", color: "green" },
                  { label: "Total Products", value: stats.totalProducts, icon: "🌱", color: "emerald" },
                  { label: "Total Orders", value: stats.totalOrders, icon: "📦", color: "purple" },
                  { label: "Revenue (paid)", value: `₹${stats.revenue.toLocaleString("en-IN")}`, icon: "💰", color: "yellow" },
                  { label: "Pending Orders", value: stats.pendingOrders, icon: "⏳", color: "orange" },
                  { label: "Pending Sellers", value: stats.pendingSellers, icon: "🔔", color: "red" },
                  { label: "Platform Status", value: "Active", icon: "✅", color: "green" },
                ].map((stat) => (
                  <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
                    <div className="text-2xl mb-2">{stat.icon}</div>
                    <div className="text-xl font-black text-white mb-1">{stat.value}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Seed Data */}
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-4">
                <h2 className="text-white font-bold mb-3">🌱 Demo Data Management</h2>
                <p className="text-gray-400 text-sm mb-4">
                  Seed the database with realistic demo data including 20+ products, 10+ sellers, 
                  produce listings, waste listings, services, and sample reviews.
                </p>
                <button
                  onClick={seedData}
                  disabled={seeding}
                  className="bg-green-700 hover:bg-green-600 text-white font-bold px-6 py-2.5 rounded-xl transition-all disabled:opacity-60"
                >
                  {seeding ? "Seeding..." : "🚀 Seed Demo Data"}
                </button>
                {seedResult && (
                  <p className={`mt-3 text-sm font-medium ${seedResult.startsWith("✅") ? "text-green-400" : "text-red-400"}`}>
                    {seedResult}
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === "users" && (
            <div>
              <h1 className="text-xl font-bold text-white mb-6">User Management</h1>
              <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-800">
                    <tr>
                      {["Name", "Email", "Role", "City", "Joined"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {recentUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3 text-sm text-white font-medium">{user.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-400">{user.email}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full font-semibold capitalize ${
                            user.role === "admin" ? "bg-red-900 text-red-300" :
                            user.role === "seller" ? "bg-green-900 text-green-300" :
                            user.role === "service_provider" ? "bg-blue-900 text-blue-300" :
                            "bg-gray-800 text-gray-400"
                          }`}>
                            {user.role.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-400">{user.city || "—"}</td>
                        <td className="px-4 py-3 text-sm text-gray-400">
                          {new Date(user.createdAt).toLocaleDateString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div>
              <h1 className="text-xl font-bold text-white mb-6">Order Management</h1>
              <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-800">
                    <tr>
                      {["Order ID", "Status", "Amount", "Date"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3 text-sm text-white font-mono">{order.orderNumber}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-1 rounded-full font-semibold ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-600"}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-white font-bold">₹{parseFloat(order.total).toLocaleString("en-IN")}</td>
                        <td className="px-4 py-3 text-sm text-gray-400">
                          {new Date(order.createdAt).toLocaleDateString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {recentOrders.length === 0 && (
                  <div className="text-center py-12 text-gray-500">No orders yet</div>
                )}
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div>
              <h1 className="text-xl font-bold text-white mb-6">Platform Settings</h1>
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                <div className="space-y-4">
                  {[
                    { label: "Platform Name", value: "AGRIBAZZER" },
                    { label: "Tagline", value: "BUY • SELL • REUSE • GROW" },
                    { label: "Default Currency", value: "INR (₹)" },
                    { label: "Platform Version", value: "1.0.0 MVP" },
                  ].map((setting) => (
                    <div key={setting.label} className="flex items-center justify-between py-3 border-b border-gray-800">
                      <span className="text-gray-400 text-sm">{setting.label}</span>
                      <span className="text-white text-sm font-medium">{setting.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

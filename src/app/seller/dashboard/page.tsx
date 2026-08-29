"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

interface DashboardData {
  seller: {
    storeName: string;
    city?: string | null;
    rating?: string | null;
    isVerified?: boolean | null;
    status?: string | null;
  };
  stats: {
    totalProducts: number;
    totalOrders: number;
    successfulOrders: number;
    rating: string;
    totalReviews: number;
    avgRating: string;
  };
  recentProducts: Array<{
    id: number;
    name: string;
    price: string;
    stock?: number | null;
    images?: string[] | null;
    isActive?: boolean | null;
  }>;
  recentReviews: Array<{
    id: number;
    rating: number;
    comment?: string | null;
    createdAt?: string | null;
  }>;
}

export default function SellerDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/seller/dashboard")
      .then((r) => {
        if (r.status === 401) { router.push("/login"); throw new Error(); }
        if (r.status === 403) { router.push("/"); throw new Error(); }
        return r.json();
      })
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 h-24" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="text-5xl mb-4">🏪</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Seller profile required</h2>
          <p className="text-gray-500 mb-4">You need a seller account to access this dashboard</p>
          <Link href="/register" className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700">
            Register as Seller
          </Link>
        </div>
      </div>
    );
  }

  const { seller, stats, recentProducts, recentReviews } = data;
  const successRate = stats.totalOrders > 0
    ? Math.round((stats.successfulOrders / stats.totalOrders) * 100)
    : 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Store Header */}
        <div className="bg-gradient-to-r from-green-700 to-teal-600 rounded-2xl p-6 text-white mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl font-bold">
                {seller.storeName[0]}
              </div>
              <div>
                <h1 className="text-xl font-black">{seller.storeName}</h1>
                <p className="text-white/80 text-sm flex items-center gap-2">
                  📍 {seller.city}
                  {seller.isVerified && <span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">✓ Verified</span>}
                </p>
              </div>
            </div>
            <Link
              href="/sell"
              className="bg-white text-green-700 font-bold px-5 py-2.5 rounded-xl hover:bg-green-50 transition-all text-sm"
            >
              + Add Listing
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total Products", value: stats.totalProducts, icon: "🌱", color: "green" },
            { label: "Total Orders", value: stats.totalOrders, icon: "📦", color: "blue" },
            { label: "Success Rate", value: `${successRate}%`, icon: "✅", color: "emerald" },
            { label: "Avg Rating", value: stats.avgRating === "0" ? "N/A" : `⭐ ${stats.avgRating}`, icon: "⭐", color: "amber" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-2xl font-black text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h2 className="font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-2">
                {[
                  { icon: "🌱", label: "Add Product", href: "/sell?type=product" },
                  { icon: "🌾", label: "List Produce", href: "/sell?type=produce" },
                  { icon: "♻️", label: "List Waste", href: "/sell?type=waste" },
                  { icon: "🛠️", label: "Add Service", href: "/sell?type=service" },
                  { icon: "📦", label: "View Orders", href: "/orders" },
                ].map((action) => (
                  <Link
                    key={action.label}
                    href={action.href}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-green-50 transition-all text-sm font-medium text-gray-700 hover:text-green-700"
                  >
                    <span className="text-xl">{action.icon}</span>
                    {action.label}
                    <span className="ml-auto text-gray-400">→</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Reviews */}
            {recentReviews.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h2 className="font-bold text-gray-900 mb-4">Recent Reviews</h2>
                <div className="space-y-3">
                  {recentReviews.slice(0, 3).map((review) => (
                    <div key={review.id} className="border-b border-gray-100 pb-3 last:border-0">
                      <div className="flex gap-1 mb-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span key={s} className={`text-xs ${s <= review.rating ? "text-amber-400" : "text-gray-200"}`}>★</span>
                        ))}
                      </div>
                      {review.comment && <p className="text-xs text-gray-600 line-clamp-2">{review.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Products */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900">My Listings</h2>
                <Link href="/sell" className="text-green-700 text-sm font-medium hover:text-green-800">
                  + Add New
                </Link>
              </div>

              {recentProducts.length > 0 ? (
                <div className="space-y-3">
                  {recentProducts.map((product) => (
                    <div key={product.id} className="flex gap-3 items-center p-3 border border-gray-100 rounded-xl hover:border-green-200 transition-all">
                      <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                        {product.images?.[0] ? (
                          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xl">🌱</div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm line-clamp-1">{product.name}</p>
                        <p className="text-xs text-gray-500">Stock: {product.stock || 0} units</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">₹{parseFloat(product.price).toLocaleString("en-IN")}</p>
                        <span className={`text-xs ${product.isActive ? "text-green-600" : "text-gray-400"}`}>
                          {product.isActive ? "● Active" : "○ Inactive"}
                        </span>
                      </div>
                      <Link
                        href={`/product/${product.id}`}
                        className="text-xs text-green-700 hover:text-green-800 font-medium whitespace-nowrap"
                      >
                        View →
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-4xl mb-3">🌱</div>
                  <p className="text-gray-500 text-sm mb-3">No listings yet</p>
                  <Link href="/sell" className="bg-green-600 text-white text-sm px-4 py-2 rounded-xl font-semibold hover:bg-green-700">
                    Add Your First Listing
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: number; name: string; email: string; role: string; city?: string | null; state?: string | null; phone?: string | null } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => {
        if (r.status === 401) { router.push("/login"); throw new Error(); }
        return r.json();
      })
      .then((d) => { setUser(d.user); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-8 animate-pulse">
          <div className="bg-white rounded-2xl p-8">
            <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-4" />
            <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto mb-2" />
            <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const roleColors: Record<string, string> = {
    admin: "bg-red-100 text-red-700",
    seller: "bg-green-100 text-green-700",
    service_provider: "bg-blue-100 text-blue-700",
    customer: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
          <Navbar user={{ id: user.id, name: user.name, email: user.email, role: user.role, city: user.city ?? undefined }} />

      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Avatar header */}
          <div className="bg-gradient-to-br from-green-600 to-teal-600 p-8 text-center">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-white text-3xl font-black mx-auto mb-3">
              {user.name[0].toUpperCase()}
            </div>
            <h1 className="text-white font-black text-xl">{user.name}</h1>
            <p className="text-white/70 text-sm">{user.email}</p>
            <span className={`mt-2 inline-block text-xs px-3 py-1 rounded-full font-semibold ${roleColors[user.role] || "bg-gray-100"}`}>
              {user.role.replace("_", " ").toUpperCase()}
            </span>
          </div>

          {/* Info */}
          <div className="p-6 space-y-3">
            {[
              { icon: "📍", label: "Location", value: [user.city, user.state].filter(Boolean).join(", ") || "Not set" },
              { icon: "📱", label: "Phone", value: user.phone || "Not set" },
              { icon: "👤", label: "Account Type", value: user.role.replace("_", " ") },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
                <span className="text-xl">{item.icon}</span>
                <div>
                  <p className="text-xs text-gray-500">{item.label}</p>
                  <p className="text-sm font-medium text-gray-900 capitalize">{item.value}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Quick links */}
          <div className="px-6 pb-6 space-y-2">
            <Link href="/orders" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all">
              <span>📦</span>
              <span className="text-sm font-medium text-gray-700">My Orders</span>
              <span className="ml-auto text-gray-400">→</span>
            </Link>
            <Link href="/wishlist" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all">
              <span>❤️</span>
              <span className="text-sm font-medium text-gray-700">Wishlist</span>
              <span className="ml-auto text-gray-400">→</span>
            </Link>
            {(user.role === "seller" || user.role === "service_provider") && (
              <Link href="/seller/dashboard" className="flex items-center gap-3 p-3 rounded-xl hover:bg-green-50 transition-all">
                <span>🏪</span>
                <span className="text-sm font-medium text-green-700">Seller Dashboard</span>
                <span className="ml-auto text-gray-400">→</span>
              </Link>
            )}
            {user.role === "admin" && (
              <Link href="/admin" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all">
                <span>⚙️</span>
                <span className="text-sm font-medium text-gray-700">Admin Panel</span>
                <span className="ml-auto text-gray-400">→</span>
              </Link>
            )}
          </div>

          {/* Logout */}
          <div className="border-t border-gray-100 p-4">
            <button
              onClick={handleLogout}
              className="w-full bg-red-50 hover:bg-red-100 text-red-600 font-semibold py-3 rounded-xl transition-all"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

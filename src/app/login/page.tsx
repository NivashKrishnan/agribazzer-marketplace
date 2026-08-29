"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      window.location.href = "/";
    } else {
      setError(data.error || "Login failed");
    }
  }

  async function fillDemo(role: string) {
    const demos: Record<string, { email: string; password: string }> = {
      customer: { email: "ravi@agribazzer.com", password: "password123" },
      seller: { email: "rajesh@agribazzer.com", password: "password123" },
      admin: { email: "admin@agribazzer.com", password: "password123" },
    };
    const demo = demos[role];
    if (demo) {
      setEmail(demo.email);
      setPassword(demo.password);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="text-4xl">🌾</span>
            <div>
              <span className="font-black text-3xl text-green-700">AGRI</span>
              <span className="font-black text-3xl text-amber-600">BAZZER</span>
            </div>
          </Link>
          <p className="text-gray-500 mt-2 text-sm">India's Agriculture Marketplace</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-xl font-bold text-gray-900 mb-6">Welcome back!</h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="your@email.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="mt-4 text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <Link href="/register" className="text-green-700 font-semibold hover:text-green-800">
              Register
            </Link>
          </div>

          {/* Demo accounts */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 mb-3 text-center">Demo accounts (click to fill)</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Customer", role: "customer", icon: "👤" },
                { label: "Seller", role: "seller", icon: "🏪" },
                { label: "Admin", role: "admin", icon: "⚙️" },
              ].map((demo) => (
                <button
                  key={demo.role}
                  onClick={() => fillDemo(demo.role)}
                  className="flex flex-col items-center gap-1 bg-gray-50 hover:bg-green-50 border border-gray-200 hover:border-green-300 rounded-xl py-2.5 text-xs transition-all"
                >
                  <span className="text-lg">{demo.icon}</span>
                  <span className="font-medium text-gray-700">{demo.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

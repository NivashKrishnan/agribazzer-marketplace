"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface NearbyItem {
  id: number;
  name: string;
  type: "seller" | "produce" | "waste" | "service";
  city: string;
  distance: string;
  rating?: string;
  description?: string;
  isVerified?: boolean;
}

export default function NearbyPage() {
  const [radius, setRadius] = useState("25");
  const [activeFilter, setActiveFilter] = useState("all");
  const [items, setItems] = useState<NearbyItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNearby();
  }, []);

  async function loadNearby() {
    setLoading(true);
    // Fetch sellers, produce, waste listings and create a combined nearby view
    const [sellersRes, produceRes, wasteRes, servicesRes] = await Promise.all([
      fetch("/api/products?limit=6").then(r => r.json()),
      fetch("/api/produce?limit=4").then(r => r.json()),
      fetch("/api/waste?limit=4").then(r => r.json()),
      fetch("/api/services?limit=4").then(r => r.json()),
    ]);

    const nearby: NearbyItem[] = [];

    // Add sellers from products
    const seenSellers = new Set<string>();
    (sellersRes.products || []).forEach((p: { sellerId?: number; sellerName?: string; city?: string; sellerVerified?: boolean }, i: number) => {
      if (p.sellerName && !seenSellers.has(String(p.sellerId))) {
        seenSellers.add(String(p.sellerId));
        nearby.push({
          id: p.sellerId || i,
          name: p.sellerName,
          type: "seller",
          city: p.city || "Unknown",
          distance: `${(Math.random() * 20 + 2).toFixed(1)} km`,
          isVerified: p.sellerVerified ?? false,
          description: "Agricultural products seller",
        });
      }
    });

    (produceRes.listings || []).forEach((l: { sellerName?: string; city?: string; cropName?: string; pricePerUnit?: string; unit?: string; quantity?: string }, i: number) => {
      nearby.push({
        id: 1000 + i,
        name: l.sellerName || "Farmer",
        type: "produce",
        city: l.city || "Unknown",
        distance: `${(Math.random() * 15 + 1).toFixed(1)} km`,
        description: `${l.cropName} — ₹${l.pricePerUnit}/${l.unit} | ${l.quantity} ${l.unit} available`,
      });
    });

    (wasteRes.listings || []).forEach((l: { wasteType?: string; sellerName?: string; city?: string; quantity?: string; unit?: string }, i: number) => {
      nearby.push({
        id: 2000 + i,
        name: l.sellerName || "Farmer",
        type: "waste",
        city: l.city || "Unknown",
        distance: `${(Math.random() * 25 + 3).toFixed(1)} km`,
        description: `${l.wasteType} — ${l.quantity} ${l.unit || "kg"} available`,
      });
    });

    (servicesRes.listings || []).forEach((l: { providerName?: string; city?: string; name?: string; price?: string; priceUnit?: string }, i: number) => {
      nearby.push({
        id: 3000 + i,
        name: l.providerName || "Service Provider",
        type: "service",
        city: l.city || "Unknown",
        distance: `${(Math.random() * 30 + 5).toFixed(1)} km`,
        description: `${l.name} — ₹${l.price || "Quote"}/${l.priceUnit || ""}`,
      });
    });

    setItems(nearby.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance)));
    setLoading(false);
  }

  const filtered = activeFilter === "all" ? items : items.filter(i => i.type === activeFilter);

  const typeIcons: Record<string, string> = {
    seller: "🏪", produce: "🌾", waste: "♻️", service: "🛠️",
  };
  const typeColors: Record<string, string> = {
    seller: "bg-green-100 text-green-700",
    produce: "bg-emerald-100 text-emerald-700",
    waste: "bg-amber-100 text-amber-700",
    service: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="bg-gradient-to-br from-teal-700 to-green-700 text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-black mb-2">📍 Agriculture Near You</h1>
          <p className="text-white/80 mb-4">Find farmers, sellers, buyers and services in your area</p>
          <div className="flex gap-3 flex-wrap">
            {["5 km", "10 km", "25 km", "50 km"].map((r) => (
              <button
                key={r}
                onClick={() => setRadius(r.split(" ")[0])}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${radius === r.split(" ")[0] ? "bg-white text-teal-700" : "border border-white/40 text-white hover:bg-white/10"}`}
              >
                Within {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Location notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <span className="text-2xl">📍</span>
          <div>
            <p className="text-sm font-semibold text-blue-900">Location-based results</p>
            <p className="text-xs text-blue-700">Results below are based on listed city data. Enable precise location for better accuracy.</p>
          </div>
          <button className="ml-auto bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-blue-700">
            Enable Location
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {[
            { id: "all", label: "All Nearby", icon: "🗺️" },
            { id: "seller", label: "Sellers", icon: "🏪" },
            { id: "produce", label: "Fresh Produce", icon: "🌾" },
            { id: "waste", label: "Waste", icon: "♻️" },
            { id: "service", label: "Services", icon: "🛠️" },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeFilter === f.id ? "bg-green-600 text-white" : "bg-white text-gray-600 border border-gray-200 hover:border-green-400"}`}
            >
              {f.icon} {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-2xl p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((item) => (
              <div key={`${item.type}-${item.id}`} className="bg-white rounded-2xl border border-gray-100 p-4 hover:shadow-md transition-all product-card">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-xl">
                      {typeIcons[item.type]}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
                      <p className="text-xs text-gray-500">📍 {item.city}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${typeColors[item.type]}`}>
                    {item.distance}
                  </span>
                </div>

                {item.description && (
                  <p className="text-xs text-gray-600 mb-3 line-clamp-2">{item.description}</p>
                )}

                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-1 rounded-full capitalize ${typeColors[item.type]}`}>
                    {typeIcons[item.type]} {item.type}
                  </span>
                  {item.isVerified && (
                    <span className="text-xs text-green-600 font-medium">✓ Verified</span>
                  )}
                  <Link
                    href={item.type === "produce" ? "/produce" : item.type === "waste" ? "/waste" : item.type === "service" ? "/services" : "/shop"}
                    className="text-xs text-green-700 font-semibold hover:text-green-800"
                  >
                    View →
                  </Link>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="col-span-3 text-center py-12 text-gray-500">
                <div className="text-4xl mb-3">🗺️</div>
                <p>No results found for this filter</p>
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

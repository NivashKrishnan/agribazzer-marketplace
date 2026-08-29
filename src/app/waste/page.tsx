"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface WasteListing {
  id: number;
  wasteType: string;
  quantity: string;
  unit?: string | null;
  pricePerUnit?: string | null;
  condition?: string | null;
  description?: string | null;
  images?: string[];
  location?: string | null;
  city?: string | null;
  possibleUses?: string[] | null;
  availableDate?: string | null;
  createdAt: string;
  sellerName?: string | null;
  sellerId?: number | null;
  sellerVerified?: boolean | null;
}

const WASTE_TYPES = ["All", "Rice Straw", "Coconut Husk", "Coconut Shell", "Groundnut Shell", "Banana Stem", "Maize Residue", "Sugarcane Bagasse"];
const WASTE_ICONS: Record<string, string> = {
  "Rice Straw": "🌾", "Coconut Husk": "🥥", "Coconut Shell": "🥥",
  "Groundnut Shell": "🥜", "Banana Stem": "🍌", "Maize Residue": "🌽",
  "Sugarcane Bagasse": "🍬", "All": "♻️",
};

export default function WastePage() {
  const [listings, setListings] = useState<WasteListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => { loadListings(); }, []);

  async function loadListings() {
    const res = await fetch("/api/waste?limit=20");
    const data = await res.json();
    setListings(data.listings || []);
    setLoading(false);
  }

  const filtered = listings.filter((l) => {
    const matchType = activeType === "All" || l.wasteType.toLowerCase().includes(activeType.toLowerCase());
    const matchSearch = !search || l.wasteType.toLowerCase().includes(search.toLowerCase()) || l.city?.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-br from-amber-600 to-orange-700 text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
              ♻️ Agricultural Waste Marketplace
            </span>
          </div>
          <h1 className="text-3xl font-black mb-2">Turn Waste Into Value</h1>
          <p className="text-white/80 max-w-xl mb-6">
            Connect agricultural residues with mushroom farms, coir industries, biogas plants, and compost manufacturers.
            AI-powered matching for maximum value recovery.
          </p>
          <div className="flex gap-3">
            <Link href="/sell?type=waste" className="bg-white text-amber-700 font-bold px-6 py-2.5 rounded-xl hover:bg-amber-50 transition-all">
              List Your Waste
            </Link>
            <Link href="/ai-assistant" className="border-2 border-white text-white font-bold px-6 py-2.5 rounded-xl hover:bg-white/10 transition-all">
              🤖 AI Match Engine
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* How it works */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: "📸", title: "List Waste", desc: "Upload photos and details of your agricultural residue" },
            { icon: "🤖", title: "AI Matches", desc: "Our AI finds potential buyers and applications for your waste" },
            { icon: "💬", title: "Connect", desc: "Chat with verified buyers and negotiate price" },
            { icon: "💰", title: "Earn", desc: "Convert waste into income and support circular economy" },
          ].map((step) => (
            <div key={step.title} className="bg-white rounded-2xl p-4 border border-gray-100 text-center">
              <div className="text-3xl mb-2">{step.icon}</div>
              <p className="font-bold text-gray-900 text-sm mb-1">{step.title}</p>
              <p className="text-xs text-gray-500">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by waste type or location..."
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-amber-500"
            />
          </div>
          <Link
            href="/sell?type=waste"
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-6 py-2.5 rounded-xl transition-all whitespace-nowrap"
          >
            + List Your Waste
          </Link>
        </div>

        {/* Type Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
          {WASTE_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setActiveType(type)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeType === type
                  ? "bg-amber-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-amber-400"
              }`}
            >
              {WASTE_ICONS[type] || "♻️"} {type}
            </button>
          ))}
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 animate-pulse">
                <div className="aspect-video bg-gray-200 rounded-xl mb-3" />
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((listing) => (
              <div key={listing.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden product-card">
                <div className="aspect-video bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center relative">
                  {listing.images?.[0] ? (
                    <img src={listing.images[0]} alt={listing.wasteType} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-6xl">{WASTE_ICONS[listing.wasteType] || "♻️"}</span>
                  )}
                  <div className="absolute top-2 left-2">
                    <span className="bg-amber-600 text-white text-xs px-2 py-1 rounded-full font-semibold">
                      {listing.wasteType}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-gray-900">{listing.wasteType}</h3>
                      {listing.sellerName && (
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          {listing.sellerName}
                          {listing.sellerVerified && <span className="text-green-600">✓</span>}
                        </p>
                      )}
                    </div>
                    {listing.condition && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full capitalize">
                        {listing.condition}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-bold text-lg text-gray-900">
                        {parseFloat(listing.quantity).toLocaleString("en-IN")} {listing.unit || "kg"}
                      </p>
                      {listing.pricePerUnit && parseFloat(listing.pricePerUnit) > 0 && (
                        <p className="text-green-700 text-sm font-semibold">
                          ₹{listing.pricePerUnit}/{listing.unit || "kg"}
                        </p>
                      )}
                    </div>
                    {listing.city && (
                      <p className="text-xs text-gray-500">📍 {listing.city}</p>
                    )}
                  </div>

                  {listing.possibleUses && listing.possibleUses.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-gray-500 mb-1">Possible uses:</p>
                      <div className="flex flex-wrap gap-1">
                        {listing.possibleUses.slice(0, 3).map((use) => (
                          <span key={use} className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                            {use}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {listing.description && (
                    <p className="text-xs text-gray-600 line-clamp-2 mb-3">{listing.description}</p>
                  )}

                  <div className="flex gap-2">
                    <Link
                      href="/ai-assistant"
                      className="flex-1 bg-amber-100 hover:bg-amber-200 text-amber-700 font-semibold py-2 rounded-xl text-xs text-center transition-all"
                    >
                      🤖 AI Match
                    </Link>
                    <Link
                      href={`/messages?seller=${listing.sellerId}`}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-xl text-xs text-center transition-all"
                    >
                      Contact Seller
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">♻️</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No waste listings found</h3>
            <p className="text-gray-500 mb-4">Be the first to list agricultural waste in your area</p>
            <Link href="/sell?type=waste" className="bg-amber-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-amber-700">
              List Your Waste →
            </Link>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

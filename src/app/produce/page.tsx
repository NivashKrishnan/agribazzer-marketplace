"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface ProduceListing {
  id: number;
  cropName: string;
  variety?: string | null;
  quantity: string;
  unit?: string | null;
  pricePerUnit: string;
  grade?: string | null;
  harvestDate?: string | null;
  availableDate?: string | null;
  description?: string | null;
  images?: string[];
  location?: string | null;
  city?: string | null;
  createdAt: string;
  sellerName?: string | null;
  sellerId?: number | null;
  sellerVerified?: boolean | null;
  sellerRating?: string | null;
}

const CROP_ICONS: Record<string, string> = {
  tomato: "🍅", banana: "🍌", coconut: "🥥", paddy: "🌾", rice: "🌾",
  chilli: "🌶️", onion: "🧅", groundnut: "🥜", maize: "🌽", turmeric: "🌿",
  "bitter gourd": "🥒", bean: "🫘", mango: "🥭", potato: "🥔",
};

function getCropIcon(name: string) {
  const lower = name.toLowerCase();
  for (const [key, icon] of Object.entries(CROP_ICONS)) {
    if (lower.includes(key)) return icon;
  }
  return "🌾";
}

export default function ProducePage() {
  const [listings, setListings] = useState<ProduceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => { loadListings(); }, []);

  async function loadListings() {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    params.set("limit", "20");
    const res = await fetch(`/api/produce?${params}`);
    const data = await res.json();
    setListings(data.listings || []);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-br from-green-700 to-emerald-600 text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-black mb-2">🌾 Fresh Farm Produce</h1>
          <p className="text-white/80 mb-6 max-w-xl">
            Buy directly from verified farmers. Fresh vegetables, fruits, grains and spices 
            straight from Tamil Nadu, Karnataka, Punjab and across India.
          </p>
          <div className="flex gap-3">
            <Link href="/sell?type=produce" className="bg-white text-green-700 font-bold px-6 py-2.5 rounded-xl hover:bg-green-50">
              Sell Your Harvest
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search */}
        <div className="flex gap-3 mb-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crops, vegetables, fruits..."
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-green-500"
            onKeyDown={(e) => e.key === "Enter" && loadListings()}
          />
          <button onClick={loadListings} className="bg-green-600 text-white px-5 rounded-xl hover:bg-green-700 font-semibold">
            Search
          </button>
          <Link href="/sell?type=produce" className="bg-emerald-600 text-white font-bold px-5 py-2.5 rounded-xl hover:bg-emerald-700 whitespace-nowrap">
            + List Produce
          </Link>
        </div>

        {/* Grade legend */}
        <div className="flex gap-3 mb-6 text-xs">
          {[
            { grade: "A", color: "bg-green-100 text-green-700", desc: "Premium quality" },
            { grade: "B", color: "bg-blue-100 text-blue-700", desc: "Good quality" },
            { grade: "C", color: "bg-gray-100 text-gray-600", desc: "Standard quality" },
          ].map((g) => (
            <span key={g.grade} className={`${g.color} px-3 py-1 rounded-full font-semibold`}>
              Grade {g.grade} — {g.desc}
            </span>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 animate-pulse">
                <div className="h-32 bg-gray-200 rounded-xl mb-3" />
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : listings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((listing) => (
              <div key={listing.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden product-card">
                <div className="aspect-video bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center relative overflow-hidden">
                  {listing.images?.[0] ? (
                    <img src={listing.images[0]} alt={listing.cropName} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-7xl">{getCropIcon(listing.cropName)}</span>
                  )}
                  <div className="absolute top-2 left-2 flex gap-1">
                    {listing.grade && (
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${listing.grade === "A" ? "bg-green-600 text-white" : listing.grade === "B" ? "bg-blue-600 text-white" : "bg-gray-600 text-white"}`}>
                        Grade {listing.grade}
                      </span>
                    )}
                  </div>
                  {listing.harvestDate && (
                    <div className="absolute bottom-2 right-2 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 text-xs text-gray-700">
                      🌱 Harvested {new Date(listing.harvestDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">{listing.cropName}</h3>
                      {listing.variety && <p className="text-xs text-gray-500">{listing.variety}</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-black text-xl text-green-700">
                        ₹{listing.pricePerUnit}
                        <span className="text-sm font-normal text-gray-500">/{listing.unit || "kg"}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm mb-3">
                    <span className="text-gray-600 font-medium">
                      {parseFloat(listing.quantity).toLocaleString("en-IN")} {listing.unit || "kg"} available
                    </span>
                    {listing.city && <span className="text-gray-500 text-xs">📍 {listing.city}</span>}
                  </div>

                  {/* Seller info */}
                  <div className="flex items-center justify-between mb-3 py-2 border-t border-gray-100">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center text-xs text-green-700 font-bold">
                        {listing.sellerName?.[0] || "F"}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-700">{listing.sellerName || "Farmer"}</p>
                        {listing.sellerVerified && (
                          <p className="text-xs text-green-600">✓ Verified Farmer</p>
                        )}
                      </div>
                    </div>
                    {listing.sellerRating && parseFloat(String(listing.sellerRating)) > 0 && (
                      <span className="text-xs text-amber-500">⭐ {parseFloat(String(listing.sellerRating)).toFixed(1)}</span>
                    )}
                  </div>

                  {listing.description && (
                    <p className="text-xs text-gray-600 line-clamp-2 mb-3">{listing.description}</p>
                  )}

                  <div className="flex gap-2">
                    <Link
                      href={`/messages?seller=${listing.sellerId}`}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-xl text-sm text-center transition-all"
                    >
                      Contact Farmer
                    </Link>
                    <button className="flex-1 bg-amber-100 hover:bg-amber-200 text-amber-700 font-semibold py-2 rounded-xl text-sm transition-all">
                      Make Offer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🌾</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No produce listings found</h3>
            <Link href="/sell?type=produce" className="bg-green-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-green-700 mt-4 inline-block">
              List Your Produce
            </Link>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

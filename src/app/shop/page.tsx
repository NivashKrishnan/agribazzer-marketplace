"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";

interface Product {
  id: number;
  name: string;
  price: string;
  mrp?: string | null;
  images?: string[];
  rating?: string | null;
  totalReviews?: number | null;
  city?: string | null;
  sellerName?: string | null;
  isOrganic?: boolean | null;
  stock?: number | null;
  unit?: string | null;
  listingType?: string | null;
  isFeatured?: boolean | null;
}

const CATEGORIES = [
  { name: "All", slug: "" },
  { name: "Seeds & Plants", slug: "seeds-plants" },
  { name: "Fertilizers", slug: "fertilizers" },
  { name: "Farm Equipment", slug: "farm-equipment" },
  { name: "Fresh Produce", slug: "fresh-produce" },
  { name: "Agri Waste", slug: "agri-waste" },
  { name: "Services", slug: "agri-services" },
  { name: "Irrigation", slug: "irrigation" },
  { name: "Pesticides", slug: "pesticides" },
];

function ShopContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistItems, setWishlistItems] = useState<Set<number>>(new Set());

  // Filters
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [isOrganic, setIsOrganic] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    loadProducts();
  }, [category, sort, isOrganic]);

  useEffect(() => {
    const s = searchParams.get("search");
    if (s) setSearch(s);
    const c = searchParams.get("category");
    if (c) setCategory(c);
  }, [searchParams]);

  async function loadProducts() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort) params.set("sort", sort);
    if (isOrganic) params.set("isOrganic", "true");
    params.set("limit", "24");

    const res = await fetch(`/api/products?${params}`);
    const data = await res.json();
    setProducts(data.products || []);
    setLoading(false);
  }

  async function handleAddToCart(productId: number) {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity: 1 }),
    });
    if (res.ok) setCartCount((c) => c + 1);
    else window.location.href = "/login";
  }

  async function handleWishlist(productId: number) {
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) {
      setWishlistItems((prev) => {
        const next = new Set(prev);
        if (next.has(productId)) next.delete(productId);
        else next.add(productId);
        return next;
      });
    } else {
      window.location.href = "/login";
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar cartCount={cartCount} />

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {search ? `Results for "${search}"` : category ? CATEGORIES.find(c => c.slug === category)?.name || "Shop" : "All Products"}
            </h1>
            <p className="text-gray-500 text-sm">{products.length} products found</p>
          </div>
          <button
            onClick={() => setFilterOpen(!filterOpen)}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium text-gray-700 hover:border-green-400 transition-colors md:hidden"
          >
            ⚙️ Filters
          </button>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                category === cat.slug
                  ? "bg-green-600 text-white shadow-sm"
                  : "bg-white text-gray-600 hover:bg-green-50 border border-gray-200"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex gap-6">
          {/* Sidebar Filters - Desktop */}
          <aside className={`${filterOpen ? "block" : "hidden"} md:block w-full md:w-64 flex-shrink-0`}>
            <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-24 space-y-6">
              <h3 className="font-bold text-gray-900">Filters</h3>

              {/* Search */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Search</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500"
                    onKeyDown={(e) => e.key === "Enter" && loadProducts()}
                  />
                  <button
                    onClick={loadProducts}
                    className="bg-green-600 text-white px-3 rounded-lg hover:bg-green-700"
                  >
                    🔍
                  </button>
                </div>
              </div>

              {/* Price Range */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Price Range (₹)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="Min"
                    className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-green-500"
                  />
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max"
                    className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-green-500"
                  />
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {[["0", "100"], ["100", "500"], ["500", "2000"], ["2000", ""]].map(([min, max]) => (
                    <button
                      key={`${min}-${max}`}
                      onClick={() => { setMinPrice(min); setMaxPrice(max); }}
                      className="text-xs bg-gray-50 hover:bg-green-50 border border-gray-200 px-2 py-1 rounded-full text-gray-600 hover:text-green-700"
                    >
                      {min === "" ? "All" : max === "" ? `₹${min}+` : `₹${min}–${max}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Sort By</label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500"
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="popular">Most Popular</option>
                </select>
              </div>

              {/* Organic */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="organic"
                  checked={isOrganic}
                  onChange={(e) => setIsOrganic(e.target.checked)}
                  className="w-4 h-4 accent-green-600"
                />
                <label htmlFor="organic" className="text-sm text-gray-700">🌿 Organic Only</label>
              </div>

              <button
                onClick={loadProducts}
                className="w-full bg-green-600 text-white py-2 rounded-xl font-semibold hover:bg-green-700 transition-colors"
              >
                Apply Filters
              </button>

              <button
                onClick={() => {
                  setSearch("");
                  setCategory("");
                  setMinPrice("");
                  setMaxPrice("");
                  setSort("newest");
                  setIsOrganic(false);
                }}
                className="w-full bg-gray-100 text-gray-600 py-2 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
              >
                Clear All
              </button>
            </div>
          </aside>

          {/* Products Grid */}
          <main className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                    <div className="aspect-square bg-gray-200" />
                    <div className="p-3 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                      <div className="h-6 bg-gray-200 rounded w-1/3" />
                      <div className="h-8 bg-gray-200 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                    onWishlist={handleWishlist}
                    isWishlisted={wishlistItems.has(product.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-500 mb-4">Try adjusting your filters or search terms</p>
                <button
                  onClick={() => {
                    setSearch("");
                    setCategory("");
                    loadProducts();
                  }}
                  className="bg-green-600 text-white px-6 py-2 rounded-xl font-semibold hover:bg-green-700"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="text-green-700 text-xl">Loading shop...</div></div>}>
      <ShopContent />
    </Suspense>
  );
}

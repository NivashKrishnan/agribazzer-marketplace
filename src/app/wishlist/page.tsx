"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface WishlistItem {
  id: number;
  productId: number;
  productName?: string | null;
  productPrice?: string | null;
  productMrp?: string | null;
  productImages?: string[] | null;
  productRating?: string | null;
  productStock?: number | null;
  sellerName?: string | null;
  city?: string | null;
  addedAt?: string | null;
}

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/wishlist")
      .then((r) => {
        if (r.status === 401) { router.push("/login"); throw new Error(); }
        return r.json();
      })
      .then((d) => { setItems(d.wishlist || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  async function removeFromWishlist(itemId: number) {
    await fetch(`/api/wishlist?id=${itemId}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  }

  async function moveToCart(productId: number, itemId: number) {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity: 1 }),
    });
    if (res.ok) {
      removeFromWishlist(itemId);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar wishlistCount={items.length} />

      <div className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">❤️ My Wishlist ({items.length})</h1>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 animate-pulse">
                <div className="aspect-square bg-gray-200 rounded-xl mb-3" />
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/3" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🤍</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-500 mb-6">Save products you love to buy them later</p>
            <Link href="/shop" className="bg-green-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-green-700">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((item) => {
              const price = parseFloat(String(item.productPrice || 0));
              const mrp = item.productMrp ? parseFloat(String(item.productMrp)) : null;
              const discount = mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
              return (
                <div key={item.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden flex gap-4 p-4">
                  <Link href={`/product/${item.productId}`} className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                    {item.productImages?.[0] ? (
                      <img src={item.productImages[0]} alt={String(item.productName)} className="w-full h-full object-cover" />
                    ) : <div className="w-full h-full flex items-center justify-center text-2xl">🌱</div>}
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.productId}`}>
                      <h3 className="font-medium text-gray-900 text-sm line-clamp-2 hover:text-green-700">{item.productName}</h3>
                    </Link>
                    {item.sellerName && <p className="text-xs text-gray-500 mb-1">by {item.sellerName}</p>}
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-bold text-gray-900">₹{price.toLocaleString("en-IN")}</span>
                      {mrp && mrp > price && (
                        <span className="text-xs text-gray-400 line-through">₹{mrp.toLocaleString("en-IN")}</span>
                      )}
                      {discount > 0 && (
                        <span className="text-xs text-red-500 font-semibold">{discount}% off</span>
                      )}
                    </div>
                    <span className={`text-xs ${(item.productStock || 0) > 0 ? "text-green-600" : "text-red-500"}`}>
                      {(item.productStock || 0) > 0 ? "✓ In Stock" : "✗ Out of Stock"}
                    </span>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => moveToCart(item.productId, item.id)}
                        disabled={(item.productStock || 0) === 0}
                        className="flex-1 bg-green-600 text-white text-xs font-bold py-1.5 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-all"
                      >
                        Move to Cart
                      </button>
                      <button
                        onClick={() => removeFromWishlist(item.id)}
                        className="px-3 bg-red-50 text-red-500 text-xs font-semibold py-1.5 rounded-lg hover:bg-red-100 transition-all"
                      >
                        Remove
                      </button>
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

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface CartItem {
  id: number;
  quantity: number;
  productId: number;
  productName: string;
  productPrice: string;
  productMrp?: string | null;
  productImages?: string[];
  productUnit?: string | null;
  productStock?: number | null;
  sellerName?: string | null;
  sellerId?: number | null;
  city?: string | null;
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadCart();
  }, []);

  async function loadCart() {
    const res = await fetch("/api/cart");
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    const data = await res.json();
    setCartItems(data.cartItems || []);
    setLoading(false);
  }

  async function updateQuantity(cartItemId: number, quantity: number) {
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cartItemId, quantity }),
    });
    if (res.ok) loadCart();
  }

  async function removeItem(cartItemId: number) {
    await fetch(`/api/cart?id=${cartItemId}`, { method: "DELETE" });
    loadCart();
  }

  async function clearCart() {
    await fetch("/api/cart?clearAll=true", { method: "DELETE" });
    setCartItems([]);
  }

  const subtotal = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.productPrice) * item.quantity,
    0
  );
  const deliveryCharge = subtotal > 500 ? 0 : 49;
  const tax = subtotal * 0.05;
  const total = subtotal + deliveryCharge + tax;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 flex gap-4">
                <div className="w-24 h-24 bg-gray-200 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar cartCount={cartItems.length} />

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">🛒 My Cart</h1>
          {cartItems.length > 0 && (
            <button onClick={clearCart} className="text-sm text-red-600 hover:text-red-700">
              Clear all
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Add products from our marketplace to get started</p>
            <Link href="/shop" className="bg-green-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-green-700 transition-all">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {/* Group by seller */}
              {Array.from(new Set(cartItems.map((item) => item.sellerId))).map((sellerId) => {
                const sellerItems = cartItems.filter((i) => i.sellerId === sellerId);
                const sellerName = sellerItems[0]?.sellerName || "Unknown Seller";
                return (
                  <div key={String(sellerId)} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                    <div className="bg-green-50 px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-green-800">🏪 {sellerName}</p>
                    </div>
                    {sellerItems.map((item) => (
                      <div key={item.id} className="flex gap-4 p-4 border-b border-gray-50 last:border-0">
                        <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                          {item.productImages?.[0] ? (
                            <img src={item.productImages[0]} alt={item.productName} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl">🌱</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 text-sm line-clamp-2 mb-1">{item.productName}</h3>
                          {item.city && <p className="text-xs text-gray-500 mb-2">📍 {item.city}</p>}
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-lg text-gray-900">
                              ₹{(parseFloat(item.productPrice) * item.quantity).toLocaleString("en-IN")}
                            </span>
                            <span className="text-sm text-gray-500">
                              ₹{parseFloat(item.productPrice).toLocaleString("en-IN")} / {item.productUnit || "unit"}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end justify-between">
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            ✕
                          </button>
                          <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-sm"
                            >
                              −
                            </button>
                            <span className="px-3 py-1.5 text-sm font-semibold min-w-[2.5rem] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-sm"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}

              <div className="flex gap-3">
                <Link
                  href="/shop"
                  className="flex-1 bg-white border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl text-center hover:bg-gray-50 transition-all"
                >
                  ← Continue Shopping
                </Link>
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal ({cartItems.length} items)</span>
                    <span className="font-medium">₹{subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery Charge</span>
                    <span className={`font-medium ${deliveryCharge === 0 ? "text-green-600" : ""}`}>
                      {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
                    </span>
                  </div>
                  {deliveryCharge > 0 && (
                    <p className="text-xs text-green-600">Add ₹{(500 - subtotal).toFixed(2)} more for free delivery</p>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">GST (5%)</span>
                    <span className="font-medium">₹{tax.toFixed(2)}</span>
                  </div>
                  <hr className="border-gray-100" />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-green-700">₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <div className="bg-green-50 rounded-xl p-3 mb-4 text-xs text-green-700">
                  <p>🎉 You save ₹{(subtotal * 0.1).toFixed(0)} with AGRIBAZZER pricing vs. retail</p>
                </div>

                <Link
                  href="/checkout"
                  className="block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl text-center transition-all"
                >
                  Proceed to Checkout →
                </Link>

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                  <span>🔒</span>
                  <span>Secure checkout with encrypted payment</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

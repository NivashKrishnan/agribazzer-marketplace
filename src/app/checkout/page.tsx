"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

interface CartItem {
  id: number;
  quantity: number;
  productId: number;
  productName: string;
  productPrice: string;
  productImages?: string[];
  productUnit?: string | null;
  sellerName?: string | null;
}

interface Address {
  id: number;
  name: string;
  addressLine1: string;
  city: string;
  state: string;
  pincode: string;
  phone?: string | null;
}

const STEPS = ["Address", "Delivery", "Payment", "Review"];

export default function CheckoutPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [loading, setLoading] = useState(false);
  const [addingAddress, setAddingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: "", phone: "", addressLine1: "", addressLine2: "",
    city: "", state: "", pincode: "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/cart").then((r) => r.json()),
      fetch("/api/addresses").then((r) => r.json()),
    ]).then(([cartData, addrData]) => {
      if (cartData.error) { router.push("/login"); return; }
      setCartItems(cartData.cartItems || []);
      setAddresses(addrData.addresses || []);
      if (addrData.addresses?.length > 0) {
        setSelectedAddress(addrData.addresses[0].id);
      }
    });
  }, []);

  const subtotal = cartItems.reduce((s, i) => s + parseFloat(i.productPrice) * i.quantity, 0);
  const delivery = subtotal > 500 ? 0 : 49;
  const tax = subtotal * 0.05;
  const total = subtotal + delivery + tax;

  async function addAddress() {
    const res = await fetch("/api/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAddress),
    });
    if (res.ok) {
      const data = await res.json();
      setAddresses((prev) => [...prev, data.address]);
      setSelectedAddress(data.address.id);
      setAddingAddress(false);
      setNewAddress({ name: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "" });
    }
  }

  async function placeOrder() {
    setLoading(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        addressId: selectedAddress,
        paymentMethod,
        cartItems: cartItems.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          productImages: i.productImages,
          sellerId: null,
          quantity: i.quantity,
          productPrice: i.productPrice,
        })),
      }),
    });

    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      router.push(`/orders/${data.order.id}?success=true`);
    }
  }

  const selectedAddr = addresses.find((a) => a.id === selectedAddress);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${i <= step ? "bg-green-600 text-white" : "bg-gray-200 text-gray-500"}`}>
                {i < step ? "✓" : i + 1}
              </div>
              <span className={`ml-2 text-xs font-medium ${i <= step ? "text-green-700" : "text-gray-400"}`}>{s}</span>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-3 ${i < step ? "bg-green-600" : "bg-gray-200"}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4">
            {/* Step 0: Address */}
            {step === 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="font-bold text-gray-900 mb-4">Delivery Address</h2>

                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    onClick={() => setSelectedAddress(addr.id)}
                    className={`w-full text-left p-4 rounded-xl border-2 mb-3 transition-all ${selectedAddress === addr.id ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-green-300"}`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-sm text-gray-900">{addr.name}</p>
                        <p className="text-sm text-gray-600 mt-1">{addr.addressLine1}</p>
                        <p className="text-sm text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                        {addr.phone && <p className="text-xs text-gray-500 mt-1">📱 {addr.phone}</p>}
                      </div>
                      {selectedAddress === addr.id && <span className="text-green-600 text-lg">✓</span>}
                    </div>
                  </button>
                ))}

                {!addingAddress ? (
                  <button
                    onClick={() => setAddingAddress(true)}
                    className="w-full border-2 border-dashed border-gray-300 hover:border-green-400 rounded-xl p-4 text-gray-500 hover:text-green-700 text-sm font-medium transition-all"
                  >
                    + Add New Address
                  </button>
                ) : (
                  <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                    <h3 className="font-semibold text-gray-900 text-sm">New Address</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <input placeholder="Full Name" value={newAddress.name} onChange={(e) => setNewAddress(p => ({ ...p, name: e.target.value }))} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500" />
                      <input placeholder="Phone" value={newAddress.phone} onChange={(e) => setNewAddress(p => ({ ...p, phone: e.target.value }))} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500" />
                    </div>
                    <input placeholder="Address Line 1" value={newAddress.addressLine1} onChange={(e) => setNewAddress(p => ({ ...p, addressLine1: e.target.value }))} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500" />
                    <div className="grid grid-cols-3 gap-3">
                      <input placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress(p => ({ ...p, city: e.target.value }))} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500" />
                      <input placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress(p => ({ ...p, state: e.target.value }))} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500" />
                      <input placeholder="Pincode" value={newAddress.pincode} onChange={(e) => setNewAddress(p => ({ ...p, pincode: e.target.value }))} className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500" />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={addAddress} className="flex-1 bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700">Save Address</button>
                      <button onClick={() => setAddingAddress(false)} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-semibold hover:bg-gray-200">Cancel</button>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => addresses.length > 0 && setStep(1)}
                  disabled={!selectedAddress}
                  className="w-full mt-4 bg-green-600 text-white font-bold py-3 rounded-xl hover:bg-green-700 disabled:opacity-50 transition-all"
                >
                  Continue to Delivery →
                </button>
              </div>
            )}

            {/* Step 1: Delivery */}
            {step === 1 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="font-bold text-gray-900 mb-4">Delivery Options</h2>
                {[
                  { id: "standard", label: "Standard Delivery", time: "3-5 business days", price: delivery === 0 ? "FREE" : `₹${delivery}`, icon: "🚚" },
                  { id: "express", label: "Express Delivery", time: "1-2 business days", price: "₹99", icon: "⚡" },
                ].map((opt) => (
                  <div key={opt.id} className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-xl mb-3 cursor-pointer hover:border-green-300">
                    <input type="radio" name="delivery" defaultChecked={opt.id === "standard"} />
                    <span className="text-2xl">{opt.icon}</span>
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-900">{opt.label}</p>
                      <p className="text-xs text-gray-500">{opt.time}</p>
                    </div>
                    <span className={`font-bold text-sm ${opt.price === "FREE" ? "text-green-600" : "text-gray-900"}`}>
                      {opt.price}
                    </span>
                  </div>
                ))}
                <div className="flex gap-3 mt-4">
                  <button onClick={() => setStep(0)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold">← Back</button>
                  <button onClick={() => setStep(2)} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold">Continue →</button>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="font-bold text-gray-900 mb-4">Payment Method</h2>
                {[
                  { id: "upi", label: "UPI Payment", icon: "📱", desc: "Pay with Google Pay, PhonePe, Paytm" },
                  { id: "card", label: "Credit / Debit Card", icon: "💳", desc: "Visa, Mastercard, RuPay" },
                  { id: "netbanking", label: "Net Banking", icon: "🏦", desc: "All major banks supported" },
                  { id: "cod", label: "Cash on Delivery", icon: "💵", desc: "Pay when you receive" },
                ].map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`w-full flex items-center gap-4 p-4 border-2 rounded-xl mb-3 transition-all text-left ${paymentMethod === method.id ? "border-green-500 bg-green-50" : "border-gray-200 hover:border-green-300"}`}
                  >
                    <span className="text-2xl">{method.icon}</span>
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-900">{method.label}</p>
                      <p className="text-xs text-gray-500">{method.desc}</p>
                    </div>
                    {paymentMethod === method.id && <span className="text-green-600">✓</span>}
                  </button>
                ))}

                {paymentMethod === "upi" && (
                  <div className="mt-3 p-4 bg-blue-50 rounded-xl">
                    <label className="text-sm font-medium text-gray-700 block mb-2">UPI ID</label>
                    <input
                      type="text"
                      placeholder="yourname@upi"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">Demo: No real payment will be charged</p>
                  </div>
                )}

                {paymentMethod === "card" && (
                  <div className="mt-3 p-4 bg-blue-50 rounded-xl space-y-2">
                    <input placeholder="Card Number" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500" />
                    <div className="grid grid-cols-2 gap-2">
                      <input placeholder="MM/YY" className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500" />
                      <input placeholder="CVV" className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-green-500" />
                    </div>
                    <p className="text-xs text-gray-500">Demo: No real payment will be charged</p>
                  </div>
                )}

                <div className="flex gap-3 mt-4">
                  <button onClick={() => setStep(1)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold">← Back</button>
                  <button onClick={() => setStep(3)} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold">Review Order →</button>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h2 className="font-bold text-gray-900 mb-4">Review Your Order</h2>

                {selectedAddr && (
                  <div className="p-3 bg-gray-50 rounded-xl mb-4">
                    <p className="text-xs text-gray-500 font-medium uppercase mb-1">Delivering to</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedAddr.name}</p>
                    <p className="text-sm text-gray-600">{selectedAddr.addressLine1}, {selectedAddr.city}, {selectedAddr.state} - {selectedAddr.pincode}</p>
                  </div>
                )}

                <div className="p-3 bg-gray-50 rounded-xl mb-4">
                  <p className="text-xs text-gray-500 font-medium uppercase mb-1">Payment</p>
                  <p className="text-sm font-semibold capitalize text-gray-900">
                    {paymentMethod === "cod" ? "Cash on Delivery" : paymentMethod === "upi" ? "UPI" : paymentMethod === "card" ? "Card" : "Net Banking"}
                  </p>
                </div>

                <div className="space-y-2 mb-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex gap-3 items-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.productImages?.[0] ? (
                          <img src={item.productImages[0]} alt="" className="w-full h-full object-cover" />
                        ) : <div className="w-full h-full flex items-center justify-center">🌱</div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 line-clamp-1">{item.productName}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-sm font-bold text-gray-900">
                        ₹{(parseFloat(item.productPrice) * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(2)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold">← Back</button>
                  <button
                    onClick={placeOrder}
                    disabled={loading}
                    className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 disabled:opacity-60"
                  >
                    {loading ? "Placing Order..." : "🎉 Place Order"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-3">Order Summary</h3>
              <div className="space-y-2 text-sm mb-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between text-gray-600">
                    <span className="line-clamp-1 flex-1 mr-2">{item.productName} ×{item.quantity}</span>
                    <span>₹{(parseFloat(item.productPrice) * item.quantity).toFixed(0)}</span>
                  </div>
                ))}
                <hr className="border-gray-100 my-2" />
                <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Delivery</span><span className={delivery === 0 ? "text-green-600" : ""}>{delivery === 0 ? "FREE" : `₹${delivery}`}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">GST (5%)</span><span>₹{tax.toFixed(2)}</span></div>
                <hr className="border-gray-100" />
                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span className="text-green-700">₹{total.toFixed(2)}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <span>🔒</span> 100% Secure Payment
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

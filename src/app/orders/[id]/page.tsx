"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface Order {
  id: number;
  orderNumber: string;
  status: string;
  total: string;
  subtotal: string;
  deliveryCharge: string;
  tax: string;
  discount: string;
  createdAt: string;
  estimatedDelivery?: string | null;
  paymentMethod?: string | null;
  paymentStatus?: string | null;
  items: Array<{
    id: number;
    productName: string;
    productImage?: string | null;
    quantity: number;
    priceAtTime: string;
    total: string;
  }>;
  address?: {
    name: string;
    addressLine1: string;
    city: string;
    state: string;
    pincode: string;
    phone?: string | null;
  } | null;
}

const TRACKING_STEPS = [
  { key: "pending", label: "Order Placed", icon: "📋" },
  { key: "confirmed", label: "Confirmed", icon: "✅" },
  { key: "packed", label: "Packed", icon: "📦" },
  { key: "shipped", label: "Shipped", icon: "🚚" },
  { key: "out_for_delivery", label: "Out for Delivery", icon: "🛵" },
  { key: "delivered", label: "Delivered", icon: "🎉" },
];

const STATUS_ORDER = ["pending", "confirmed", "packed", "shipped", "out_for_delivery", "delivered"];

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSuccess = searchParams.get("success") === "true";
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => {
        if (r.status === 401) { router.push("/login"); throw new Error("Unauthorized"); }
        return r.json();
      })
      .then((data) => {
        setOrder(data.order);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-8 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6" />
          <div className="bg-white rounded-2xl p-6 space-y-4">
            <div className="h-4 bg-gray-200 rounded w-2/3" />
            <div className="h-20 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Order not found</h2>
          <Link href="/orders" className="text-green-700 hover:underline">← My Orders</Link>
        </div>
      </div>
    );
  }

  const currentStepIndex = STATUS_ORDER.indexOf(order.status);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {isSuccess && (
        <div className="bg-green-600 text-white text-center py-4">
          <div className="text-2xl mb-1">🎉</div>
          <p className="font-bold">Order Placed Successfully!</p>
          <p className="text-sm text-white/80">Order ID: {order.orderNumber}</p>
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Order #{order.orderNumber}</h1>
            <p className="text-sm text-gray-500">
              Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>
          <Link href="/orders" className="text-green-700 text-sm font-medium hover:text-green-800">
            ← All Orders
          </Link>
        </div>

        {/* Tracking */}
        {order.status !== "cancelled" && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-4">
            <h2 className="font-bold text-gray-900 mb-4">📍 Order Tracking</h2>
            <div className="space-y-0">
              {TRACKING_STEPS.map((step, index) => {
                const isDone = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                const isLast = index === TRACKING_STEPS.length - 1;
                return (
                  <div key={step.key} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-colors ${isDone ? "bg-green-600 text-white" : "bg-gray-100 text-gray-400"} ${isCurrent ? "ring-4 ring-green-200" : ""}`}>
                        {isDone ? step.icon : "○"}
                      </div>
                      {!isLast && (
                        <div className={`w-0.5 h-8 transition-colors ${index < currentStepIndex ? "bg-green-600" : "bg-gray-200"}`} />
                      )}
                    </div>
                    <div className="flex-1 pb-6">
                      <p className={`font-semibold text-sm ${isDone ? "text-gray-900" : "text-gray-400"}`}>
                        {step.label}
                        {isCurrent && <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Current</span>}
                      </p>
                      {isCurrent && order.estimatedDelivery && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          Est. delivery: {new Date(order.estimatedDelivery).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Items */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-4">
          <h2 className="font-bold text-gray-900 mb-4">Order Items</h2>
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
              <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                {item.productImage ? (
                  <img src={item.productImage} alt="" className="w-full h-full object-cover" />
                ) : <div className="w-full h-full flex items-center justify-center text-xl">🌱</div>}
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm text-gray-900">{item.productName}</p>
                <p className="text-xs text-gray-500">Qty: {item.quantity} × ₹{parseFloat(item.priceAtTime).toLocaleString("en-IN")}</p>
              </div>
              <span className="font-bold text-gray-900 text-sm">₹{parseFloat(item.total).toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>

        {/* Price Breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-4">
          <h2 className="font-bold text-gray-900 mb-4">Price Breakdown</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{parseFloat(order.subtotal).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery</span>
              <span className={parseFloat(order.deliveryCharge) === 0 ? "text-green-600" : ""}>
                {parseFloat(order.deliveryCharge) === 0 ? "FREE" : `₹${order.deliveryCharge}`}
              </span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>GST</span>
              <span>₹{parseFloat(order.tax).toFixed(2)}</span>
            </div>
            <hr className="border-gray-100" />
            <div className="flex justify-between font-bold text-base">
              <span>Total</span>
              <span className="text-green-700">₹{parseFloat(order.total).toLocaleString("en-IN")}</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>Payment: {order.paymentMethod?.toUpperCase() || "N/A"}</span>
            <span className={`font-semibold ${order.paymentStatus === "paid" ? "text-green-600" : "text-yellow-600"}`}>
              {order.paymentStatus === "paid" ? "✓ Paid" : "⏳ " + (order.paymentStatus || "pending")}
            </span>
          </div>
        </div>

        {/* Delivery Address */}
        {order.address && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-4">
            <h2 className="font-bold text-gray-900 mb-3">Delivery Address</h2>
            <p className="font-semibold text-sm text-gray-900">{order.address.name}</p>
            <p className="text-sm text-gray-600">{order.address.addressLine1}</p>
            <p className="text-sm text-gray-600">{order.address.city}, {order.address.state} - {order.address.pincode}</p>
            {order.address.phone && <p className="text-sm text-gray-500 mt-1">📱 {order.address.phone}</p>}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <Link href="/shop" className="flex-1 bg-green-600 text-white font-bold py-3 rounded-xl text-center hover:bg-green-700">
            Continue Shopping
          </Link>
          {order.status === "delivered" && (
            <Link href={`/review?orderId=${order.id}`} className="flex-1 bg-amber-500 text-white font-bold py-3 rounded-xl text-center hover:bg-amber-600">
              Write Review ⭐
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

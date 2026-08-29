"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Product {
  id: number;
  name: string;
  description?: string | null;
  shortDescription?: string | null;
  price: string;
  mrp?: string | null;
  unit?: string | null;
  minOrderQty?: number | null;
  maxOrderQty?: number | null;
  stock?: number | null;
  images?: string[];
  listingType?: string | null;
  isOrganic?: boolean | null;
  location?: string | null;
  city?: string | null;
  state?: string | null;
  rating?: string | null;
  totalReviews?: number | null;
  totalSold?: number | null;
  specifications?: Record<string, string> | null;
  tags?: string[] | null;
  isFeatured?: boolean | null;
  sellerId?: number | null;
  sellerStoreName?: string | null;
  sellerRating?: string | null;
  sellerTotalOrders?: number | null;
  sellerVerified?: boolean | null;
  sellerCity?: string | null;
  sellerUserId?: number | null;
}

interface Review {
  id: number;
  rating: number;
  title?: string | null;
  comment?: string | null;
  isVerifiedPurchase?: boolean | null;
  createdAt?: string | null;
  userName?: string | null;
}

export default function ProductPage() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingCart, setAddingCart] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [notification, setNotification] = useState("");

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setProduct(data.product);
        setReviews(data.reviews || []);
        setLoading(false);
      });
  }, [id]);

  function showNotif(msg: string) {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3000);
  }

  async function handleAddToCart() {
    setAddingCart(true);
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product?.id, quantity }),
    });
    setAddingCart(false);
    if (res.ok) {
      showNotif("✓ Added to cart!");
    } else {
      router.push("/login");
    }
  }

  async function handleBuyNow() {
    await handleAddToCart();
    router.push("/cart");
  }

  async function handleWishlist() {
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product?.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setWishlisted(!data.removed);
      showNotif(data.removed ? "Removed from wishlist" : "❤️ Added to wishlist!");
    } else {
      router.push("/login");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse grid md:grid-cols-2 gap-8">
            <div className="aspect-square bg-gray-200 rounded-2xl" />
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
              <div className="h-12 bg-gray-200 rounded w-1/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="text-6xl mb-4">😕</div>
          <h1 className="text-2xl font-bold mb-2">Product not found</h1>
          <Link href="/shop" className="text-green-700 hover:underline">← Back to Shop</Link>
        </div>
      </div>
    );
  }

  const price = parseFloat(product.price);
  const mrp = product.mrp ? parseFloat(product.mrp) : null;
  const discount = mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const rating = parseFloat(String(product.rating || 0));
  const images = product.images?.length ? product.images : [];

  const estimatedDelivery = new Date();
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 3);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Notification */}
      {notification && (
        <div className="fixed top-20 right-4 bg-green-600 text-white px-4 py-3 rounded-xl shadow-lg z-50 animate-fadeIn">
          {notification}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-green-700">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-green-700">Shop</Link>
          <span>/</span>
          <span className="text-gray-900 line-clamp-1">{product.name}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {/* Images */}
          <div>
            <div className="bg-white rounded-2xl overflow-hidden mb-3 aspect-square border border-gray-100">
              {images[selectedImage] ? (
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-8xl bg-gradient-to-br from-green-50 to-emerald-100">
                  {product.listingType === "produce" ? "🌾" : "🌱"}
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${i === selectedImage ? "border-green-500" : "border-gray-200"}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-3">
              {product.isFeatured && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-semibold">⭐ Featured</span>}
              {product.isOrganic && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">🌿 Certified Organic</span>}
              {discount > 0 && <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full font-semibold">{discount}% OFF</span>}
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-3">{product.name}</h1>

            {/* Rating */}
            {rating > 0 && (
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded-lg">
                  <span className="font-bold text-sm">{rating.toFixed(1)}</span>
                  <span className="text-sm">★</span>
                </div>
                <span className="text-gray-500 text-sm">{product.totalReviews} ratings</span>
                {product.totalSold && product.totalSold > 0 && (
                  <span className="text-gray-500 text-sm">• {product.totalSold} sold</span>
                )}
              </div>
            )}

            {/* Price */}
            <div className="bg-green-50 rounded-xl p-4 mb-4">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-black text-gray-900">₹{price.toLocaleString("en-IN")}</span>
                {mrp && mrp > price && (
                  <span className="text-lg text-gray-400 line-through">₹{mrp.toLocaleString("en-IN")}</span>
                )}
                {product.unit && <span className="text-gray-500">/{product.unit}</span>}
              </div>
              {discount > 0 && (
                <p className="text-green-700 font-semibold text-sm mt-1">
                  You save ₹{(mrp! - price).toLocaleString("en-IN")} ({discount}% off)
                </p>
              )}
            </div>

            {/* Stock & Location */}
            <div className="flex flex-wrap gap-3 mb-4 text-sm">
              <span className={`flex items-center gap-1 ${(product.stock || 0) > 0 ? "text-green-600" : "text-red-500"}`}>
                {(product.stock || 0) > 0 ? "✓ In Stock" : "✗ Out of Stock"}
                {(product.stock || 0) > 0 && <span className="text-gray-500">({product.stock} {product.unit})</span>}
              </span>
              {product.city && (
                <span className="text-gray-500">📍 {product.city}{product.state ? `, ${product.state}` : ""}</span>
              )}
            </div>

            {/* Delivery */}
            <div className="bg-blue-50 rounded-xl p-3 mb-4 text-sm">
              <p className="text-blue-800">
                🚚 <strong>Free delivery</strong> on orders above ₹500 • Estimated delivery by{" "}
                <strong>{estimatedDelivery.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</strong>
              </p>
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-4">
              <span className="text-sm font-medium text-gray-700">Quantity:</span>
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold transition-colors"
                >
                  −
                </button>
                <span className="px-4 py-2 font-semibold min-w-[3rem] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-2 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold transition-colors"
                >
                  +
                </button>
              </div>
              {product.unit && <span className="text-gray-500 text-sm">{product.unit}</span>}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mb-4">
              <button
                onClick={handleAddToCart}
                disabled={addingCart || product.stock === 0}
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50"
              >
                {addingCart ? "Adding..." : "🛒 Add to Cart"}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50"
              >
                ⚡ Buy Now
              </button>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleWishlist}
                className={`flex-1 py-2.5 rounded-xl border-2 font-semibold transition-all text-sm ${wishlisted ? "border-red-300 bg-red-50 text-red-600" : "border-gray-200 text-gray-700 hover:border-green-300 hover:text-green-700"}`}
              >
                {wishlisted ? "❤️ Wishlisted" : "🤍 Add to Wishlist"}
              </button>
              <Link
                href={`/messages?seller=${product.sellerUserId}`}
                className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-gray-700 hover:border-green-300 hover:text-green-700 font-semibold transition-all text-sm text-center"
              >
                💬 Chat with Seller
              </Link>
            </div>

            {/* Seller Info */}
            {product.sellerStoreName && (
              <div className="mt-4 p-4 bg-white rounded-xl border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900 flex items-center gap-2">
                      {product.sellerStoreName}
                      {product.sellerVerified && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">✓ Verified</span>}
                    </p>
                    <p className="text-sm text-gray-500">📍 {product.sellerCity}</p>
                    {product.sellerRating && parseFloat(String(product.sellerRating)) > 0 && (
                      <p className="text-sm text-amber-600">⭐ {parseFloat(String(product.sellerRating)).toFixed(1)} rating • {product.sellerTotalOrders} orders</p>
                    )}
                  </div>
                  <Link href={`/seller/${product.sellerId}`} className="text-green-700 font-semibold text-sm hover:text-green-800">
                    View Store →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Description & Specs */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Product Description</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {product.description || product.shortDescription || "No description available."}
              </p>

              {product.tags && product.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6 mt-4">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Specifications</h2>
                <table className="w-full text-sm">
                  <tbody>
                    {Object.entries(product.specifications).map(([key, val], i) => (
                      <tr key={key} className={i % 2 === 0 ? "bg-gray-50" : ""}>
                        <td className="py-2 px-3 font-medium text-gray-700 w-1/3">{key}</td>
                        <td className="py-2 px-3 text-gray-600">{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div>
            {/* Returns */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-4">
              <h3 className="font-bold text-gray-900 mb-3">Return Policy</h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex gap-2"><span className="text-green-600">✓</span> 7-day return for seeds</li>
                <li className="flex gap-2"><span className="text-green-600">✓</span> Damaged goods replacement</li>
                <li className="flex gap-2"><span className="text-green-600">✓</span> Quality guarantee on equipment</li>
                <li className="flex gap-2"><span className="text-amber-500">⚠</span> Fresh produce is non-returnable</li>
              </ul>
            </div>

            {/* Safety notice */}
            {product.listingType === "product" && (
              <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 text-xs text-amber-800">
                <p className="font-semibold mb-1">⚠️ Agriculture Input Safety</p>
                <p>Always read product labels. For regulated crop inputs, consult a certified agronomist. Follow local agricultural guidelines.</p>
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-6">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-700 font-bold text-sm">
                      {review.userName?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-900">{review.userName || "Anonymous"}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span key={s} className={`text-xs ${s <= review.rating ? "text-amber-400" : "text-gray-200"}`}>★</span>
                          ))}
                        </div>
                        {review.isVerifiedPurchase && (
                          <span className="text-xs text-green-600">✓ Verified Purchase</span>
                        )}
                      </div>
                    </div>
                    <span className="ml-auto text-xs text-gray-400">
                      {review.createdAt ? new Date(review.createdAt).toLocaleDateString("en-IN") : ""}
                    </span>
                  </div>
                  {review.title && <p className="font-semibold text-sm text-gray-900 mb-1">{review.title}</p>}
                  {review.comment && <p className="text-sm text-gray-600">{review.comment}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm text-center py-8">No reviews yet. Be the first to review!</p>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

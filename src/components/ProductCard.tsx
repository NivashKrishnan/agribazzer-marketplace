"use client";

import Link from "next/link";
import { useState } from "react";

interface Product {
  id: number;
  name: string;
  price: string | number;
  mrp?: string | number | null;
  images?: string[];
  rating?: string | number | null;
  totalReviews?: number | null;
  city?: string | null;
  sellerName?: string | null;
  isOrganic?: boolean | null;
  stock?: number | null;
  unit?: string | null;
  listingType?: string | null;
  isFeatured?: boolean | null;
}

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: number) => void;
  onWishlist?: (productId: number) => void;
  isWishlisted?: boolean;
}

export default function ProductCard({
  product,
  onAddToCart,
  onWishlist,
  isWishlisted = false,
}: ProductCardProps) {
  const [adding, setAdding] = useState(false);
  const [wishlisted, setWishlisted] = useState(isWishlisted);
  const [imageError, setImageError] = useState(false);

  const price = parseFloat(String(product.price));
  const mrp = product.mrp ? parseFloat(String(product.mrp)) : null;
  const discount = mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const rating = parseFloat(String(product.rating || 0));
  const image = !imageError && product.images?.[0] ? product.images[0] : null;

  const handleAddToCart = async () => {
    if (!onAddToCart) return;
    setAdding(true);
    await onAddToCart(product.id);
    setAdding(false);
  };

  const handleWishlist = () => {
    setWishlisted(!wishlisted);
    onWishlist?.(product.id);
  };

  const listingBadge = () => {
    switch (product.listingType) {
      case "produce": return { label: "🌾 Fresh", color: "bg-green-100 text-green-700" };
      case "waste": return { label: "♻️ Waste", color: "bg-amber-100 text-amber-700" };
      case "service": return { label: "🛠️ Service", color: "bg-blue-100 text-blue-700" };
      case "equipment": return { label: "🚜 Equipment", color: "bg-purple-100 text-purple-700" };
      default: return null;
    }
  };

  const badge = listingBadge();

  return (
    <div className="product-card bg-white rounded-2xl border border-gray-100 overflow-hidden group">
      {/* Image */}
      <div className="relative bg-gray-50 aspect-square overflow-hidden">
        <Link href={`/product/${product.id}`}>
          {image ? (
            <img
              src={image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl bg-gradient-to-br from-green-50 to-green-100">
              {product.listingType === "produce" ? "🌾" :
               product.listingType === "waste" ? "♻️" :
               product.listingType === "service" ? "🛠️" : "🌱"}
            </div>
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isFeatured && (
            <span className="text-xs bg-amber-500 text-white px-2 py-0.5 rounded-full font-semibold">
              ⭐ Featured
            </span>
          )}
          {product.isOrganic && (
            <span className="badge-organic">🌿 Organic</span>
          )}
          {badge && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.color}`}>
              {badge.label}
            </span>
          )}
          {discount > 0 && (
            <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full font-semibold">
              -{discount}%
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          onClick={handleWishlist}
          className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full shadow flex items-center justify-center hover:scale-110 transition-transform"
        >
          <span className={wishlisted ? "text-red-500" : "text-gray-400"}>
            {wishlisted ? "❤️" : "🤍"}
          </span>
        </button>
      </div>

      {/* Content */}
      <div className="p-3">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-medium text-gray-900 text-sm line-clamp-2 hover:text-green-700 transition-colors mb-1">
            {product.name}
          </h3>
        </Link>

        {product.sellerName && (
          <p className="text-xs text-gray-500 mb-1">by {product.sellerName}</p>
        )}

        {/* Rating */}
        {rating > 0 && (
          <div className="flex items-center gap-1 mb-1">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <span key={star} className={`text-xs ${star <= Math.round(rating) ? "star-filled" : "star-empty"}`}>
                  ★
                </span>
              ))}
            </div>
            <span className="text-xs text-gray-500">
              ({product.totalReviews || 0})
            </span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-baseline gap-2 mb-1">
          <span className="font-bold text-lg text-gray-900">
            ₹{price.toLocaleString("en-IN")}
          </span>
          {mrp && mrp > price && (
            <span className="text-xs text-gray-400 line-through">
              ₹{mrp.toLocaleString("en-IN")}
            </span>
          )}
          {product.unit && (
            <span className="text-xs text-gray-500">/{product.unit}</span>
          )}
        </div>

        {/* Location */}
        {product.city && (
          <p className="text-xs text-gray-500 mb-2">
            📍 {product.city}
          </p>
        )}

        {/* Stock */}
        {product.stock !== null && product.stock !== undefined && (
          <p className={`text-xs mb-2 ${product.stock > 0 ? "text-green-600" : "text-red-500"}`}>
            {product.stock > 0 ? `✓ In Stock (${product.stock} ${product.unit || "units"})` : "✗ Out of Stock"}
          </p>
        )}

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          disabled={adding || product.stock === 0}
          className={`w-full py-2 rounded-xl text-sm font-semibold transition-all ${
            product.stock === 0
              ? "bg-gray-100 text-gray-400 cursor-not-allowed"
              : adding
              ? "bg-green-100 text-green-700 cursor-wait"
              : "bg-green-600 hover:bg-green-700 text-white active:scale-95"
          }`}
        >
          {adding ? "Adding..." : product.stock === 0 ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}

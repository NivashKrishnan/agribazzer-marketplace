"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";

interface User {
  userId: number;
  email: string;
  role: string;
  name: string;
}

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

interface Stats {
  farmers: number;
  products: number;
  wasteReused: number;
  orders: number;
  sellers: number;
  services: number;
}

const CATEGORIES = [
  { icon: "🌱", name: "Seeds & Plants", slug: "seeds-plants", color: "from-green-400 to-green-600", desc: "All crop varieties" },
  { icon: "🧪", name: "Fertilizers & Crop Care", slug: "fertilizers", color: "from-blue-400 to-blue-600", desc: "Organic & chemical inputs" },
  { icon: "🚜", name: "Farm Equipment", slug: "farm-equipment", color: "from-orange-400 to-orange-600", desc: "Tools & machinery" },
  { icon: "🌾", name: "Fresh Produce", slug: "fresh-produce", color: "from-emerald-400 to-emerald-600", desc: "Straight from farms" },
  { icon: "♻️", name: "Agricultural Waste", slug: "agri-waste", color: "from-amber-400 to-amber-600", desc: "Turn waste into value" },
  { icon: "🛠️", name: "Agri Services", slug: "agri-services", color: "from-purple-400 to-purple-600", desc: "Expert farm services" },
  { icon: "💧", name: "Irrigation", slug: "irrigation", color: "from-cyan-400 to-cyan-600", desc: "Water solutions" },
  { icon: "🛡️", name: "Crop Protection", slug: "pesticides", color: "from-red-400 to-red-600", desc: "Safe & certified products" },
];

const HERO_SLIDES = [
  {
    title: "Everything Agriculture.",
    subtitle: "One Marketplace.",
    description: "Buy seeds, sell produce, trade waste, book services — all in one platform built for Indian farmers.",
    cta1: { label: "Shop Now", href: "/shop" },
    cta2: { label: "Sell Now", href: "/sell" },
    bg: "from-green-800 via-green-700 to-emerald-600",
  },
  {
    title: "Turn Farm Waste",
    subtitle: "Into Real Value.",
    description: "AI-powered waste matching connects farmers with mushroom units, compost plants, and biomass buyers.",
    cta1: { label: "Explore Waste Marketplace", href: "/waste" },
    cta2: { label: "Find Buyers", href: "/ai-assistant" },
    bg: "from-amber-700 via-amber-600 to-yellow-500",
  },
  {
    title: "Fresh Produce.",
    subtitle: "Direct from Farms.",
    description: "Buy directly from verified farmers. Better prices, fresher produce, stronger farm incomes.",
    cta1: { label: "Browse Produce", href: "/produce" },
    cta2: { label: "Sell Your Harvest", href: "/sell?type=produce" },
    bg: "from-teal-700 via-teal-600 to-green-500",
  },
];

export default function HomeClient({ user }: { user: User | null }) {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [heroSlide, setHeroSlide] = useState(0);
  const [cartItems, setCartItems] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadData();
    if (user) loadCart();
    const timer = setInterval(() => setHeroSlide((s) => (s + 1) % HERO_SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, [user]);

  async function loadData() {
    const [prodRes, statsRes] = await Promise.all([
      fetch("/api/products?featured=true&limit=8").then((r) => r.json()),
      fetch("/api/stats").then((r) => r.json()),
    ]);
    if (prodRes.products) setFeaturedProducts(prodRes.products);
    if (statsRes.farmers !== undefined) setStats(statsRes);
  }

  async function loadCart() {
    const res = await fetch("/api/cart");
    if (res.ok) {
      const data = await res.json();
      setCartCount(data.cartItems?.length || 0);
    }
  }

  async function handleAddToCart(productId: number) {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity: 1 }),
    });
    if (res.ok) {
      setCartCount((c) => c + 1);
      setCartItems((prev) => new Set([...prev, productId]));
    }
  }

  async function handleWishlist(productId: number) {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
  }

  const slide = HERO_SLIDES[heroSlide];
  const userForNav = user ? { id: user.userId, name: user.name, email: user.email, role: user.role } : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={userForNav} cartCount={cartCount} />

      {/* Hero Banner */}
      <section className={`bg-gradient-to-br ${slide.bg} text-white relative overflow-hidden min-h-[500px] flex items-center`}>
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: "radial-gradient(circle at 25% 50%, white 1px, transparent 1px), radial-gradient(circle at 75% 50%, white 1px, transparent 1px)",
            backgroundSize: "60px 60px"
          }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 py-16 relative z-10">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                🌾 India's Agriculture Marketplace
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black mb-2 leading-tight transition-all">
              {slide.title}
            </h1>
            <h2 className="text-3xl md:text-5xl font-black text-white/90 mb-6 transition-all">
              {slide.subtitle}
            </h2>
            <p className="text-lg text-white/80 mb-8 max-w-xl leading-relaxed">
              {slide.description}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href={slide.cta1.href}
                className="bg-white text-green-800 font-bold px-8 py-3 rounded-xl hover:bg-green-50 transition-all shadow-lg hover:shadow-xl active:scale-95"
              >
                {slide.cta1.label}
              </Link>
              <Link
                href={slide.cta2.href}
                className="border-2 border-white text-white font-bold px-8 py-3 rounded-xl hover:bg-white/10 transition-all active:scale-95"
              >
                {slide.cta2.label}
              </Link>
            </div>

            {/* Slide dots */}
            <div className="flex gap-2 mt-8">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroSlide(i)}
                  className={`h-2 rounded-full transition-all ${i === heroSlide ? "w-8 bg-white" : "w-2 bg-white/40"}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Floating elements */}
        <div className="absolute right-4 md:right-16 bottom-8 hidden md:flex flex-col gap-3">
          {[
            { icon: "🌱", label: "Seeds", value: "1200+" },
            { icon: "🚜", label: "Equipment", value: "300+" },
            { icon: "♻️", label: "Waste Listed", value: "45 T" },
          ].map((item) => (
            <div key={item.label} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2 text-white text-sm flex items-center gap-3">
              <span className="text-2xl">{item.icon}</span>
              <div>
                <p className="font-bold">{item.value}</p>
                <p className="text-white/70 text-xs">{item.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quick category strip */}
      <section className="bg-white border-b border-gray-100 py-4 overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-4 min-w-max">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/shop?category=${cat.slug}`}
                className="flex flex-col items-center gap-1 px-3 hover:text-green-700 transition-colors group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform shadow-sm`}>
                  {cat.icon}
                </div>
                <span className="text-xs font-medium text-gray-600 group-hover:text-green-700 whitespace-nowrap">
                  {cat.name.split(" ")[0]}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories grid */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Shop by Category</h2>
            <p className="text-gray-500 text-sm">Everything your farm needs</p>
          </div>
          <Link href="/shop" className="text-green-700 font-medium text-sm hover:text-green-800">
            View All →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-2xl p-5 border border-gray-100 hover:border-green-200 hover:shadow-lg transition-all text-center product-card"
            >
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-3xl mx-auto mb-3 group-hover:scale-110 transition-transform shadow-md`}>
                {cat.icon}
              </div>
              <h3 className="font-semibold text-gray-900 text-sm mb-1 group-hover:text-green-700 transition-colors">
                {cat.name}
              </h3>
              <p className="text-xs text-gray-500">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">⭐ Featured Products</h2>
              <p className="text-gray-500 text-sm">Handpicked by our agriculture experts</p>
            </div>
            <Link href="/shop?featured=true" className="text-green-700 font-medium text-sm hover:text-green-800">
              View All →
            </Link>
          </div>
          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onWishlist={handleWishlist}
                  isWishlisted={cartItems.has(product.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <p className="text-4xl mb-3">🌱</p>
              <p>Products loading...</p>
              <Link href="/api/seed" className="text-green-600 text-sm mt-2 block" onClick={async (e) => {
                e.preventDefault();
                await fetch("/api/seed", { method: "POST" });
                window.location.reload();
              }}>
                Load demo data
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Waste Marketplace Banner */}
      <section className="bg-gradient-to-br from-amber-500 to-orange-600 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="text-white">
              <span className="bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full mb-4 inline-block">
                ♻️ AI-Powered Waste Matching
              </span>
              <h2 className="text-3xl font-black mb-4">Turn Farm Waste Into Value</h2>
              <p className="text-white/80 mb-6 leading-relaxed">
                Don't burn your rice straw, banana stems, or coconut husks. Our AI engine connects 
                you with mushroom cultivators, compost plants, biogas units, and more — turning 
                agricultural waste into income.
              </p>
              <div className="flex flex-wrap gap-3 mb-6">
                {["Rice Straw", "Coconut Husk", "Banana Stem", "Groundnut Shell", "Maize Residue"].map((w) => (
                  <span key={w} className="bg-white/20 text-white text-xs px-3 py-1 rounded-full">
                    {w}
                  </span>
                ))}
              </div>
              <div className="flex gap-3">
                <Link href="/waste" className="bg-white text-amber-700 font-bold px-6 py-3 rounded-xl hover:bg-amber-50 transition-all">
                  Browse Waste Listings
                </Link>
                <Link href="/ai-assistant" className="border-2 border-white text-white font-bold px-6 py-3 rounded-xl hover:bg-white/10 transition-all">
                  AI Match Engine
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { waste: "Rice Straw", use: "Mushroom Farm", score: "92%", qty: "500 kg" },
                { waste: "Coconut Husk", use: "Coir Industry", score: "95%", qty: "3 T" },
                { waste: "Banana Stem", use: "Fiber Extraction", score: "91%", qty: "800 kg" },
                { waste: "Groundnut Shell", use: "Biomass Fuel", score: "89%", qty: "2 T" },
              ].map((match) => (
                <div key={match.waste} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4 text-white">
                  <div className="text-lg font-bold text-white">{match.score}</div>
                  <div className="text-xs text-white/70">Match Score</div>
                  <div className="text-sm font-semibold mt-2">{match.waste}</div>
                  <div className="text-xs text-white/70">→ {match.use}</div>
                  <div className="text-xs text-white/60 mt-1">{match.qty}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Fresh Produce */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">🌾 Fresh Farm Produce</h2>
            <p className="text-gray-500 text-sm">Directly from verified farmers</p>
          </div>
          <Link href="/produce" className="text-green-700 font-medium text-sm hover:text-green-800">
            View All →
          </Link>
        </div>
        <FreshProduceSection />
      </section>

      {/* Services */}
      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">🛠️ Agricultural Services</h2>
              <p className="text-gray-500 text-sm">Tractor, harvester, soil testing and more</p>
            </div>
            <Link href="/services" className="text-green-700 font-medium text-sm hover:text-green-800">
              View All →
            </Link>
          </div>
          <ServicesSection />
        </div>
      </section>

      {/* AI Assistant Banner */}
      <section className="bg-gradient-to-br from-green-800 to-teal-700 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center text-white mb-8">
            <div className="text-5xl mb-4">🤖</div>
            <h2 className="text-3xl font-black mb-2">AGRIBAZZER AI Assistant</h2>
            <p className="text-white/80 max-w-2xl mx-auto">
              Ask about crop inputs, waste opportunities, nearby markets, or get personalized 
              agriculture advice — powered by AI trained on Indian farming knowledge.
            </p>
          </div>
          <div className="max-w-xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-4">
              <div className="flex gap-3 mb-3">
                <div className="w-8 h-8 bg-green-400 rounded-full flex items-center justify-center text-sm font-bold">U</div>
                <div className="flex-1 bg-white/10 rounded-xl p-3 text-white text-sm">
                  "I have 500 kg rice straw. What can I do with it?"
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-amber-400 rounded-full flex items-center justify-center text-sm">🤖</div>
                <div className="flex-1 bg-green-700/50 rounded-xl p-3 text-white text-sm">
                  "Great opportunity! Here are 4 options: 1) Mushroom cultivation (92% match nearby) 2) Cattle bedding (₹1,500-2,500/T) 3) Compost plant 4) Biogas..."
                </div>
              </div>
            </div>
            <Link
              href="/ai-assistant"
              className="block w-full bg-white text-green-800 font-bold py-3 rounded-xl text-center hover:bg-green-50 transition-all"
            >
              Start Chat with AI Assistant →
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      {stats && (
        <section className="bg-green-700 py-12">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center text-white mb-8">
              <h2 className="text-2xl font-black">AGRIBAZZER Impact</h2>
              <p className="text-white/70 text-sm">Demo statistics — data grows with real usage</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: "Farmers Connected", value: stats.farmers, icon: "👨‍🌾" },
                { label: "Products Listed", value: stats.products, icon: "🌱" },
                { label: "Waste Listed (kg)", value: Math.round(stats.wasteReused), icon: "♻️" },
                { label: "Orders Completed", value: stats.orders, icon: "📦" },
                { label: "Verified Sellers", value: stats.sellers, icon: "🏪" },
                { label: "Services Available", value: stats.services, icon: "🛠️" },
              ].map((stat) => (
                <div key={stat.label} className="text-center text-white">
                  <div className="text-3xl mb-1">{stat.icon}</div>
                  <div className="text-2xl font-black">{Number(stat.value).toLocaleString("en-IN")}</div>
                  <div className="text-white/70 text-xs">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sell CTA */}
      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-gradient-to-br from-amber-50 to-green-50 rounded-3xl p-8 border border-amber-200">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black text-gray-900 mb-2">Start Selling on AGRIBAZZER</h2>
            <p className="text-gray-600">Reach thousands of buyers across India</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { icon: "🌱", label: "Sell Products", href: "/sell?type=product", color: "green" },
              { icon: "🌾", label: "Sell Produce", href: "/sell?type=produce", color: "emerald" },
              { icon: "♻️", label: "Sell Waste", href: "/sell?type=waste", color: "amber" },
              { icon: "🛠️", label: "List Service", href: "/sell?type=service", color: "blue" },
              { icon: "🚜", label: "Rent Equipment", href: "/sell?type=equipment", color: "purple" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex flex-col items-center gap-2 bg-white rounded-2xl p-5 border border-gray-100 hover:border-green-300 hover:shadow-md transition-all group text-center"
              >
                <span className="text-3xl group-hover:scale-110 transition-transform">{item.icon}</span>
                <span className="text-sm font-semibold text-gray-700 group-hover:text-green-700">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function FreshProduceSection() {
  const [listings, setListings] = useState<Array<{
    id: number;
    cropName: string;
    variety?: string | null;
    quantity: string;
    unit?: string | null;
    pricePerUnit: string;
    grade?: string | null;
    city?: string | null;
    sellerName?: string | null;
    sellerVerified?: boolean | null;
    images?: string[];
  }>>([]);

  useEffect(() => {
    fetch("/api/produce?limit=6")
      .then((r) => r.json())
      .then((d) => setListings(d.listings || []));
  }, []);

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {listings.map((listing) => (
        <Link
          key={listing.id}
          href={`/produce`}
          className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-all product-card"
        >
          <div className="aspect-square bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center text-4xl">
            {listing.images?.[0] ? (
              <img src={listing.images[0]} alt={listing.cropName} className="w-full h-full object-cover" />
            ) : "🌾"}
          </div>
          <div className="p-3">
            <p className="font-semibold text-gray-900 text-sm line-clamp-1">{listing.cropName}</p>
            {listing.variety && <p className="text-xs text-gray-500">{listing.variety}</p>}
            <p className="font-bold text-green-700 mt-1">₹{listing.pricePerUnit}/{listing.unit || "kg"}</p>
            <p className="text-xs text-gray-500">{listing.quantity} {listing.unit || "kg"} available</p>
            {listing.grade && <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded mt-1 inline-block">Grade {listing.grade}</span>}
            <p className="text-xs text-gray-400 mt-1">📍 {listing.city}</p>
            {listing.sellerVerified && <p className="text-xs text-green-600">✓ Verified Farmer</p>}
          </div>
        </Link>
      ))}
      {listings.length === 0 && (
        <div className="col-span-6 text-center py-8 text-gray-500">
          <p>Loading fresh produce...</p>
        </div>
      )}
    </div>
  );
}

function ServicesSection() {
  const [services, setServices] = useState<Array<{
    id: number;
    serviceType: string;
    name: string;
    price?: string | null;
    priceUnit?: string | null;
    city?: string | null;
    providerName?: string | null;
    rating?: string | null;
    images?: string[];
  }>>([]);

  useEffect(() => {
    fetch("/api/services?type=services&limit=6")
      .then((r) => r.json())
      .then((d) => setServices(d.listings || []));
  }, []);

  const serviceIcons: Record<string, string> = {
    tractor: "🚜",
    harvester: "🌾",
    transport: "🚛",
    soil_testing: "🧪",
    sprayer: "💨",
    irrigation: "💧",
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {services.map((service) => (
        <Link
          key={service.id}
          href="/services"
          className="bg-gray-50 rounded-2xl border border-gray-100 p-4 hover:shadow-md hover:border-green-200 transition-all product-card text-center"
        >
          <div className="text-4xl mb-3">{serviceIcons[service.serviceType] || "🛠️"}</div>
          <p className="font-semibold text-gray-900 text-sm line-clamp-2 mb-1">{service.name}</p>
          {service.price && (
            <p className="text-green-700 font-bold text-sm">
              ₹{service.price}
              {service.priceUnit && <span className="text-xs text-gray-500 font-normal"> /{service.priceUnit}</span>}
            </p>
          )}
          <p className="text-xs text-gray-400">📍 {service.city}</p>
          {service.rating && parseFloat(service.rating) > 0 && (
            <p className="text-xs text-amber-500 mt-1">⭐ {service.rating}</p>
          )}
        </Link>
      ))}
      {services.length === 0 && (
        <div className="col-span-6 text-center py-8 text-gray-500">
          <p>Loading services...</p>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const SERVICE_TYPES = [
  { id: "services", label: "All Services", icon: "🛠️" },
  { id: "tractor", label: "Tractor", icon: "🚜" },
  { id: "harvester", label: "Harvester", icon: "🌾" },
  { id: "transport", label: "Transport", icon: "🚛" },
  { id: "soil_testing", label: "Soil Testing", icon: "🧪" },
  { id: "sprayer", label: "Drone/Sprayer", icon: "💨" },
  { id: "irrigation", label: "Irrigation", icon: "💧" },
];

interface ServiceListing {
  id: number;
  serviceType: string;
  name: string;
  description?: string | null;
  priceModel?: string | null;
  price?: string | null;
  priceUnit?: string | null;
  images?: string[];
  location?: string | null;
  city?: string | null;
  rating?: string | null;
  totalReviews?: number | null;
  providerName?: string | null;
  providerVerified?: boolean | null;
}

interface EquipmentListing {
  id: number;
  name: string;
  equipmentType?: string | null;
  description?: string | null;
  pricePerDay?: string | null;
  pricePerHour?: string | null;
  images?: string[];
  location?: string | null;
  city?: string | null;
  ownerName?: string | null;
  ownerRating?: string | null;
  ownerVerified?: boolean | null;
}

const SERVICE_ICONS: Record<string, string> = {
  tractor: "🚜", harvester: "🌾", transport: "🚛", soil_testing: "🧪",
  sprayer: "💨", irrigation: "💧", farm_service: "🌱", other: "🛠️",
};

export default function ServicesPage() {
  const [activeTab, setActiveTab] = useState<"services" | "equipment">("services");
  const [listings, setListings] = useState<ServiceListing[]>([]);
  const [equipment, setEquipment] = useState<EquipmentListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  async function loadData() {
    setLoading(true);
    const res = await fetch(`/api/services?type=${activeTab}&limit=20`);
    const data = await res.json();
    if (activeTab === "equipment") {
      setEquipment(data.listings || []);
    } else {
      setListings(data.listings || []);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-700 to-indigo-600 text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-black mb-2">🛠️ Agricultural Services</h1>
          <p className="text-white/80 mb-4 max-w-xl">
            Find tractors, harvesters, drone spraying, soil testing, irrigation installation 
            and agricultural labor services near you.
          </p>
          <Link href="/sell?type=service" className="bg-white text-blue-700 font-bold px-6 py-2.5 rounded-xl hover:bg-blue-50">
            List Your Service
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Services vs Equipment tabs */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setActiveTab("services")}
            className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${activeTab === "services" ? "bg-blue-600 text-white" : "bg-white text-gray-600 border border-gray-200"}`}
          >
            🛠️ Services
          </button>
          <button
            onClick={() => setActiveTab("equipment")}
            className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${activeTab === "equipment" ? "bg-blue-600 text-white" : "bg-white text-gray-600 border border-gray-200"}`}
          >
            🚜 Equipment Rental
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-4 animate-pulse">
                <div className="h-40 bg-gray-200 rounded-xl mb-3" />
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : activeTab === "services" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((service) => (
              <div key={service.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden product-card">
                <div className="aspect-video bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
                  {service.images?.[0] ? (
                    <img src={service.images[0]} alt={service.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-7xl">{SERVICE_ICONS[service.serviceType] || "🛠️"}</span>
                  )}
                </div>
                <div className="p-4">
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold capitalize mb-2 inline-block">
                    {service.serviceType?.replace(/_/g, " ")}
                  </span>
                  <h3 className="font-bold text-gray-900 mb-1">{service.name}</h3>
                  {service.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">{service.description}</p>
                  )}
                  <div className="flex items-center justify-between mb-3">
                    {service.price && (
                      <div>
                        <span className="font-black text-lg text-green-700">₹{service.price}</span>
                        {service.priceUnit && <span className="text-xs text-gray-500 ml-1">/{service.priceUnit}</span>}
                      </div>
                    )}
                    {service.rating && parseFloat(service.rating) > 0 && (
                      <span className="text-xs text-amber-500">⭐ {parseFloat(service.rating).toFixed(1)} ({service.totalReviews})</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>{service.providerName}</span>
                    <span className="flex items-center gap-1">
                      📍 {service.city}
                      {service.providerVerified && <span className="text-green-600 ml-1">✓</span>}
                    </span>
                  </div>
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl text-sm transition-all">
                    Book Service
                  </button>
                </div>
              </div>
            ))}
            {listings.length === 0 && (
              <div className="col-span-3 text-center py-16">
                <div className="text-5xl mb-4">🛠️</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No services found</h3>
                <Link href="/sell?type=service" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 inline-block mt-2">
                  List Your Service
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {equipment.map((equip) => (
              <div key={equip.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden product-card">
                <div className="aspect-video bg-gradient-to-br from-orange-50 to-amber-100 flex items-center justify-center">
                  {equip.images?.[0] ? (
                    <img src={equip.images[0]} alt={equip.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-7xl">🚜</span>
                  )}
                </div>
                <div className="p-4">
                  {equip.equipmentType && (
                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-semibold capitalize mb-2 inline-block">
                      {equip.equipmentType}
                    </span>
                  )}
                  <h3 className="font-bold text-gray-900 mb-1">{equip.name}</h3>
                  {equip.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">{equip.description}</p>
                  )}
                  <div className="flex gap-3 mb-3">
                    {equip.pricePerDay && (
                      <div className="flex-1 bg-orange-50 rounded-xl p-2 text-center">
                        <p className="font-black text-orange-700">₹{equip.pricePerDay}</p>
                        <p className="text-xs text-gray-500">per day</p>
                      </div>
                    )}
                    {equip.pricePerHour && (
                      <div className="flex-1 bg-amber-50 rounded-xl p-2 text-center">
                        <p className="font-black text-amber-700">₹{equip.pricePerHour}</p>
                        <p className="text-xs text-gray-500">per hour</p>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>{equip.ownerName}</span>
                    <span>📍 {equip.city}</span>
                  </div>
                  <button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 rounded-xl text-sm transition-all">
                    Book Equipment
                  </button>
                </div>
              </div>
            ))}
            {equipment.length === 0 && (
              <div className="col-span-3 text-center py-16">
                <div className="text-5xl mb-4">🚜</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No equipment listings</h3>
                <Link href="/sell?type=equipment" className="bg-orange-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-orange-700 inline-block mt-2">
                  List Your Equipment
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

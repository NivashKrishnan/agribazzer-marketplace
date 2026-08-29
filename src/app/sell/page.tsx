"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const LISTING_TYPES = [
  { id: "product", label: "Sell Agricultural Product", icon: "🌱", desc: "Seeds, fertilizers, tools, equipment for sale" },
  { id: "produce", label: "Sell Farm Produce", icon: "🌾", desc: "Fresh vegetables, fruits, grains directly from your farm" },
  { id: "waste", label: "Sell Agricultural Waste", icon: "♻️", desc: "Rice straw, coconut husk, groundnut shells, etc." },
  { id: "service", label: "List Agricultural Service", icon: "🛠️", desc: "Tractor, harvesting, spraying, soil testing, transport" },
  { id: "equipment", label: "Rent Farm Equipment", icon: "🚜", desc: "List your equipment for rent by other farmers" },
];

const CATEGORIES = [
  "Seeds & Plants", "Fertilizers & Crop Care", "Farm Equipment",
  "Fresh Produce", "Pesticides & Protection", "Irrigation",
];

const SERVICE_TYPES = [
  "tractor", "harvester", "transport", "soil_testing", "sprayer",
  "irrigation", "farm_service", "other",
];

const WASTE_TYPES = [
  "Rice Straw", "Coconut Husk", "Coconut Shell", "Groundnut Shell",
  "Banana Stem", "Maize Residue", "Sugarcane Bagasse", "Other Farm Waste",
];

const CROP_NAMES = [
  "Tomato", "Brinjal", "Chilli", "Onion", "Potato", "Banana", "Coconut",
  "Paddy", "Groundnut", "Maize", "Turmeric", "Sugarcane", "Cotton", "Soybean",
];

function SellContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [listingType, setListingType] = useState(searchParams.get("type") || "");
  const [form, setForm] = useState<Record<string, string | string[]>>({
    name: "", description: "", price: "", mrp: "", unit: "kg",
    stock: "", category: "", isOrganic: "false",
    images: [] as string[], location: "", city: "", state: "",
    cropName: "", variety: "", quantity: "", grade: "A",
    wasteType: "", condition: "dry", possibleUses: [] as string[],
    serviceType: "", priceModel: "fixed", priceUnit: "per day",
    equipmentType: "", pricePerDay: "", pricePerHour: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const type = searchParams.get("type");
    if (type) { setListingType(type); setStep(1); }
  }, [searchParams]);

  function update(field: string, value: string | string[]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function submit() {
    setSubmitting(true);
    setError("");

    let endpoint = "/api/products";
    let payload: Record<string, unknown> = {};

    if (listingType === "product") {
      endpoint = "/api/products";
      payload = {
        name: form.name,
        description: form.description,
        price: form.price,
        mrp: form.mrp || null,
        unit: form.unit,
        stock: parseInt(String(form.stock)) || 0,
        listingType: "product",
        isOrganic: form.isOrganic === "true",
        city: form.city,
        state: form.state,
        images: form.images || [],
      };
    } else if (listingType === "produce") {
      endpoint = "/api/produce";
      payload = {
        cropName: form.cropName || form.name,
        variety: form.variety,
        quantity: form.quantity,
        unit: form.unit,
        pricePerUnit: form.price,
        grade: form.grade,
        description: form.description,
        city: form.city,
        images: form.images || [],
      };
    } else if (listingType === "waste") {
      endpoint = "/api/waste";
      payload = {
        wasteType: form.wasteType,
        quantity: form.quantity,
        unit: form.unit,
        pricePerUnit: form.price || null,
        condition: form.condition,
        description: form.description,
        city: form.city,
        possibleUses: Array.isArray(form.possibleUses) ? form.possibleUses : [],
        images: form.images || [],
      };
    } else if (listingType === "service") {
      endpoint = "/api/services";
      payload = {
        serviceType: form.serviceType,
        name: form.name,
        description: form.description,
        priceModel: form.priceModel,
        price: form.price,
        priceUnit: form.priceUnit,
        city: form.city,
        images: form.images || [],
      };
    }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      if (res.ok) {
        setSuccess(true);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to create listing");
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setSubmitting(false);
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-20 text-center">
          <div className="text-6xl mb-4">🎉</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Listing Created!</h1>
          <p className="text-gray-500 mb-8">Your listing is now live on AGRIBAZZER marketplace.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => { setSuccess(false); setStep(0); setListingType(""); }} className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700">
              Add Another Listing
            </button>
            <a href="/seller/dashboard" className="bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-bold hover:bg-gray-200">
              View Dashboard
            </a>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-gradient-to-br from-green-700 to-teal-600 rounded-2xl p-6 mb-6 text-white">
          <h1 className="text-2xl font-black mb-1">Sell on AGRIBAZZER</h1>
          <p className="text-white/80 text-sm">Reach thousands of buyers across India</p>
        </div>

        {/* Steps */}
        <div className="flex gap-2 mb-6">
          {["Type", "Details", "Preview"].map((s, i) => (
            <div key={s} className={`flex-1 flex items-center gap-2 ${i < 2 ? "after:flex-1 after:h-0.5 after:bg-gray-200" : ""}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${i <= (step === 0 ? 0 : step === 1 ? 1 : 2) ? "bg-green-600 text-white" : "bg-gray-200 text-gray-500"}`}>
                {i + 1}
              </div>
              <span className="text-xs font-medium text-gray-600 hidden sm:block">{s}</span>
            </div>
          ))}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mb-4">{error}</div>
        )}

        {/* Step 0: Select Type */}
        {step === 0 && (
          <div className="space-y-3">
            <h2 className="font-bold text-gray-900 mb-4">What would you like to list?</h2>
            {LISTING_TYPES.map((type) => (
              <button
                key={type.id}
                onClick={() => { setListingType(type.id); setStep(1); }}
                className="w-full flex items-center gap-4 bg-white p-4 rounded-2xl border-2 border-gray-100 hover:border-green-400 hover:bg-green-50 transition-all text-left group"
              >
                <span className="text-3xl group-hover:scale-110 transition-transform">{type.icon}</span>
                <div>
                  <p className="font-semibold text-gray-900">{type.label}</p>
                  <p className="text-sm text-gray-500">{type.desc}</p>
                </div>
                <span className="ml-auto text-gray-400 group-hover:text-green-600">→</span>
              </button>
            ))}
          </div>
        )}

        {/* Step 1: Form */}
        {step === 1 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">{LISTING_TYPES.find(t => t.id === listingType)?.icon}</span>
              <h2 className="font-bold text-gray-900">{LISTING_TYPES.find(t => t.id === listingType)?.label}</h2>
              <button onClick={() => setStep(0)} className="ml-auto text-sm text-gray-500 hover:text-gray-700">Change</button>
            </div>

            {/* Product / Service / Waste specific fields */}
            {listingType === "produce" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Crop Name *</label>
                    <select value={String(form.cropName)} onChange={(e) => update("cropName", e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500">
                      <option value="">Select crop</option>
                      {CROP_NAMES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Variety</label>
                    <input type="text" value={String(form.variety)} onChange={(e) => update("variety", e.target.value)} placeholder="e.g. Hybrid Red" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Quantity *</label>
                    <input type="number" value={String(form.quantity)} onChange={(e) => update("quantity", e.target.value)} placeholder="Amount" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Unit</label>
                    <select value={String(form.unit)} onChange={(e) => update("unit", e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500">
                      {["kg", "tonne", "quintal", "nos", "bundle"].map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Grade</label>
                    <select value={String(form.grade)} onChange={(e) => update("grade", e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500">
                      {["A", "B", "C"].map((g) => <option key={g} value={g}>Grade {g}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Price per unit (₹) *</label>
                  <input type="number" value={String(form.price)} onChange={(e) => update("price", e.target.value)} placeholder="0.00" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                </div>
              </>
            )}

            {listingType === "waste" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Waste Type *</label>
                    <select value={String(form.wasteType)} onChange={(e) => update("wasteType", e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500">
                      <option value="">Select type</option>
                      {WASTE_TYPES.map((w) => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Condition</label>
                    <select value={String(form.condition)} onChange={(e) => update("condition", e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500">
                      {["dry", "fresh", "mixed"].map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Quantity (kg) *</label>
                    <input type="number" value={String(form.quantity)} onChange={(e) => update("quantity", e.target.value)} placeholder="e.g. 500" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Price/kg (optional)</label>
                    <input type="number" value={String(form.price)} onChange={(e) => update("price", e.target.value)} placeholder="Negotiable" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                  </div>
                </div>
              </>
            )}

            {listingType === "service" && (
              <>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Service Type *</label>
                  <select value={String(form.serviceType)} onChange={(e) => update("serviceType", e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500">
                    <option value="">Select service type</option>
                    {SERVICE_TYPES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Service Name *</label>
                  <input type="text" value={String(form.name)} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Tractor Ploughing Service" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Price (₹) *</label>
                    <input type="number" value={String(form.price)} onChange={(e) => update("price", e.target.value)} placeholder="Amount" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Price Model</label>
                    <select value={String(form.priceModel)} onChange={(e) => update("priceModel", e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500">
                      {["fixed", "hourly", "per_acre", "per_km"].map((m) => <option key={m} value={m}>{m.replace(/_/g, " ")}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Unit</label>
                    <input type="text" value={String(form.priceUnit)} onChange={(e) => update("priceUnit", e.target.value)} placeholder="per hour" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                  </div>
                </div>
              </>
            )}

            {(listingType === "product") && (
              <>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Product Name *</label>
                  <input type="text" value={String(form.name)} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Hybrid Tomato Seeds" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Price (₹) *</label>
                    <input type="number" value={String(form.price)} onChange={(e) => update("price", e.target.value)} placeholder="0" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">MRP (₹)</label>
                    <input type="number" value={String(form.mrp)} onChange={(e) => update("mrp", e.target.value)} placeholder="0" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Stock</label>
                    <input type="number" value={String(form.stock)} onChange={(e) => update("stock", e.target.value)} placeholder="0" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Unit</label>
                    <select value={String(form.unit)} onChange={(e) => update("unit", e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500">
                      {["kg", "g", "litre", "ml", "piece", "packet", "set", "bag"].map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Category</label>
                    <select value={String(form.category)} onChange={(e) => update("category", e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500">
                      <option value="">Select category</option>
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input type="checkbox" id="organic" checked={form.isOrganic === "true"} onChange={(e) => update("isOrganic", e.target.checked ? "true" : "false")} className="w-4 h-4 accent-green-600" />
                  <label htmlFor="organic" className="text-sm text-gray-700">🌿 This is an organic product</label>
                </div>
              </>
            )}

            {/* Common fields */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Description</label>
              <textarea
                value={String(form.description)}
                onChange={(e) => update("description", e.target.value)}
                rows={3}
                placeholder="Describe your product/service/produce..."
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">City *</label>
                <input type="text" value={String(form.city)} onChange={(e) => update("city", e.target.value)} placeholder="Your city" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">State</label>
                <select value={String(form.state)} onChange={(e) => update("state", e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500">
                  <option value="">Select state</option>
                  {["Tamil Nadu", "Karnataka", "Kerala", "Andhra Pradesh", "Telangana", "Maharashtra", "Punjab", "Haryana", "Gujarat", "Rajasthan", "Uttar Pradesh"].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setStep(0)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200">
                ← Back
              </button>
              <button
                onClick={submit}
                disabled={submitting}
                className="flex-1 bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 disabled:opacity-60"
              >
                {submitting ? "Publishing..." : "🚀 Publish Listing"}
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

export default function SellPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="text-green-700">Loading...</div></div>}>
      <SellContent />
    </Suspense>
  );
}

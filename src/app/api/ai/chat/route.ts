import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { products, wasteListings, serviceListings } from "@/db/schema";
import { ilike, or, eq } from "drizzle-orm";

interface AIResponse {
  message: string;
  suggestions?: Array<{ title: string; description: string; score?: number }>;
  relatedProducts?: Array<{ name: string; price: string; city: string }>;
  type: "general" | "waste" | "product" | "service" | "recommendation";
}

const WASTE_USE_MAP: Record<string, Array<{ use: string; buyers: string[]; tips: string }>> = {
  "rice straw": [
    { use: "Mushroom Cultivation", buyers: ["Oyster Mushroom Farms", "Paddy Straw Mushroom Units"], tips: "Ideal substrate. Sterilize before use. Suitable for Pleurotus species." },
    { use: "Cattle Bedding", buyers: ["Dairy Farms", "Poultry Units"], tips: "Dry straw works best. Adds comfort and insulation." },
    { use: "Compost / Organic Manure", buyers: ["Organic Farms", "Compost Plants"], tips: "Mix with green waste and manure for faster decomposition." },
    { use: "Biogas Production", buyers: ["Biogas Plants", "Energy Companies"], tips: "High lignocellulose content makes it suitable for biogas." },
    { use: "Mulching", buyers: ["Vegetable Farms", "Orchards"], tips: "Controls weeds and retains soil moisture." },
  ],
  "coconut husk": [
    { use: "Coir Fiber / Rope Making", buyers: ["Coir Industries", "Handicraft Units"], tips: "Retting needed before fiber extraction." },
    { use: "Coco Peat (Growing Medium)", buyers: ["Nurseries", "Hydroponic Farms", "Exporters"], tips: "Excellent moisture retention, suitable for seedling production." },
    { use: "Vermicompost Input", buyers: ["Organic Farms", "Compost Units"], tips: "Breaks down well in vermicomposting systems." },
    { use: "Activated Carbon", buyers: ["Water Treatment Plants", "Industrial Units"], tips: "Carbonizing husks produces high-quality activated carbon." },
  ],
  "groundnut shell": [
    { use: "Biomass Fuel / Briquettes", buyers: ["Brick Kilns", "Boiler Industries", "Fuel Dealers"], tips: "High calorific value. Compress into briquettes for easy transport." },
    { use: "Particle Board / Composites", buyers: ["Furniture Manufacturers", "Board Factories"], tips: "Grind and bind with resin for low-cost boards." },
    { use: "Animal Feed Supplement", buyers: ["Cattle Farms", "Feed Millers"], tips: "Ground shells can supplement cattle feed in limited quantities." },
    { use: "Mushroom Substrate", buyers: ["Button Mushroom Units"], tips: "Can be used as partial substrate for button mushroom cultivation." },
  ],
  "banana stem": [
    { use: "Banana Fiber Extraction", buyers: ["Textile Units", "Handicraft Makers", "Exporters"], tips: "Manual or mechanical decorticators extract fiber from the pseudo-stem." },
    { use: "Biogas / Bio-CNG", buyers: ["Biogas Plants", "Municipality Units"], tips: "High moisture content makes it suitable for anaerobic digestion." },
    { use: "Compost", buyers: ["Organic Farms", "Nurseries"], tips: "Chop and compost. Decomposes relatively quickly." },
    { use: "Paper / Pulp", buyers: ["Paper Mills", "Handmade Paper Units"], tips: "Cellulose content suitable for specialty paper production." },
  ],
  "maize residue": [
    { use: "Silage for Cattle", buyers: ["Dairy Farms", "Cattle Ranches"], tips: "Green maize stalks can be ensiled for off-season feed." },
    { use: "Compost", buyers: ["Organic Farms", "Compost Plants"], tips: "Mix with manure and other organic waste for balanced compost." },
    { use: "Biomass Energy", buyers: ["Briquette Manufacturers", "Power Plants"], tips: "Corn stalks are good for briquette or pellet production." },
    { use: "Mushroom Substrate", buyers: ["Mushroom Farms"], tips: "Ground or chopped cobs can serve as mushroom growing medium." },
  ],
  "sugarcane residue": [
    { use: "Bagasse Paper", buyers: ["Paper Mills", "Packaging Companies"], tips: "Bagasse is widely used for eco-friendly paper and cardboard." },
    { use: "Bagasse Boards / Composites", buyers: ["Furniture Manufacturers"], tips: "Compressed bagasse boards have good structural strength." },
    { use: "Bioethanol", buyers: ["Distilleries", "Biofuel Plants"], tips: "High sucrose content suitable for ethanol fermentation." },
    { use: "Animal Feed", buyers: ["Cattle Farms", "Feed Millers"], tips: "Molasses and pressed cane can supplement animal diets." },
  ],
};

function detectWasteType(query: string): string | null {
  const lower = query.toLowerCase();
  for (const key of Object.keys(WASTE_USE_MAP)) {
    if (lower.includes(key) || lower.includes(key.split(" ")[0])) {
      return key;
    }
  }
  return null;
}

function generateAIResponse(query: string): AIResponse {
  const lower = query.toLowerCase();

  // Waste queries
  const wasteType = detectWasteType(lower);
  if (
    wasteType ||
    lower.includes("waste") ||
    lower.includes("straw") ||
    lower.includes("residue") ||
    lower.includes("husk") ||
    lower.includes("shell")
  ) {
    const uses = wasteType ? WASTE_USE_MAP[wasteType] : [];
    const displayType = wasteType || "agricultural waste";

    return {
      type: "waste",
      message: `Great question about ${displayType}! Here are the most valuable applications and potential buyers based on material characteristics. Note: these are general possibilities — actual suitability depends on your specific material condition, local demand, and applicable regulations.`,
      suggestions: uses.map((u, i) => ({
        title: u.use,
        description: `${u.tips} | Potential buyers: ${u.buyers.join(", ")}`,
        score: 95 - i * 8,
      })),
    };
  }

  // Product recommendations
  if (
    lower.includes("tomato") ||
    lower.includes("vegetable") ||
    lower.includes("crop") ||
    lower.includes("fertilizer") ||
    lower.includes("seed") ||
    lower.includes("need for") ||
    lower.includes("growing")
  ) {
    return {
      type: "recommendation",
      message:
        "Based on your query, here are some recommended products and growing tips. Note: always consult a certified agronomist before applying any crop inputs, especially pesticides or regulated chemicals.",
      suggestions: [
        {
          title: "Organic NPK Fertilizer (19:19:19)",
          description:
            "Balanced nutrition for most vegetables. Apply 2–3 kg per 100 sq. meters during vegetative stage.",
          score: 94,
        },
        {
          title: "Drip Irrigation Kit",
          description:
            "Improves water efficiency by up to 50%. Ideal for row crops including tomato, capsicum, and beans.",
          score: 88,
        },
        {
          title: "Organic Pest Control Spray",
          description:
            "Neem-based solution for common pests. Safe for produce and environment.",
          score: 82,
        },
        {
          title: "Soil Testing Service",
          description:
            "Know your soil before fertilizing. Soil test helps optimize input use and reduce costs.",
          score: 78,
        },
      ],
    };
  }

  // Service queries
  if (
    lower.includes("tractor") ||
    lower.includes("harvester") ||
    lower.includes("equipment") ||
    lower.includes("rent") ||
    lower.includes("service") ||
    lower.includes("transport")
  ) {
    return {
      type: "service",
      message:
        "Here are the agricultural services available on AGRIBAZZER that match your query. Contact providers directly to confirm availability and pricing in your area.",
      suggestions: [
        {
          title: "Tractor Rental",
          description:
            "Available for ploughing, harrowing, and transport. Rates from ₹800/hour.",
        },
        {
          title: "Combine Harvester",
          description:
            "Seasonal availability. Book in advance during peak harvest months.",
        },
        {
          title: "Agricultural Transport",
          description:
            "Mini-trucks and tempos for produce transport. Custom quotes available.",
        },
        {
          title: "Soil Testing",
          description:
            "Certified labs. Get NPK report, pH, and micronutrient levels.",
        },
      ],
    };
  }

  // Location / nearby
  if (
    lower.includes("near") ||
    lower.includes("nearby") ||
    lower.includes("location") ||
    lower.includes("find") ||
    lower.includes("where")
  ) {
    return {
      type: "general",
      message:
        "AGRIBAZZER helps you discover agriculture near you! Use the 'Nearby' section to find farmers, sellers, buyers, and services in your district. Enable location access for precise results.",
      suggestions: [
        {
          title: "Browse Nearby Sellers",
          description:
            "Find verified sellers within 5–50 km of your location.",
        },
        {
          title: "Fresh Produce Near You",
          description:
            "Connect directly with farmers for fresh daily produce.",
        },
        {
          title: "Local Agricultural Services",
          description:
            "Tractors, soil testing, and farm services from your district.",
        },
      ],
    };
  }

  // General
  return {
    type: "general",
    message: `I'm AGRIBAZZER AI — here to help with agriculture, farm products, waste opportunities, and market connections. You can ask me about:`,
    suggestions: [
      { title: "🌾 Farm Waste Opportunities", description: "What to do with rice straw, coconut husk, groundnut shells, etc." },
      { title: "🌱 Crop Input Recommendations", description: "Seeds, fertilizers, irrigation for your specific crop and stage." },
      { title: "🚜 Equipment & Services", description: "Find tractors, harvesters, transport, and agri-labor services." },
      { title: "📦 Buy & Sell Farm Produce", description: "Connect with buyers for your fresh vegetables, fruits, and grains." },
      { title: "📍 Nearby Agriculture", description: "Find farmers, sellers, and agri-businesses near you." },
    ],
  };
}

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const aiResponse = generateAIResponse(message);

    // Try to fetch related products
    let relatedProducts: Array<{ name: string; price: string; city: string }> = [];
    try {
      const terms = message.toLowerCase().split(" ").filter((w: string) => w.length > 3);
      if (terms.length > 0) {
        const prods = await db
          .select({ name: products.name, price: products.price, city: products.city })
          .from(products)
          .where(
            or(
              ...terms.slice(0, 3).map((t: string) => ilike(products.name, `%${t}%`))
            )
          )
          .limit(4);
        relatedProducts = prods.map((p) => ({
          name: p.name,
          price: `₹${p.price}`,
          city: p.city || "Unknown",
        }));
      }
    } catch {
      // ignore product fetch errors
    }

    return NextResponse.json({
      response: aiResponse,
      relatedProducts,
    });
  } catch (error) {
    console.error("AI chat error:", error);
    return NextResponse.json(
      { error: "AI assistant temporarily unavailable" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";

interface WasteMatch {
  title: string;
  buyerType: string;
  matchScore: number;
  distance: string;
  requiredQty: string;
  estimatedValue: string;
  reasons: string[];
  note?: string;
}

const WASTE_MATCHES: Record<string, WasteMatch[]> = {
  "rice straw": [
    {
      title: "Oyster Mushroom Cultivation Unit",
      buyerType: "Mushroom Farm",
      matchScore: 92,
      distance: "7.8 km",
      requiredQty: "400–600 kg/batch",
      estimatedValue: "₹3,500–5,500/tonne",
      reasons: [
        "Rice straw is a primary substrate for Pleurotus mushroom species",
        "Quantity range matches typical farm requirements",
        "Current seasonal demand is high",
        "Proximity reduces transport cost",
      ],
      note: "Suitability depends on straw moisture content and storage condition. Contact buyer to confirm requirements.",
    },
    {
      title: "Dairy Farm — Cattle Bedding",
      buyerType: "Livestock Farm",
      matchScore: 78,
      distance: "12 km",
      requiredQty: "1–5 tonne/month",
      estimatedValue: "₹1,500–2,500/tonne",
      reasons: [
        "Dry straw suitable for bedding material",
        "Regular monthly demand",
        "Reduces disposal burden for farmer",
      ],
    },
    {
      title: "Organic Compost Plant",
      buyerType: "Compost Manufacturer",
      matchScore: 71,
      distance: "18 km",
      requiredQty: "Bulk — 2 tonne+",
      estimatedValue: "₹800–1,200/tonne",
      reasons: [
        "High carbon content suitable for composting",
        "Accepted in bulk quantities",
        "Year-round demand",
      ],
    },
    {
      title: "Biogas Plant — Energy Recovery",
      buyerType: "Biogas Operator",
      matchScore: 63,
      distance: "25 km",
      requiredQty: "5+ tonne/month",
      estimatedValue: "₹600–900/tonne",
      reasons: [
        "Lignocellulose content suitable for biogas digestion",
        "Accepts mixed agricultural residues",
      ],
      note: "Pre-treatment (chopping/soaking) may be required. Confirm with plant operator.",
    },
  ],
  "coconut husk": [
    {
      title: "Coir Industry Unit",
      buyerType: "Coir Manufacturer",
      matchScore: 95,
      distance: "5.2 km",
      requiredQty: "500 kg – 5 tonne",
      estimatedValue: "₹2,000–4,000/tonne",
      reasons: [
        "Primary raw material for coir fiber and rope",
        "Strong industrial demand",
        "High market value",
        "Established buyer network nearby",
      ],
    },
    {
      title: "Nursery / Horticulture Unit",
      buyerType: "Nursery",
      matchScore: 88,
      distance: "9.4 km",
      requiredQty: "200 kg – 2 tonne",
      estimatedValue: "₹3,500–6,000/tonne (cocopeat)",
      reasons: [
        "Coconut husk processed into cocopeat for seedling growing medium",
        "High demand from horticulture and export market",
      ],
    },
  ],
  "groundnut shell": [
    {
      title: "Brick Kiln / Boiler Industry",
      buyerType: "Industrial Fuel Buyer",
      matchScore: 89,
      distance: "8.1 km",
      requiredQty: "2–10 tonne/month",
      estimatedValue: "₹2,500–4,000/tonne",
      reasons: [
        "High calorific value makes it excellent biomass fuel",
        "Strong demand from local brick and boiler industries",
        "Bulk buying capacity available",
      ],
    },
    {
      title: "Briquette Manufacturer",
      buyerType: "Fuel Briquette Plant",
      matchScore: 82,
      distance: "14 km",
      requiredQty: "5+ tonne/month",
      estimatedValue: "₹1,800–3,000/tonne",
      reasons: [
        "Good binding properties for briquette making",
        "Consistent calorific output",
      ],
    },
  ],
  "banana stem": [
    {
      title: "Banana Fiber Extraction Unit",
      buyerType: "Fiber / Textile Unit",
      matchScore: 91,
      distance: "6.5 km",
      requiredQty: "500 kg – 3 tonne",
      estimatedValue: "₹3,000–5,000/tonne",
      reasons: [
        "Pseudo-stem is primary source of banana fiber",
        "Textile and handicraft demand is growing",
        "Export quality fiber possible with proper extraction",
      ],
    },
    {
      title: "Biogas / Compost Plant",
      buyerType: "Biogas Operator",
      matchScore: 74,
      distance: "11 km",
      requiredQty: "1+ tonne/batch",
      estimatedValue: "₹500–1,000/tonne",
      reasons: [
        "High moisture content suitable for anaerobic digestion",
        "Good organic matter for composting",
      ],
    },
  ],
  "maize residue": [
    {
      title: "Silage / Cattle Feed Plant",
      buyerType: "Dairy Farm / Feed Mill",
      matchScore: 87,
      distance: "9.2 km",
      requiredQty: "1–10 tonne/batch",
      estimatedValue: "₹1,200–2,000/tonne",
      reasons: [
        "Green maize stalks are excellent silage material",
        "High nutritional value for cattle",
        "Year-round demand from dairy farms",
      ],
    },
    {
      title: "Briquette / Biomass Energy",
      buyerType: "Briquette Manufacturer",
      matchScore: 76,
      distance: "16 km",
      requiredQty: "5+ tonne/month",
      estimatedValue: "₹1,500–2,500/tonne",
      reasons: [
        "Maize stalks and cobs have moderate calorific value",
        "Suitable for briquette and pellet production",
      ],
    },
  ],
  default: [
    {
      title: "Local Compost / Organic Farm",
      buyerType: "Organic Farm",
      matchScore: 65,
      distance: "10 km",
      requiredQty: "Any quantity",
      estimatedValue: "₹500–1,500/tonne",
      reasons: [
        "Most organic agricultural residues can be composted",
        "Growing demand for organic compost from farms",
      ],
      note: "Composting suitability varies. Contact buyer to confirm material requirements.",
    },
    {
      title: "Biogas Plant",
      buyerType: "Biogas Operator",
      matchScore: 58,
      distance: "20 km",
      requiredQty: "2+ tonne/month",
      estimatedValue: "₹400–900/tonne",
      reasons: [
        "Many organic residues are suitable for biogas production",
        "Converts waste to energy",
      ],
      note: "Biogas suitability depends on material composition. Check with plant operator.",
    },
  ],
};

export async function POST(request: NextRequest) {
  try {
    const { wasteType, quantity, location, condition, season } =
      await request.json();

    if (!wasteType) {
      return NextResponse.json(
        { error: "Waste type is required" },
        { status: 400 }
      );
    }

    const lower = wasteType.toLowerCase();
    let matches: WasteMatch[] = WASTE_MATCHES.default;

    for (const [key, value] of Object.entries(WASTE_MATCHES)) {
      if (key !== "default" && lower.includes(key)) {
        matches = value;
        break;
      }
    }

    // Adjust scores based on quantity
    const qty = parseFloat(quantity) || 0;
    const adjustedMatches = matches.map((m) => ({
      ...m,
      matchScore: Math.min(
        99,
        m.matchScore +
          (qty > 100 ? 3 : qty > 50 ? 1 : -2) +
          (condition === "dry" ? 2 : condition === "fresh" ? 1 : 0)
      ),
    }));

    const estimatedTotal =
      qty > 0
        ? `₹${Math.floor(qty * 1.5 * (adjustedMatches[0]?.matchScore || 60))}`
        : "Varies";

    return NextResponse.json({
      matches: adjustedMatches,
      summary: {
        wasteType,
        quantity: `${quantity} ${quantity ? "kg" : ""}`,
        location: location || "Your location",
        totalMatches: adjustedMatches.length,
        bestMatchScore: adjustedMatches[0]?.matchScore || 0,
        estimatedOpportunity: estimatedTotal,
      },
      disclaimer:
        "These are AI-generated suggestions based on material type. Actual suitability, pricing, and buyer availability should be verified directly with potential buyers. AGRIBAZZER does not guarantee these matches.",
    });
  } catch (error) {
    console.error("Waste match error:", error);
    return NextResponse.json(
      { error: "Failed to generate matches" },
      { status: 500 }
    );
  }
}

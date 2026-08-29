import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { wasteListings, sellerProfiles, wasteMatches } from "@/db/schema";
import { eq, ilike, and, desc } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const city = searchParams.get("city") || "";
    const limit = parseInt(searchParams.get("limit") || "20");

    const conditions = [eq(wasteListings.isAvailable, true)];

    if (search) {
      conditions.push(ilike(wasteListings.wasteType, `%${search}%`));
    }
    if (city) {
      conditions.push(ilike(wasteListings.city, `%${city}%`));
    }

    const listings = await db
      .select({
        id: wasteListings.id,
        wasteType: wasteListings.wasteType,
        quantity: wasteListings.quantity,
        unit: wasteListings.unit,
        pricePerUnit: wasteListings.pricePerUnit,
        condition: wasteListings.condition,
        description: wasteListings.description,
        images: wasteListings.images,
        location: wasteListings.location,
        city: wasteListings.city,
        possibleUses: wasteListings.possibleUses,
        availableDate: wasteListings.availableDate,
        createdAt: wasteListings.createdAt,
        sellerName: sellerProfiles.storeName,
        sellerId: sellerProfiles.id,
        sellerVerified: sellerProfiles.isVerified,
      })
      .from(wasteListings)
      .leftJoin(sellerProfiles, eq(wasteListings.sellerId, sellerProfiles.id))
      .where(and(...conditions))
      .orderBy(desc(wasteListings.createdAt))
      .limit(limit);

    return NextResponse.json({ listings });
  } catch (error) {
    console.error("Waste GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch waste listings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const [seller] = await db
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.userId, auth.userId))
      .limit(1);

    if (!seller) {
      return NextResponse.json(
        { error: "Seller profile not found" },
        { status: 403 }
      );
    }

    const [listing] = await db
      .insert(wasteListings)
      .values({
        ...body,
        sellerId: seller.id,
        isAvailable: true,
      })
      .returning();

    return NextResponse.json({ listing }, { status: 201 });
  } catch (error) {
    console.error("Waste POST error:", error);
    return NextResponse.json(
      { error: "Failed to create waste listing" },
      { status: 500 }
    );
  }
}

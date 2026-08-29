import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { produceListings, sellerProfiles } from "@/db/schema";
import { eq, ilike, and, desc } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const city = searchParams.get("city") || "";
    const limit = parseInt(searchParams.get("limit") || "20");

    const conditions = [eq(produceListings.isAvailable, true)];

    if (search) {
      conditions.push(ilike(produceListings.cropName, `%${search}%`));
    }
    if (city) {
      conditions.push(ilike(produceListings.city, `%${city}%`));
    }

    const listings = await db
      .select({
        id: produceListings.id,
        cropName: produceListings.cropName,
        variety: produceListings.variety,
        quantity: produceListings.quantity,
        unit: produceListings.unit,
        pricePerUnit: produceListings.pricePerUnit,
        grade: produceListings.grade,
        harvestDate: produceListings.harvestDate,
        availableDate: produceListings.availableDate,
        description: produceListings.description,
        images: produceListings.images,
        location: produceListings.location,
        city: produceListings.city,
        createdAt: produceListings.createdAt,
        sellerName: sellerProfiles.storeName,
        sellerId: sellerProfiles.id,
        sellerVerified: sellerProfiles.isVerified,
        sellerRating: sellerProfiles.rating,
      })
      .from(produceListings)
      .leftJoin(sellerProfiles, eq(produceListings.sellerId, sellerProfiles.id))
      .where(and(...conditions))
      .orderBy(desc(produceListings.createdAt))
      .limit(limit);

    return NextResponse.json({ listings });
  } catch (error) {
    console.error("Produce GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch produce listings" },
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
      .insert(produceListings)
      .values({ ...body, sellerId: seller.id, isAvailable: true })
      .returning();

    return NextResponse.json({ listing }, { status: 201 });
  } catch (error) {
    console.error("Produce POST error:", error);
    return NextResponse.json(
      { error: "Failed to create produce listing" },
      { status: 500 }
    );
  }
}

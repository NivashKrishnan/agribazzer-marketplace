import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { serviceListings, equipmentListings, sellerProfiles } from "@/db/schema";
import { eq, ilike, and, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "services";
    const search = searchParams.get("search") || "";
    const city = searchParams.get("city") || "";
    const limit = parseInt(searchParams.get("limit") || "20");

    if (type === "equipment") {
      const conditions = [eq(equipmentListings.isAvailable, true)];
      if (search) conditions.push(ilike(equipmentListings.name, `%${search}%`));
      if (city) conditions.push(ilike(equipmentListings.city, `%${city}%`));

      const listings = await db
        .select({
          id: equipmentListings.id,
          name: equipmentListings.name,
          equipmentType: equipmentListings.equipmentType,
          description: equipmentListings.description,
          pricePerDay: equipmentListings.pricePerDay,
          pricePerHour: equipmentListings.pricePerHour,
          images: equipmentListings.images,
          location: equipmentListings.location,
          city: equipmentListings.city,
          createdAt: equipmentListings.createdAt,
          ownerName: sellerProfiles.storeName,
          ownerRating: sellerProfiles.rating,
          ownerVerified: sellerProfiles.isVerified,
        })
        .from(equipmentListings)
        .leftJoin(sellerProfiles, eq(equipmentListings.ownerId, sellerProfiles.id))
        .where(and(...conditions))
        .orderBy(desc(equipmentListings.createdAt))
        .limit(limit);

      return NextResponse.json({ listings });
    }

    const conditions = [eq(serviceListings.isAvailable, true)];
    if (search) conditions.push(ilike(serviceListings.name, `%${search}%`));
    if (city) conditions.push(ilike(serviceListings.city, `%${city}%`));

    const listings = await db
      .select({
        id: serviceListings.id,
        serviceType: serviceListings.serviceType,
        name: serviceListings.name,
        description: serviceListings.description,
        priceModel: serviceListings.priceModel,
        price: serviceListings.price,
        priceUnit: serviceListings.priceUnit,
        images: serviceListings.images,
        location: serviceListings.location,
        city: serviceListings.city,
        rating: serviceListings.rating,
        totalReviews: serviceListings.totalReviews,
        createdAt: serviceListings.createdAt,
        providerName: sellerProfiles.storeName,
        providerVerified: sellerProfiles.isVerified,
      })
      .from(serviceListings)
      .leftJoin(sellerProfiles, eq(serviceListings.providerId, sellerProfiles.id))
      .where(and(...conditions))
      .orderBy(desc(serviceListings.createdAt))
      .limit(limit);

    return NextResponse.json({ listings });
  } catch (error) {
    console.error("Services GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch services" },
      { status: 500 }
    );
  }
}

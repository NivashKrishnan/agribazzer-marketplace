import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { sellerProfiles, products, orders, orderItems, reviews } from "@/db/schema";
import { eq, sql, desc } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [seller] = await db
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.userId, auth.userId))
      .limit(1);

    if (!seller) {
      return NextResponse.json({ error: "Seller profile not found" }, { status: 403 });
    }

    const [productCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(eq(products.sellerId, seller.id));

    const sellerProducts = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.sellerId, seller.id));

    const productIds = sellerProducts.map((p) => p.id);

    const [reviewCount] = await db
      .select({ count: sql<number>`count(*)`, avg: sql<number>`avg(rating)` })
      .from(reviews)
      .where(eq(reviews.sellerId, seller.id));

    const recentReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.sellerId, seller.id))
      .orderBy(desc(reviews.createdAt))
      .limit(5);

    const recentProducts = await db
      .select()
      .from(products)
      .where(eq(products.sellerId, seller.id))
      .orderBy(desc(products.createdAt))
      .limit(5);

    return NextResponse.json({
      seller,
      stats: {
        totalProducts: Number(productCount.count),
        totalOrders: seller.totalOrders || 0,
        successfulOrders: seller.successfulOrders || 0,
        rating: seller.rating || "0",
        totalReviews: Number(reviewCount.count),
        avgRating: Number(reviewCount.avg || 0).toFixed(1),
      },
      recentReviews,
      recentProducts,
    });
  } catch (error) {
    console.error("Seller dashboard error:", error);
    return NextResponse.json({ error: "Failed to load dashboard" }, { status: 500 });
  }
}

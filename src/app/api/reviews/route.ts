import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reviews, products, orders } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { productId, sellerId, orderId, rating, title, comment } = body;

    const [review] = await db
      .insert(reviews)
      .values({
        userId: auth.userId,
        productId,
        sellerId,
        orderId,
        rating,
        title,
        comment,
        isVerifiedPurchase: !!orderId,
      })
      .returning();

    // Update product rating
    if (productId) {
      const allReviews = await db
        .select()
        .from(reviews)
        .where(eq(reviews.productId, productId));

      const avgRating =
        allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

      await db
        .update(products)
        .set({
          rating: avgRating.toFixed(2),
          totalReviews: allReviews.length,
        })
        .where(eq(products.id, productId));
    }

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Reviews POST error:", error);
    return NextResponse.json(
      { error: "Failed to submit review" },
      { status: 500 }
    );
  }
}

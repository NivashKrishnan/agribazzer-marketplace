import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { products, sellerProfiles, reviews, users, categories } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = parseInt(id);

    const [product] = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        description: products.description,
        shortDescription: products.shortDescription,
        price: products.price,
        mrp: products.mrp,
        unit: products.unit,
        minOrderQty: products.minOrderQty,
        maxOrderQty: products.maxOrderQty,
        stock: products.stock,
        images: products.images,
        listingType: products.listingType,
        isOrganic: products.isOrganic,
        location: products.location,
        city: products.city,
        state: products.state,
        pincode: products.pincode,
        rating: products.rating,
        totalReviews: products.totalReviews,
        totalSold: products.totalSold,
        specifications: products.specifications,
        tags: products.tags,
        isFeatured: products.isFeatured,
        categoryId: products.categoryId,
        sellerId: products.sellerId,
        createdAt: products.createdAt,
        sellerStoreName: sellerProfiles.storeName,
        sellerRating: sellerProfiles.rating,
        sellerTotalOrders: sellerProfiles.totalOrders,
        sellerSuccessfulOrders: sellerProfiles.successfulOrders,
        sellerVerified: sellerProfiles.isVerified,
        sellerCity: sellerProfiles.city,
        sellerUserId: sellerProfiles.userId,
      })
      .from(products)
      .leftJoin(sellerProfiles, eq(products.sellerId, sellerProfiles.id))
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const productReviews = await db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        title: reviews.title,
        comment: reviews.comment,
        isVerifiedPurchase: reviews.isVerifiedPurchase,
        createdAt: reviews.createdAt,
        userName: users.name,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.createdAt))
      .limit(10);

    return NextResponse.json({ product, reviews: productReviews });
  } catch (error) {
    console.error("Product GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const productId = parseInt(id);
    const body = await request.json();

    const [seller] = await db
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.userId, auth.userId))
      .limit(1);

    if (!seller) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [existing] = await db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!existing || existing.sellerId !== seller.id) {
      return NextResponse.json({ error: "Not found or forbidden" }, { status: 404 });
    }

    const [updated] = await db
      .update(products)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(products.id, productId))
      .returning();

    return NextResponse.json({ product: updated });
  } catch (error) {
    console.error("Product PUT error:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const productId = parseInt(id);

    const [seller] = await db
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.userId, auth.userId))
      .limit(1);

    if (!seller) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db
      .update(products)
      .set({ isActive: false })
      .where(eq(products.id, productId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Product DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}

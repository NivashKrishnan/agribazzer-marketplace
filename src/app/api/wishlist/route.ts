import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { wishlist, products, sellerProfiles } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const items = await db
      .select({
        id: wishlist.id,
        productId: products.id,
        productName: products.name,
        productPrice: products.price,
        productMrp: products.mrp,
        productImages: products.images,
        productRating: products.rating,
        productStock: products.stock,
        sellerName: sellerProfiles.storeName,
        city: products.city,
        addedAt: wishlist.createdAt,
      })
      .from(wishlist)
      .leftJoin(products, eq(wishlist.productId, products.id))
      .leftJoin(sellerProfiles, eq(products.sellerId, sellerProfiles.id))
      .where(eq(wishlist.userId, auth.userId));

    return NextResponse.json({ wishlist: items });
  } catch (error) {
    console.error("Wishlist GET error:", error);
    return NextResponse.json({ error: "Failed to fetch wishlist" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { productId } = await request.json();

    const existing = await db
      .select()
      .from(wishlist)
      .where(and(eq(wishlist.userId, auth.userId), eq(wishlist.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(wishlist).where(eq(wishlist.id, existing[0].id));
      return NextResponse.json({ removed: true });
    }

    const [item] = await db
      .insert(wishlist)
      .values({ userId: auth.userId, productId })
      .returning();

    return NextResponse.json({ wishlistItem: item }, { status: 201 });
  } catch (error) {
    console.error("Wishlist POST error:", error);
    return NextResponse.json({ error: "Failed to update wishlist" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get("id");

    if (itemId) {
      await db
        .delete(wishlist)
        .where(
          and(
            eq(wishlist.id, parseInt(itemId)),
            eq(wishlist.userId, auth.userId)
          )
        );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Wishlist DELETE error:", error);
    return NextResponse.json({ error: "Failed to remove from wishlist" }, { status: 500 });
  }
}

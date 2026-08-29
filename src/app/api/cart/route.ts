import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cart, products, sellerProfiles } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cartItems = await db
      .select({
        id: cart.id,
        quantity: cart.quantity,
        productId: products.id,
        productName: products.name,
        productPrice: products.price,
        productMrp: products.mrp,
        productImages: products.images,
        productUnit: products.unit,
        productStock: products.stock,
        sellerName: sellerProfiles.storeName,
        sellerId: sellerProfiles.id,
        city: products.city,
      })
      .from(cart)
      .leftJoin(products, eq(cart.productId, products.id))
      .leftJoin(sellerProfiles, eq(products.sellerId, sellerProfiles.id))
      .where(eq(cart.userId, auth.userId));

    return NextResponse.json({ cartItems });
  } catch (error) {
    console.error("Cart GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart" },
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

    const { productId, quantity = 1 } = await request.json();

    const existing = await db
      .select()
      .from(cart)
      .where(and(eq(cart.userId, auth.userId), eq(cart.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      const [updated] = await db
        .update(cart)
        .set({ quantity: existing[0].quantity! + quantity, updatedAt: new Date() })
        .where(eq(cart.id, existing[0].id))
        .returning();
      return NextResponse.json({ cartItem: updated });
    }

    const [cartItem] = await db
      .insert(cart)
      .values({ userId: auth.userId, productId, quantity })
      .returning();

    return NextResponse.json({ cartItem }, { status: 201 });
  } catch (error) {
    console.error("Cart POST error:", error);
    return NextResponse.json(
      { error: "Failed to add to cart" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { cartItemId, quantity } = await request.json();

    if (quantity <= 0) {
      await db.delete(cart).where(eq(cart.id, cartItemId));
      return NextResponse.json({ success: true });
    }

    const [updated] = await db
      .update(cart)
      .set({ quantity, updatedAt: new Date() })
      .where(and(eq(cart.id, cartItemId), eq(cart.userId, auth.userId)))
      .returning();

    return NextResponse.json({ cartItem: updated });
  } catch (error) {
    console.error("Cart PUT error:", error);
    return NextResponse.json(
      { error: "Failed to update cart" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const cartItemId = searchParams.get("id");
    const clearAll = searchParams.get("clearAll");

    if (clearAll === "true") {
      await db.delete(cart).where(eq(cart.userId, auth.userId));
    } else if (cartItemId) {
      await db
        .delete(cart)
        .where(
          and(eq(cart.id, parseInt(cartItemId)), eq(cart.userId, auth.userId))
        );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Cart DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to remove from cart" },
      { status: 500 }
    );
  }
}

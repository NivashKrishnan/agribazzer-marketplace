import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, products, cart, addresses, sellerProfiles } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

function generateOrderNumber() {
  return `AGR${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const orderList = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, auth.userId))
      .orderBy(desc(orders.createdAt));

    const ordersWithItems = await Promise.all(
      orderList.map(async (order) => {
        const items = await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, order.id));
        return { ...order, items };
      })
    );

    const filtered = status
      ? ordersWithItems.filter((o) => o.status === status)
      : ordersWithItems;

    return NextResponse.json({ orders: filtered });
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { addressId, paymentMethod, cartItems: inputItems, notes } = body;

    let itemsToProcess = inputItems;

    if (!itemsToProcess || inputItems.length === 0) {
      const cartData = await db
        .select({
          id: cart.id,
          quantity: cart.quantity,
          productId: products.id,
          productName: products.name,
          productPrice: products.price,
          productImages: products.images,
          sellerId: products.sellerId,
        })
        .from(cart)
        .leftJoin(products, eq(cart.productId, products.id))
        .where(eq(cart.userId, auth.userId));

      itemsToProcess = cartData;
    }

    if (!itemsToProcess || itemsToProcess.length === 0) {
      return NextResponse.json({ error: "No items to order" }, { status: 400 });
    }

    const subtotal = itemsToProcess.reduce(
      (sum: number, item: { productPrice?: string | number; quantity?: number }) =>
        sum + parseFloat(String(item.productPrice || 0)) * (item.quantity || 1),
      0
    );
    const deliveryCharge = subtotal > 500 ? 0 : 49;
    const tax = subtotal * 0.05;
    const total = subtotal + deliveryCharge + tax;

    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 3);

    const [order] = await db
      .insert(orders)
      .values({
        userId: auth.userId,
        orderNumber: generateOrderNumber(),
        status: "pending",
        subtotal: subtotal.toFixed(2),
        deliveryCharge: deliveryCharge.toFixed(2),
        tax: tax.toFixed(2),
        total: total.toFixed(2),
        addressId,
        paymentMethod,
        paymentStatus:
          paymentMethod === "cod" ? "pending" : "paid",
        notes,
        estimatedDelivery,
      })
      .returning();

    await Promise.all(
      itemsToProcess.map((item: { productId?: number; productName?: string; productImages?: string[]; sellerId?: number; quantity?: number; productPrice?: string | number }) =>
        db.insert(orderItems).values({
          orderId: order.id,
          productId: item.productId,
          productName: item.productName || "Product",
          productImage: item.productImages?.[0] || null,
          sellerId: item.sellerId,
          quantity: item.quantity || 1,
          priceAtTime: String(item.productPrice || 0),
          total: (
            parseFloat(String(item.productPrice || 0)) * (item.quantity || 1)
          ).toFixed(2),
        })
      )
    );

    // Clear cart
    await db.delete(cart).where(eq(cart.userId, auth.userId));

    // Update seller order counts
    const sellerIds = [...new Set(itemsToProcess.map((i: { sellerId?: number }) => i.sellerId).filter(Boolean))] as number[];
    for (const sellerId of sellerIds) {
      const [seller] = await db
        .select()
        .from(sellerProfiles)
        .where(eq(sellerProfiles.id, sellerId))
        .limit(1);
      if (seller) {
        await db
          .update(sellerProfiles)
          .set({ totalOrders: (seller.totalOrders || 0) + 1 })
          .where(eq(sellerProfiles.id, sellerId));
      }
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Orders POST error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

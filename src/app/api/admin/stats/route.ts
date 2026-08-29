import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, sellerProfiles, products, orders, wasteListings } from "@/db/schema";
import { eq, sql, desc } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [totalUsers] = await db.select({ count: sql<number>`count(*)` }).from(users);
    const [totalSellers] = await db.select({ count: sql<number>`count(*)` }).from(sellerProfiles);
    const [totalProducts] = await db.select({ count: sql<number>`count(*)` }).from(products);
    const [totalOrders] = await db.select({ count: sql<number>`count(*)` }).from(orders);
    const [revenue] = await db.select({ total: sql<number>`coalesce(sum(cast(total as decimal)), 0)` }).from(orders).where(eq(orders.paymentStatus, "paid"));
    const [pendingOrders] = await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, "pending"));
    const [pendingSellers] = await db.select({ count: sql<number>`count(*)` }).from(sellerProfiles).where(eq(sellerProfiles.status, "pending"));

    const recentOrders = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(10);

    const recentUsers = await db
      .select({ id: users.id, name: users.name, email: users.email, role: users.role, city: users.city, createdAt: users.createdAt })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(10);

    return NextResponse.json({
      stats: {
        totalUsers: Number(totalUsers.count),
        totalSellers: Number(totalSellers.count),
        totalProducts: Number(totalProducts.count),
        totalOrders: Number(totalOrders.count),
        revenue: Number(revenue.total || 0),
        pendingOrders: Number(pendingOrders.count),
        pendingSellers: Number(pendingSellers.count),
      },
      recentOrders,
      recentUsers,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Failed to load admin stats" }, { status: 500 });
  }
}

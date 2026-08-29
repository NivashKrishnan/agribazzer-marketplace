import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, sellerProfiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, auth.userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let sellerProfile = null;
    if (user.role === "seller" || user.role === "service_provider") {
      const [profile] = await db
        .select()
        .from(sellerProfiles)
        .where(eq(sellerProfiles.userId, user.id))
        .limit(1);
      sellerProfile = profile;
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        city: user.city,
        state: user.state,
        avatar: user.avatar,
        isVerified: user.isVerified,
      },
      sellerProfile,
    });
  } catch (error) {
    console.error("Me error:", error);
    return NextResponse.json({ error: "Failed to get user" }, { status: 500 });
  }
}

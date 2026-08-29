import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { products, sellerProfiles, categories, users } from "@/db/schema";
import { eq, ilike, and, gte, lte, desc, asc, or, inArray } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") || "newest";
    const isOrganic = searchParams.get("isOrganic");
    const city = searchParams.get("city") || "";
    const listingType = searchParams.get("listingType") || "";
    const featured = searchParams.get("featured");
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    const conditions = [eq(products.isActive, true)];

    if (search) {
      conditions.push(
        or(
          ilike(products.name, `%${search}%`),
          ilike(products.description, `%${search}%`),
          ilike(products.tags, `%${search}%`)
        )!
      );
    }

    if (category) {
      const [cat] = await db
        .select()
        .from(categories)
        .where(eq(categories.slug, category))
        .limit(1);
      if (cat) {
        conditions.push(eq(products.categoryId, cat.id));
      }
    }

    if (minPrice) {
      conditions.push(gte(products.price, minPrice));
    }
    if (maxPrice) {
      conditions.push(lte(products.price, maxPrice));
    }
    if (isOrganic === "true") {
      conditions.push(eq(products.isOrganic, true));
    }
    if (city) {
      conditions.push(ilike(products.city, `%${city}%`));
    }
    if (listingType) {
      conditions.push(
        eq(
          products.listingType,
          listingType as
            | "product"
            | "produce"
            | "waste"
            | "service"
            | "equipment"
        )
      );
    }
    if (featured === "true") {
      conditions.push(eq(products.isFeatured, true));
    }

    let orderBy;
    switch (sort) {
      case "price_asc":
        orderBy = asc(products.price);
        break;
      case "price_desc":
        orderBy = desc(products.price);
        break;
      case "rating":
        orderBy = desc(products.rating);
        break;
      case "popular":
        orderBy = desc(products.totalSold);
        break;
      default:
        orderBy = desc(products.createdAt);
    }

    const productList = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        shortDescription: products.shortDescription,
        price: products.price,
        mrp: products.mrp,
        unit: products.unit,
        stock: products.stock,
        images: products.images,
        listingType: products.listingType,
        isOrganic: products.isOrganic,
        location: products.location,
        city: products.city,
        rating: products.rating,
        totalReviews: products.totalReviews,
        totalSold: products.totalSold,
        isFeatured: products.isFeatured,
        createdAt: products.createdAt,
        sellerId: products.sellerId,
        categoryId: products.categoryId,
        sellerName: sellerProfiles.storeName,
        sellerVerified: sellerProfiles.isVerified,
      })
      .from(products)
      .leftJoin(sellerProfiles, eq(products.sellerId, sellerProfiles.id))
      .where(and(...conditions))
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset);

    return NextResponse.json({ products: productList, total: productList.length });
  } catch (error) {
    console.error("Products GET error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    // Get seller profile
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

    const slug = body.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") + `-${Date.now()}`;

    const [product] = await db
      .insert(products)
      .values({
        ...body,
        sellerId: seller.id,
        slug,
        isActive: true,
      })
      .returning();

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Products POST error:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}

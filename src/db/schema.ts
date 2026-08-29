import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  decimal,
  boolean,
  timestamp,
  pgEnum,
  json,
} from "drizzle-orm/pg-core";

// Enums
export const userRoleEnum = pgEnum("user_role", [
  "customer",
  "seller",
  "service_provider",
  "admin",
]);
export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
]);
export const listingTypeEnum = pgEnum("listing_type", [
  "product",
  "produce",
  "waste",
  "service",
  "equipment",
]);
export const paymentMethodEnum = pgEnum("payment_method", [
  "upi",
  "card",
  "netbanking",
  "cod",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "paid",
  "failed",
  "refunded",
]);
export const sellerStatusEnum = pgEnum("seller_status", [
  "pending",
  "approved",
  "rejected",
  "suspended",
]);

// Users
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  passwordHash: text("password_hash").notNull(),
  role: userRoleEnum("role").notNull().default("customer"),
  avatar: text("avatar"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  pincode: varchar("pincode", { length: 10 }),
  isVerified: boolean("is_verified").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Seller Profiles
export const sellerProfiles = pgTable("seller_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  storeName: varchar("store_name", { length: 255 }).notNull(),
  storeDescription: text("store_description"),
  storeImage: text("store_image"),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  pincode: varchar("pincode", { length: 10 }),
  gstNumber: varchar("gst_number", { length: 20 }),
  totalOrders: integer("total_orders").default(0),
  successfulOrders: integer("successful_orders").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  totalReviews: integer("total_reviews").default(0),
  status: sellerStatusEnum("status").default("pending"),
  isVerified: boolean("is_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Categories
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }),
  image: text("image"),
  parentId: integer("parent_id"),
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").default(true),
});

// Products
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id")
    .references(() => sellerProfiles.id)
    .notNull(),
  categoryId: integer("category_id").references(() => categories.id),
  name: varchar("name", { length: 500 }).notNull(),
  slug: varchar("slug", { length: 500 }),
  description: text("description"),
  shortDescription: text("short_description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  mrp: decimal("mrp", { precision: 10, scale: 2 }),
  unit: varchar("unit", { length: 50 }).default("kg"),
  minOrderQty: integer("min_order_qty").default(1),
  maxOrderQty: integer("max_order_qty").default(1000),
  stock: integer("stock").default(0),
  images: json("images").$type<string[]>().default([]),
  listingType: listingTypeEnum("listing_type").default("product"),
  isOrganic: boolean("is_organic").default(false),
  location: varchar("location", { length: 255 }),
  city: varchar("city", { length: 100 }),
  state: varchar("state", { length: 100 }),
  pincode: varchar("pincode", { length: 10 }),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  totalReviews: integer("total_reviews").default(0),
  totalSold: integer("total_sold").default(0),
  specifications: json("specifications").$type<Record<string, string>>(),
  tags: json("tags").$type<string[]>().default([]),
  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Produce Listings (Farm Fresh)
export const produceListings = pgTable("produce_listings", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id")
    .references(() => sellerProfiles.id)
    .notNull(),
  cropName: varchar("crop_name", { length: 255 }).notNull(),
  variety: varchar("variety", { length: 255 }),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unit: varchar("unit", { length: 50 }).default("kg"),
  pricePerUnit: decimal("price_per_unit", { precision: 10, scale: 2 }).notNull(),
  grade: varchar("grade", { length: 10 }),
  harvestDate: timestamp("harvest_date"),
  availableDate: timestamp("available_date"),
  description: text("description"),
  images: json("images").$type<string[]>().default([]),
  location: varchar("location", { length: 255 }),
  city: varchar("city", { length: 100 }),
  isAvailable: boolean("is_available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Waste Listings
export const wasteListings = pgTable("waste_listings", {
  id: serial("id").primaryKey(),
  sellerId: integer("seller_id")
    .references(() => sellerProfiles.id)
    .notNull(),
  wasteType: varchar("waste_type", { length: 255 }).notNull(),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unit: varchar("unit", { length: 50 }).default("kg"),
  pricePerUnit: decimal("price_per_unit", { precision: 10, scale: 2 }),
  condition: varchar("condition", { length: 100 }),
  availableDate: timestamp("available_date"),
  description: text("description"),
  images: json("images").$type<string[]>().default([]),
  location: varchar("location", { length: 255 }),
  city: varchar("city", { length: 100 }),
  possibleUses: json("possible_uses").$type<string[]>().default([]),
  isAvailable: boolean("is_available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Waste Matches
export const wasteMatches = pgTable("waste_matches", {
  id: serial("id").primaryKey(),
  wasteListingId: integer("waste_listing_id").references(() => wasteListings.id),
  matchType: varchar("match_type", { length: 255 }),
  buyerType: varchar("buyer_type", { length: 255 }),
  matchScore: integer("match_score"),
  distance: decimal("distance", { precision: 6, scale: 2 }),
  estimatedValue: decimal("estimated_value", { precision: 10, scale: 2 }),
  reasons: json("reasons").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

// Service Listings
export const serviceListings = pgTable("service_listings", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id")
    .references(() => sellerProfiles.id)
    .notNull(),
  serviceType: varchar("service_type", { length: 255 }).notNull(),
  name: varchar("name", { length: 500 }).notNull(),
  description: text("description"),
  priceModel: varchar("price_model", { length: 50 }).default("fixed"),
  price: decimal("price", { precision: 10, scale: 2 }),
  priceUnit: varchar("price_unit", { length: 50 }),
  images: json("images").$type<string[]>().default([]),
  location: varchar("location", { length: 255 }),
  city: varchar("city", { length: 100 }),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  totalReviews: integer("total_reviews").default(0),
  isAvailable: boolean("is_available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Equipment Listings
export const equipmentListings = pgTable("equipment_listings", {
  id: serial("id").primaryKey(),
  ownerId: integer("owner_id")
    .references(() => sellerProfiles.id)
    .notNull(),
  name: varchar("name", { length: 500 }).notNull(),
  equipmentType: varchar("equipment_type", { length: 255 }),
  description: text("description"),
  pricePerDay: decimal("price_per_day", { precision: 10, scale: 2 }),
  pricePerHour: decimal("price_per_hour", { precision: 10, scale: 2 }),
  images: json("images").$type<string[]>().default([]),
  location: varchar("location", { length: 255 }),
  city: varchar("city", { length: 100 }),
  isAvailable: boolean("is_available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Addresses
export const addresses = pgTable("addresses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  addressLine1: text("address_line1").notNull(),
  addressLine2: text("address_line2"),
  city: varchar("city", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }).notNull(),
  pincode: varchar("pincode", { length: 10 }).notNull(),
  isDefault: boolean("is_default").default(false),
});

// Cart
export const cart = pgTable("cart", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  productId: integer("product_id").references(() => products.id),
  quantity: integer("quantity").default(1),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Wishlist
export const wishlist = pgTable("wishlist", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  productId: integer("product_id")
    .references(() => products.id)
    .notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Orders
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  orderNumber: varchar("order_number", { length: 50 }).notNull().unique(),
  status: orderStatusEnum("status").default("pending"),
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  deliveryCharge: decimal("delivery_charge", { precision: 10, scale: 2 }).default("0"),
  discount: decimal("discount", { precision: 10, scale: 2 }).default("0"),
  tax: decimal("tax", { precision: 10, scale: 2 }).default("0"),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  addressId: integer("address_id").references(() => addresses.id),
  paymentMethod: paymentMethodEnum("payment_method"),
  paymentStatus: paymentStatusEnum("payment_status").default("pending"),
  notes: text("notes"),
  estimatedDelivery: timestamp("estimated_delivery"),
  deliveredAt: timestamp("delivered_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order Items
export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .references(() => orders.id)
    .notNull(),
  productId: integer("product_id").references(() => products.id),
  productName: varchar("product_name", { length: 500 }).notNull(),
  productImage: text("product_image"),
  sellerId: integer("seller_id").references(() => sellerProfiles.id),
  quantity: integer("quantity").notNull(),
  priceAtTime: decimal("price_at_time", { precision: 10, scale: 2 }).notNull(),
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
});

// Reviews
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  productId: integer("product_id").references(() => products.id),
  sellerId: integer("seller_id").references(() => sellerProfiles.id),
  orderId: integer("order_id").references(() => orders.id),
  rating: integer("rating").notNull(),
  title: varchar("title", { length: 255 }),
  comment: text("comment"),
  isVerifiedPurchase: boolean("is_verified_purchase").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id")
    .references(() => users.id)
    .notNull(),
  receiverId: integer("receiver_id")
    .references(() => users.id)
    .notNull(),
  productId: integer("product_id").references(() => products.id),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Notifications
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  type: varchar("type", { length: 100 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message"),
  isRead: boolean("is_read").default(false),
  data: json("data"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Bookings (for services/equipment)
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  serviceId: integer("service_id").references(() => serviceListings.id),
  equipmentId: integer("equipment_id").references(() => equipmentListings.id),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  status: varchar("status", { length: 50 }).default("pending"),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// AI Recommendations
export const aiRecommendations = pgTable("ai_recommendations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  cropType: varchar("crop_type", { length: 255 }),
  growthStage: varchar("growth_stage", { length: 255 }),
  budget: decimal("budget", { precision: 10, scale: 2 }),
  location: varchar("location", { length: 255 }),
  recommendations: json("recommendations").$type<
    Array<{ productId: number; matchScore: number; reason: string }>
  >(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Search History
export const searchHistory = pgTable("search_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  query: varchar("query", { length: 500 }).notNull(),
  resultsCount: integer("results_count"),
  createdAt: timestamp("created_at").defaultNow(),
});

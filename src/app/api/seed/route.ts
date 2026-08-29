import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  users,
  sellerProfiles,
  categories,
  products,
  produceListings,
  wasteListings,
  serviceListings,
  equipmentListings,
  reviews,
} from "@/db/schema";
import bcrypt from "bcryptjs";

export async function POST() {
  try {
    // Clear existing data
    await db.delete(reviews);
    await db.delete(wasteListings);
    await db.delete(produceListings);
    await db.delete(serviceListings);
    await db.delete(equipmentListings);
    await db.delete(products);
    await db.delete(sellerProfiles);
    await db.delete(categories);
    await db.delete(users);

    // Create categories
    const categoryData = [
      { name: "Seeds & Plants", slug: "seeds-plants", icon: "🌱", description: "Vegetable seeds, fruit plants, flower seeds, nursery plants", sortOrder: 1 },
      { name: "Fertilizers & Crop Care", slug: "fertilizers", icon: "🧪", description: "Organic fertilizers, biofertilizers, soil conditioners, compost", sortOrder: 2 },
      { name: "Farm Equipment", slug: "farm-equipment", icon: "🚜", description: "Sprayers, pumps, harvesters, farming tools, irrigation equipment", sortOrder: 3 },
      { name: "Fresh Produce", slug: "fresh-produce", icon: "🌾", description: "Vegetables, fruits, rice, pulses, millets, spices", sortOrder: 4 },
      { name: "Agricultural Waste", slug: "agri-waste", icon: "♻️", description: "Rice straw, coconut husk, groundnut shells, banana stems, biomass", sortOrder: 5 },
      { name: "Agricultural Services", slug: "agri-services", icon: "🛠️", description: "Tractor rental, equipment rental, transport, soil testing", sortOrder: 6 },
      { name: "Pesticides & Protection", slug: "pesticides", icon: "🛡️", description: "Organic pesticides, biopesticides, fungicides", sortOrder: 7 },
      { name: "Irrigation", slug: "irrigation", icon: "💧", description: "Drip irrigation, sprinklers, pumps, pipes", sortOrder: 8 },
    ];

    const insertedCats = await db.insert(categories).values(categoryData).returning();
    const catMap: Record<string, number> = {};
    insertedCats.forEach((c) => { catMap[c.slug] = c.id; });

    // Create users
    const passwordHash = await bcrypt.hash("password123", 10);

    const userData = [
      { name: "Admin User", email: "admin@agribazzer.com", role: "admin" as const, city: "Chennai", state: "Tamil Nadu" },
      { name: "Rajesh Kumar Farm", email: "rajesh@agribazzer.com", role: "seller" as const, city: "Salem", state: "Tamil Nadu" },
      { name: "Priya Organic Store", email: "priya@agribazzer.com", role: "seller" as const, city: "Coimbatore", state: "Tamil Nadu" },
      { name: "Muthu Agri Supplies", email: "muthu@agribazzer.com", role: "seller" as const, city: "Madurai", state: "Tamil Nadu" },
      { name: "Green Valley Seeds", email: "greenvalley@agribazzer.com", role: "seller" as const, city: "Trichy", state: "Tamil Nadu" },
      { name: "Lakshmi Produce", email: "lakshmi@agribazzer.com", role: "seller" as const, city: "Erode", state: "Tamil Nadu" },
      { name: "Karnataka Agri Hub", email: "karnatakaagri@agribazzer.com", role: "seller" as const, city: "Mysuru", state: "Karnataka" },
      { name: "Punjab Tractor Services", email: "punjabtractor@agribazzer.com", role: "service_provider" as const, city: "Ludhiana", state: "Punjab" },
      { name: "Ravi Kumar", email: "ravi@agribazzer.com", role: "customer" as const, city: "Salem", state: "Tamil Nadu" },
      { name: "Anitha Devi", email: "anitha@agribazzer.com", role: "customer" as const, city: "Coimbatore", state: "Tamil Nadu" },
    ];

    const insertedUsers = await db.insert(users).values(
      userData.map((u) => ({ ...u, passwordHash, isVerified: true, isActive: true }))
    ).returning();

    // Create seller profiles
    const sellerData = [
      { userId: insertedUsers[1].id, storeName: "Rajesh Kumar Farm Store", city: "Salem", state: "Tamil Nadu", rating: "4.8", totalOrders: 245, successfulOrders: 238, totalReviews: 89, status: "approved" as const, isVerified: true, storeDescription: "Quality seeds, fertilizers and farm equipment from Salem since 2015" },
      { userId: insertedUsers[2].id, storeName: "Priya Organic Bazaar", city: "Coimbatore", state: "Tamil Nadu", rating: "4.9", totalOrders: 412, successfulOrders: 405, totalReviews: 156, status: "approved" as const, isVerified: true, storeDescription: "100% certified organic products. No chemicals, all natural." },
      { userId: insertedUsers[3].id, storeName: "Muthu Agri Supplies", city: "Madurai", state: "Tamil Nadu", rating: "4.6", totalOrders: 178, successfulOrders: 170, totalReviews: 67, status: "approved" as const, isVerified: true, storeDescription: "Complete agricultural supplies for all crop types" },
      { userId: insertedUsers[4].id, storeName: "Green Valley Seeds Co.", city: "Trichy", state: "Tamil Nadu", rating: "4.7", totalOrders: 320, successfulOrders: 310, totalReviews: 120, status: "approved" as const, isVerified: true, storeDescription: "Premium seeds for vegetables, fruits and field crops" },
      { userId: insertedUsers[5].id, storeName: "Lakshmi Fresh Produce", city: "Erode", state: "Tamil Nadu", rating: "4.5", totalOrders: 89, successfulOrders: 84, totalReviews: 34, status: "approved" as const, isVerified: false, storeDescription: "Direct from farm fresh vegetables and fruits" },
      { userId: insertedUsers[6].id, storeName: "Karnataka Agri Hub", city: "Mysuru", state: "Karnataka", rating: "4.4", totalOrders: 143, successfulOrders: 137, totalReviews: 52, status: "approved" as const, isVerified: true, storeDescription: "Agricultural products from Karnataka's rich farming belt" },
      { userId: insertedUsers[7].id, storeName: "Punjab Tractor Services", city: "Ludhiana", state: "Punjab", rating: "4.9", totalOrders: 567, successfulOrders: 562, totalReviews: 234, status: "approved" as const, isVerified: true, storeDescription: "Professional tractor and harvester services across North India" },
    ];

    const insertedSellers = await db.insert(sellerProfiles).values(sellerData).returning();

    // Create products
    const productData = [
      // Seeds
      { sellerId: insertedSellers[3].id, categoryId: catMap["seeds-plants"], name: "Tomato Hybrid Seeds - Arka Rakshak", shortDescription: "High yield hybrid tomato seeds resistant to viral diseases", description: "Arka Rakshak is a IIHR developed hybrid variety. Excellent field tolerance to ToLCV and bacterial wilt. Suitable for open field and protected cultivation. Average yield: 70-80 tonnes/ha.", price: "285", mrp: "320", unit: "10g packet", stock: 500, images: ["https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Trichy, Tamil Nadu", city: "Trichy", rating: "4.8", totalReviews: 45, isFeatured: true, tags: ["tomato", "seeds", "hybrid", "vegetable"] },
      { sellerId: insertedSellers[1].id, categoryId: catMap["seeds-plants"], name: "Organic Brinjal Seeds - Pusa Purple Long", shortDescription: "Traditional variety, high yielding organic brinjal seeds", description: "Long purple brinjal, suitable for all seasons in Tamil Nadu. Average fruit weight: 150-200g. Days to harvest: 65-70 days from transplanting.", price: "85", mrp: "100", unit: "5g packet", stock: 800, images: ["https://images.pexels.com/photos/321522/pexels-photo-321522.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: true, location: "Salem, Tamil Nadu", city: "Salem", rating: "4.6", totalReviews: 28, isFeatured: false, tags: ["brinjal", "seeds", "organic", "vegetable"] },
      // Fertilizers
      { sellerId: insertedSellers[1].id, categoryId: catMap["fertilizers"], name: "NPK 19:19:19 Water Soluble Fertilizer", shortDescription: "Balanced NPK for all crops - foliar and drip application", description: "Fully water soluble NPK 19:19:19 fertilizer. Suitable for all crops in all growth stages. Can be used as foliar spray or through drip irrigation. Contains micronutrients.", price: "890", mrp: "1050", unit: "1 kg", stock: 300, images: ["https://images.pexels.com/photos/4503273/pexels-photo-4503273.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Salem, Tamil Nadu", city: "Salem", rating: "4.7", totalReviews: 67, isFeatured: true, tags: ["npk", "fertilizer", "water-soluble"] },
      { sellerId: insertedSellers[1].id, categoryId: catMap["fertilizers"], name: "Organic Vermicompost - Premium Grade", shortDescription: "100% organic vermicompost for healthy soil and crops", description: "Premium quality vermicompost made from farm organic waste. Rich in humus, nitrogen, phosphorus and potassium. Improves soil structure and water retention. Certified organic.", price: "180", mrp: "220", unit: "5 kg bag", stock: 1200, images: ["https://images.pexels.com/photos/4503742/pexels-photo-4503742.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: true, location: "Salem, Tamil Nadu", city: "Salem", rating: "4.9", totalReviews: 112, isFeatured: true, tags: ["vermicompost", "organic", "fertilizer", "soil"] },
      { sellerId: insertedSellers[1].id, categoryId: catMap["fertilizers"], name: "Neem Cake Powder - Organic Pest Control", shortDescription: "Neem cake for soil enrichment and pest control", description: "Cold-pressed neem cake powder. Controls soil-borne pests and nematodes. Improves soil nitrogen. Apply 100-150 kg/acre at planting time. Safe for humans and beneficial insects.", price: "320", mrp: "380", unit: "5 kg", stock: 450, images: ["https://images.pexels.com/photos/4503273/pexels-photo-4503273.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: true, location: "Salem, Tamil Nadu", city: "Salem", rating: "4.5", totalReviews: 34, isFeatured: false, tags: ["neem", "organic", "pest control", "soil"] },
      // Equipment
      { sellerId: insertedSellers[2].id, categoryId: catMap["farm-equipment"], name: "Knapsack Power Sprayer 20L - Honda Engine", shortDescription: "High performance power sprayer for farm crop protection", description: "20 liter capacity knapsack sprayer with Honda GX35 engine. Flow rate: 3-4 liters/minute. Suitable for all field crops, orchards and plantations. Adjustable nozzle.", price: "8500", mrp: "9800", unit: "piece", stock: 45, images: ["https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Coimbatore, Tamil Nadu", city: "Coimbatore", rating: "4.6", totalReviews: 23, isFeatured: true, tags: ["sprayer", "equipment", "farm tools"] },
      { sellerId: insertedSellers[2].id, categoryId: catMap["irrigation"], name: "Drip Irrigation Kit - 1 Acre Complete Set", shortDescription: "Complete drip irrigation system for 1 acre with installation guide", description: "Complete drip irrigation set for 1 acre. Includes main pipeline, sub-main, laterals, emitters (2 LPH), filter, pressure gauge and connectors. Suitable for vegetables, fruits and flowers. BIS certified.", price: "12500", mrp: "15000", unit: "set", stock: 30, images: ["https://images.pexels.com/photos/4481325/pexels-photo-4481325.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Coimbatore, Tamil Nadu", city: "Coimbatore", rating: "4.8", totalReviews: 41, isFeatured: true, tags: ["drip irrigation", "irrigation", "water saving"] },
      // Fresh Produce
      { sellerId: insertedSellers[4].id, categoryId: catMap["fresh-produce"], name: "Fresh Tomato - Grade A (Salem)", shortDescription: "Farm fresh grade A tomatoes harvested today", description: "Fresh Grade A tomatoes directly from Salem farms. Harvested this morning. Firm, bright red color. Average weight 80-100g per fruit. Suitable for all culinary uses and processing.", price: "32", mrp: "40", unit: "kg", stock: 2000, images: ["https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "produce" as const, isOrganic: false, location: "Erode, Tamil Nadu", city: "Erode", rating: "4.5", totalReviews: 18, isFeatured: true, tags: ["tomato", "fresh", "vegetables", "grade-a"] },
      { sellerId: insertedSellers[4].id, categoryId: catMap["fresh-produce"], name: "Fresh Coconut - Salem Variety", shortDescription: "Fresh tender coconuts from organic farm", description: "Fresh coconuts harvested from our farm in Erode. 3-4 months old tender coconuts. Average water content 300-400ml per nut. No artificial ripening.", price: "28", mrp: "35", unit: "piece", stock: 5000, images: ["https://images.pexels.com/photos/4099237/pexels-photo-4099237.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "produce" as const, isOrganic: true, location: "Erode, Tamil Nadu", city: "Erode", rating: "4.7", totalReviews: 32, isFeatured: false, tags: ["coconut", "fresh", "organic"] },
      { sellerId: insertedSellers[5].id, categoryId: catMap["fresh-produce"], name: "Organic Banana - Nendran Variety", shortDescription: "Premium organic Nendran bananas from Mysuru", description: "Certified organic Nendran bananas. High potassium content. Suitable for cooking and fresh consumption. Average bunch weight 8-10 kg.", price: "65", mrp: "80", unit: "kg", stock: 800, images: ["https://images.pexels.com/photos/1093038/pexels-photo-1093038.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "produce" as const, isOrganic: true, location: "Mysuru, Karnataka", city: "Mysuru", rating: "4.6", totalReviews: 25, isFeatured: false, tags: ["banana", "organic", "nendran", "fruit"] },
      // More products
      { sellerId: insertedSellers[0].id, categoryId: catMap["seeds-plants"], name: "Paddy Seeds - ADT 43 (High Yield)", shortDescription: "High yielding paddy variety for Tamil Nadu conditions", description: "ADT 43 is a popular high-yielding paddy variety. Duration: 105 days. Average yield: 5.5–6 tonnes/hectare. Suitable for Kuruvai and Samba seasons. Certified seeds from TNAU.", price: "48", mrp: "55", unit: "kg", stock: 2000, images: ["https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Madurai, Tamil Nadu", city: "Madurai", rating: "4.7", totalReviews: 56, isFeatured: true, tags: ["paddy", "seeds", "rice", "adt43"] },
      { sellerId: insertedSellers[0].id, categoryId: catMap["fertilizers"], name: "Bio-Fertilizer Pack - Rhizobium + PSB + KMB", shortDescription: "Triple bio-fertilizer combo for nitrogen fixation and phosphorus solubilization", description: "Pack contains: Rhizobium (200g), Phosphate Solubilizing Bacteria / PSB (200g), Potassium Mobilizing Bacteria / KMB (200g). Treat seeds or apply to soil before planting. Increases yield 10-20%.", price: "150", mrp: "180", unit: "combo pack", stock: 600, images: ["https://images.pexels.com/photos/4503273/pexels-photo-4503273.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: true, location: "Madurai, Tamil Nadu", city: "Madurai", rating: "4.4", totalReviews: 29, isFeatured: false, tags: ["biofertilizer", "rhizobium", "organic"] },
      { sellerId: insertedSellers[5].id, categoryId: catMap["farm-equipment"], name: "Manual Seed Drill - 7 Row", shortDescription: "Manual operated 7-row seed drill for small farms", description: "7-row manual seed drill for sowing seeds at uniform depth and spacing. Suitable for paddy, wheat, groundnut and other field crops. Rust-proof body. Easy to maintain.", price: "4200", mrp: "5000", unit: "piece", stock: 20, images: ["https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Mysuru, Karnataka", city: "Mysuru", rating: "4.3", totalReviews: 17, isFeatured: false, tags: ["seed drill", "equipment", "sowing"] },
      { sellerId: insertedSellers[3].id, categoryId: catMap["seeds-plants"], name: "Chilli Seeds - K1 Hybrid (High Pungency)", shortDescription: "High pungency K1 hybrid chilli seeds for good yield", description: "K1 hybrid chilli seeds from TNAU. Fruit length: 10-12 cm. Days to maturity: 75-80 days. High pungency (>30,000 SHU). Suitable for both green and red chilli harvest.", price: "320", mrp: "380", unit: "10g packet", stock: 350, images: ["https://images.pexels.com/photos/18392977/pexels-photo-18392977.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Trichy, Tamil Nadu", city: "Trichy", rating: "4.9", totalReviews: 78, isFeatured: true, tags: ["chilli", "seeds", "hybrid", "spice"] },
      { sellerId: insertedSellers[2].id, categoryId: catMap["fertilizers"], name: "Seaweed Extract Growth Promoter - Liquid", shortDescription: "Liquid seaweed extract for faster plant growth", description: "Concentrated seaweed extract (Ascophyllum nodosum). Contains natural growth hormones, cytokinins, betaines and alginic acid. Promotes root development, flowering and fruit set. 100% organic.", price: "450", mrp: "550", unit: "500ml bottle", stock: 200, images: ["https://images.pexels.com/photos/4503742/pexels-photo-4503742.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: true, location: "Coimbatore, Tamil Nadu", city: "Coimbatore", rating: "4.8", totalReviews: 43, isFeatured: false, tags: ["seaweed", "organic", "growth promoter"] },
      { sellerId: insertedSellers[4].id, categoryId: catMap["fresh-produce"], name: "Fresh Green Beans - 500g Bundle", shortDescription: "Fresh farm picked green beans, ready to cook", description: "Farm fresh green beans picked daily. Crisp, tender pods. Pesticide residue free. Ideal for cooking and salads. Available in 500g bundles.", price: "38", mrp: "50", unit: "500g", stock: 300, images: ["https://images.pexels.com/photos/321522/pexels-photo-321522.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "produce" as const, isOrganic: false, location: "Erode, Tamil Nadu", city: "Erode", rating: "4.4", totalReviews: 12, isFeatured: false, tags: ["beans", "fresh", "vegetables"] },
      { sellerId: insertedSellers[0].id, categoryId: catMap["seeds-plants"], name: "Groundnut Seeds - CO 7 (Bold Variety)", shortDescription: "High oil content CO7 groundnut seeds certified", description: "CO7 groundnut variety. Shelling percentage: 70-72%. Oil content: 48-50%. Duration: 100-105 days. Average pod yield: 2200-2500 kg/ha. Good drought tolerance.", price: "95", mrp: "110", unit: "kg", stock: 1500, images: ["https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Madurai, Tamil Nadu", city: "Madurai", rating: "4.6", totalReviews: 38, isFeatured: false, tags: ["groundnut", "seeds", "oilseed"] },
      { sellerId: insertedSellers[1].id, categoryId: catMap["farm-equipment"], name: "Solar Powered Water Pump - 1HP", shortDescription: "Eco-friendly solar pump for irrigation", description: "1HP solar powered submersible pump. Works on 600-800W solar panel. Suitable for bore wells up to 100 feet depth. Discharge: 10,000 liters/hour. No electricity bill.", price: "28000", mrp: "32000", unit: "set", stock: 15, images: ["https://images.pexels.com/photos/4481325/pexels-photo-4481325.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Coimbatore, Tamil Nadu", city: "Coimbatore", rating: "4.7", totalReviews: 19, isFeatured: true, tags: ["solar pump", "irrigation", "eco-friendly"] },
      { sellerId: insertedSellers[2].id, categoryId: catMap["fertilizers"], name: "Soil Testing Kit - DIY Home Test", shortDescription: "Test your soil NPK, pH at home with this easy kit", description: "Easy-to-use soil testing kit. Tests: pH, Nitrogen (N), Phosphorus (P), Potassium (K). 25 tests per kit. Results in 30 minutes. Includes color chart guide.", price: "485", mrp: "600", unit: "kit", stock: 120, images: ["https://images.pexels.com/photos/4503742/pexels-photo-4503742.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Coimbatore, Tamil Nadu", city: "Coimbatore", rating: "4.5", totalReviews: 51, isFeatured: false, tags: ["soil test", "testing kit", "farm tool"] },
      { sellerId: insertedSellers[3].id, categoryId: catMap["seeds-plants"], name: "Watermelon Seeds - Sugar Baby F1", shortDescription: "Sweet compact watermelon variety, high sugar content", description: "Sugar Baby F1 hybrid watermelon seeds. Fruit weight: 4-6 kg. Brix: 12-14%. Days to harvest: 80-85 days from transplanting. Deep red flesh, thin rind. High market demand.", price: "195", mrp: "240", unit: "10g packet", stock: 420, images: ["https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg?auto=compress&cs=tinysrgb&w=400"], listingType: "product" as const, isOrganic: false, location: "Trichy, Tamil Nadu", city: "Trichy", rating: "4.7", totalReviews: 36, isFeatured: false, tags: ["watermelon", "seeds", "fruit", "hybrid"] },
    ];

    const insertedProducts = await db.insert(products).values(productData).returning();

    // Create produce listings
    const produceData = [
      { sellerId: insertedSellers[0].id, cropName: "Fresh Tomato", variety: "Hybrid Red", quantity: "500", unit: "kg", pricePerUnit: "28", grade: "A", description: "Fresh tomatoes harvested this morning from Salem farm", images: ["https://images.pexels.com/photos/1327838/pexels-photo-1327838.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Madurai, Tamil Nadu", city: "Madurai" },
      { sellerId: insertedSellers[4].id, cropName: "Banana - Nendran", variety: "Nendran", quantity: "800", unit: "kg", pricePerUnit: "62", grade: "A", description: "Premium Nendran bananas ready for bulk purchase", images: ["https://images.pexels.com/photos/1093038/pexels-photo-1093038.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Erode, Tamil Nadu", city: "Erode" },
      { sellerId: insertedSellers[5].id, cropName: "Paddy (Raw Rice)", variety: "ADT 43", quantity: "5000", unit: "kg", pricePerUnit: "22", grade: "A", description: "Fresh harvest paddy from Mysuru fields. Moisture: 14%. Ready for milling.", images: ["https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Mysuru, Karnataka", city: "Mysuru" },
      { sellerId: insertedSellers[0].id, cropName: "Groundnut", variety: "CO 7 Bold", quantity: "1200", unit: "kg", pricePerUnit: "58", grade: "A", description: "Freshly harvested CO7 groundnuts. Cleaned and sorted. High oil content.", images: ["https://images.pexels.com/photos/4503273/pexels-photo-4503273.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Madurai, Tamil Nadu", city: "Madurai" },
      { sellerId: insertedSellers[1].id, cropName: "Coconut", variety: "Tall Variety", quantity: "3000", unit: "nos", pricePerUnit: "25", grade: "A", description: "Matured coconuts for copra making and edible use. Average weight 700g.", images: ["https://images.pexels.com/photos/4099237/pexels-photo-4099237.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Salem, Tamil Nadu", city: "Salem" },
      { sellerId: insertedSellers[3].id, cropName: "Chilli (Dry Red)", variety: "K1 Hybrid", quantity: "200", unit: "kg", pricePerUnit: "185", grade: "A", description: "Premium dried red chilli. High pungency. Sorted and cleaned.", images: ["https://images.pexels.com/photos/18392977/pexels-photo-18392977.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Trichy, Tamil Nadu", city: "Trichy" },
      { sellerId: insertedSellers[4].id, cropName: "Fresh Onion", variety: "Aggregatum", quantity: "2000", unit: "kg", pricePerUnit: "18", grade: "B", description: "Medium size onions. Suitable for wholesale. Good shelf life.", images: ["https://images.pexels.com/photos/321522/pexels-photo-321522.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Erode, Tamil Nadu", city: "Erode" },
      { sellerId: insertedSellers[5].id, cropName: "Maize / Corn", variety: "Pioneer 30B11", quantity: "8000", unit: "kg", pricePerUnit: "14", grade: "A", description: "Fresh harvest maize. Dry. Suitable for feed and food industries.", images: ["https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Mysuru, Karnataka", city: "Mysuru" },
      { sellerId: insertedSellers[2].id, cropName: "Fresh Turmeric", variety: "Salem", quantity: "400", unit: "kg", pricePerUnit: "95", grade: "A", description: "Salem variety fresh turmeric. High curcumin content. Export quality.", images: ["https://images.pexels.com/photos/4503742/pexels-photo-4503742.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Coimbatore, Tamil Nadu", city: "Coimbatore" },
      { sellerId: insertedSellers[1].id, cropName: "Bitter Gourd", variety: "Green Long", quantity: "150", unit: "kg", pricePerUnit: "35", grade: "A", description: "Fresh bitter gourd. Dark green, firm texture. Harvested daily.", images: ["https://images.pexels.com/photos/321522/pexels-photo-321522.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Salem, Tamil Nadu", city: "Salem" },
    ];

    await db.insert(produceListings).values(produceData.map((p) => ({
      ...p,
      isAvailable: true,
      harvestDate: new Date(),
    })));

    // Waste listings
    const wasteData = [
      { sellerId: insertedSellers[0].id, wasteType: "Rice Straw", quantity: "5000", unit: "kg", pricePerUnit: "2.5", condition: "dry", description: "Dry rice straw from Samba season harvest. Well stored, low moisture.", images: ["https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Madurai, Tamil Nadu", city: "Madurai", possibleUses: ["Mushroom cultivation", "Cattle bedding", "Compost", "Biogas"] },
      { sellerId: insertedSellers[5].id, wasteType: "Coconut Husk", quantity: "3000", unit: "kg", pricePerUnit: "3.5", condition: "fresh", description: "Fresh coconut husks from coconut processing. Available in bulk.", images: ["https://images.pexels.com/photos/4099237/pexels-photo-4099237.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Mysuru, Karnataka", city: "Mysuru", possibleUses: ["Coir fiber making", "Cocopeat production", "Vermicompost"] },
      { sellerId: insertedSellers[0].id, wasteType: "Groundnut Shells", quantity: "2000", unit: "kg", pricePerUnit: "1.8", condition: "dry", description: "Dry groundnut shells from oil mill. High calorific value.", images: ["https://images.pexels.com/photos/4503273/pexels-photo-4503273.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Madurai, Tamil Nadu", city: "Madurai", possibleUses: ["Biomass fuel", "Briquette making", "Animal feed supplement"] },
      { sellerId: insertedSellers[4].id, wasteType: "Banana Stem", quantity: "800", unit: "kg", pricePerUnit: "1.2", condition: "fresh", description: "Fresh banana pseudo-stems after fruit harvest. Good for fiber extraction.", images: ["https://images.pexels.com/photos/35188814/pexels-photo-35188814.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Erode, Tamil Nadu", city: "Erode", possibleUses: ["Banana fiber", "Biogas", "Compost"] },
      { sellerId: insertedSellers[5].id, wasteType: "Maize Residue (Stalks + Cobs)", quantity: "10000", unit: "kg", pricePerUnit: "0.8", condition: "dry", description: "Mixed maize residue including stalks and cobs. Suitable for energy/compost.", images: ["https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Mysuru, Karnataka", city: "Mysuru", possibleUses: ["Silage", "Briquette", "Compost", "Mushroom"] },
      { sellerId: insertedSellers[1].id, wasteType: "Sugarcane Bagasse", quantity: "4000", unit: "kg", pricePerUnit: "2.0", condition: "dry", description: "Dry bagasse from sugarcane processing. Good for bioethanol or paper making.", images: ["https://images.pexels.com/photos/1595104/pexels-photo-1595104.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Salem, Tamil Nadu", city: "Salem", possibleUses: ["Bagasse paper", "Bioethanol", "Particle board", "Compost"] },
      { sellerId: insertedSellers[2].id, wasteType: "Organic Farm Waste (Mixed)", quantity: "1500", unit: "kg", pricePerUnit: "1.0", condition: "mixed", description: "Mixed organic farm waste from vegetable farm. Suitable for composting.", images: ["https://images.pexels.com/photos/4503742/pexels-photo-4503742.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Coimbatore, Tamil Nadu", city: "Coimbatore", possibleUses: ["Compost", "Biogas", "Vermicompost"] },
      { sellerId: insertedSellers[3].id, wasteType: "Coconut Shell", quantity: "2500", unit: "kg", pricePerUnit: "5.5", condition: "dry", description: "Dry coconut shells from copra making unit. Good for activated carbon production.", images: ["https://images.pexels.com/photos/4099237/pexels-photo-4099237.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Trichy, Tamil Nadu", city: "Trichy", possibleUses: ["Activated carbon", "Handicrafts", "Biomass fuel"] },
    ];

    await db.insert(wasteListings).values(wasteData.map((w) => ({
      ...w,
      isAvailable: true,
    })));

    // Services
    const serviceData = [
      { providerId: insertedSellers[6].id, serviceType: "tractor", name: "Tractor Ploughing Service - 35HP", description: "35HP tractor available for field preparation. Rotavator, disc harrow and MB plough attachments available.", priceModel: "hourly", price: "850", priceUnit: "per hour", images: ["https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Ludhiana, Punjab", city: "Ludhiana", rating: "4.9", totalReviews: 89 },
      { providerId: insertedSellers[6].id, serviceType: "transport", name: "Agricultural Produce Transport - Mini Truck", description: "5-tonne mini truck for farm produce transport. Covered vehicle to prevent damage.", priceModel: "per_km", price: "25", priceUnit: "per km", images: ["https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Ludhiana, Punjab", city: "Ludhiana", rating: "4.7", totalReviews: 56 },
      { providerId: insertedSellers[2].id, serviceType: "soil_testing", name: "Comprehensive Soil Testing Service", description: "Complete soil analysis: NPK, pH, organic carbon, micronutrients (Fe, Zn, Cu, Mn, B). Report in 5-7 days.", priceModel: "fixed", price: "750", priceUnit: "per sample", images: ["https://images.pexels.com/photos/4503742/pexels-photo-4503742.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Coimbatore, Tamil Nadu", city: "Coimbatore", rating: "4.8", totalReviews: 34 },
      { providerId: insertedSellers[1].id, serviceType: "sprayer", name: "Drone Spraying Service - Agriculture", description: "Agricultural drone spraying for pesticide and fertilizer application. Coverage: 1 acre in 15 minutes. Precise and efficient.", priceModel: "per_acre", price: "550", priceUnit: "per acre", images: ["https://images.pexels.com/photos/4481325/pexels-photo-4481325.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Salem, Tamil Nadu", city: "Salem", rating: "4.9", totalReviews: 45 },
      { providerId: insertedSellers[6].id, serviceType: "harvester", name: "Combine Harvester - Paddy & Wheat", description: "Modern combine harvester for paddy and wheat. Capacity: 1-1.5 acres/hour. Seasonal availability.", priceModel: "per_acre", price: "1800", priceUnit: "per acre", images: ["https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Ludhiana, Punjab", city: "Ludhiana", rating: "4.8", totalReviews: 78 },
      { providerId: insertedSellers[5].id, serviceType: "irrigation", name: "Drip Irrigation Installation Service", description: "Complete drip irrigation installation service. Design, supply and installation. Includes 1-year maintenance.", priceModel: "per_acre", price: "15000", priceUnit: "per acre", images: ["https://images.pexels.com/photos/4481325/pexels-photo-4481325.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Mysuru, Karnataka", city: "Mysuru", rating: "4.6", totalReviews: 23 },
    ];

    await db.insert(serviceListings).values(serviceData.map((s) => ({
      ...s,
      isAvailable: true,
    })));

    // Equipment
    const equipmentData = [
      { ownerId: insertedSellers[6].id, name: "Mahindra 575 DI Tractor - For Rent", equipmentType: "tractor", description: "45HP Mahindra 575 DI tractor. Good condition. Available with driver or without.", pricePerDay: "3500", pricePerHour: "500", images: ["https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Ludhiana, Punjab", city: "Ludhiana" },
      { ownerId: insertedSellers[1].id, name: "Power Weeder - For Rent", equipmentType: "weeder", description: "7HP power weeder. Suitable for paddy, sugarcane and vegetable farms.", pricePerDay: "600", pricePerHour: "100", images: ["https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Salem, Tamil Nadu", city: "Salem" },
      { ownerId: insertedSellers[2].id, name: "Rotavator - 5 Feet", equipmentType: "rotavator", description: "5-foot rotavator attachment. Works with 35HP+ tractors. Good for field preparation.", pricePerDay: "1200", pricePerHour: "180", images: ["https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Coimbatore, Tamil Nadu", city: "Coimbatore" },
      { ownerId: insertedSellers[6].id, name: "Rice Transplanter - 4-Row", equipmentType: "transplanter", description: "4-row rice transplanter. Reduces labor cost by 60%. Available during planting season.", pricePerDay: "2800", pricePerHour: "400", images: ["https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Ludhiana, Punjab", city: "Ludhiana" },
      { ownerId: insertedSellers[5].id, name: "Groundnut Digger - Tractor Mounted", equipmentType: "digger", description: "Tractor-mounted groundnut digger. Reduces harvest time significantly. Good for large farms.", pricePerDay: "1500", pricePerHour: "220", images: ["https://images.pexels.com/photos/2252584/pexels-photo-2252584.jpeg?auto=compress&cs=tinysrgb&w=400"], location: "Mysuru, Karnataka", city: "Mysuru" },
    ];

    await db.insert(equipmentListings).values(equipmentData.map((e) => ({
      ...e,
      isAvailable: true,
    })));

    // Reviews
    const reviewData = [
      { userId: insertedUsers[8].id, productId: insertedProducts[0].id, sellerId: insertedSellers[3].id, rating: 5, title: "Excellent germination rate", comment: "Got 95%+ germination. Plants are healthy and vigorous. Very happy with this purchase.", isVerifiedPurchase: true },
      { userId: insertedUsers[9].id, productId: insertedProducts[2].id, sellerId: insertedSellers[1].id, rating: 5, title: "Best NPK fertilizer", comment: "Excellent quality fertilizer. Visible improvement in crop health within 2 weeks.", isVerifiedPurchase: true },
      { userId: insertedUsers[8].id, productId: insertedProducts[3].id, sellerId: insertedSellers[1].id, rating: 5, title: "Pure organic, great quality", comment: "Rich dark vermicompost. Smell good, rich in earthworm castings. My plants love it.", isVerifiedPurchase: false },
      { userId: insertedUsers[9].id, productId: insertedProducts[5].id, sellerId: insertedSellers[2].id, rating: 4, title: "Good quality sprayer", comment: "Solid build quality. Engine starts easily. Good pressure. Worth the money.", isVerifiedPurchase: true },
      { userId: insertedUsers[8].id, productId: insertedProducts[6].id, sellerId: insertedSellers[2].id, rating: 5, title: "Excellent drip system", comment: "Complete kit with good quality pipes. Easy to install. Water saving is remarkable.", isVerifiedPurchase: true },
    ];

    await db.insert(reviews).values(reviewData);

    return NextResponse.json({
      success: true,
      message: "Demo data seeded successfully",
      counts: {
        users: insertedUsers.length,
        sellers: insertedSellers.length,
        categories: insertedCats.length,
        products: insertedProducts.length,
        produce: produceData.length,
        waste: wasteData.length,
        services: serviceData.length,
        equipment: equipmentData.length,
        reviews: reviewData.length,
      },
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: "Seeding failed", details: String(error) },
      { status: 500 }
    );
  }
}

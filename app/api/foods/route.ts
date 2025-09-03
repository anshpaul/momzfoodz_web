import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import FoodItem from "@/models/FoodItem";
import Restaurant from "@/models/Restaurant";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Get all food items with filtering options
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    
    // Get query parameters for filtering
    const url = new URL(req.url);
    const restaurantId = url.searchParams.get("restaurantId");
    const category = url.searchParams.get("category");
    const isSpecial = url.searchParams.get("isSpecial");
    const search = url.searchParams.get("search");
    
    // Build query
    const query: any = {};
    if (restaurantId) query.restaurantId = restaurantId;
    if (category) query.category = category;
    if (isSpecial === "true") query.isSpecial = true;
    if (search) query.name = { $regex: search, $options: "i" };
    
    const foodItems = await FoodItem.find(query).populate("restaurantId", "name image");
    
    return NextResponse.json({ foodItems });
  } catch (error) {
    console.error("Error fetching food items:", error);
    return NextResponse.json({ error: "Failed to fetch food items" }, { status: 500 });
  }
}

// Create a new food item
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    
    // Get user from token
    const cookieStore = cookies();
    const token = cookieStore.get("token")?.value;
    
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    
    const AUTH_SECRET = process.env.AUTH_SECRET as string;
    const decoded = jwt.verify(token, AUTH_SECRET) as { id: string };
    
    const body = await req.json();
    const { name, description, price, image, restaurantId, category, isSpecial } = body;
    
    if (!name || !description || !price || !image || !restaurantId || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    // Check if user owns the restaurant
    const restaurant = await Restaurant.findById(restaurantId);
    
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }
    
    if (restaurant.userId.toString() !== decoded.id) {
      return NextResponse.json({ error: "Not authorized to add food items to this restaurant" }, { status: 403 });
    }
    
    const foodItem = new FoodItem({
      name,
      description,
      price,
      image,
      restaurantId,
      category,
      isSpecial: isSpecial || false,
    });
    
    await foodItem.save();
    
    return NextResponse.json({ foodItem }, { status: 201 });
  } catch (error) {
    console.error("Error creating food item:", error);
    return NextResponse.json({ error: "Failed to create food item" }, { status: 500 });
  }
}
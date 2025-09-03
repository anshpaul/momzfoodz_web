import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Restaurant from "@/models/Restaurant";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Get all restaurants
export async function GET(req: NextRequest) {
  try {
    console.log("=== GET RESTAURANTS API ===");
    await connectDB();
    console.log("Connected to database");
    
    // Get query parameters for filtering
    const url = new URL(req.url);
    const location = url.searchParams.get("location");
    const cuisine = url.searchParams.get("cuisine");
    const search = url.searchParams.get("search");
    const approvedOnly = url.searchParams.get("approvedOnly") === "true";
    const userId = url.searchParams.get("userId");
    
    console.log("Query parameters:", { location, cuisine, search, approvedOnly, userId });
    
    // Build query
    const query: Record<string, unknown> = {};
    if (location) query.location = { $regex: location, $options: "i" };
    if (cuisine) query.cuisine = { $in: [cuisine] };
    if (search) query.name = { $regex: search, $options: "i" };
    if (approvedOnly) query.isApproved = true;
    
    // Handle userId filtering
    if (userId === "current") {
      // Get current user from token
      const cookieStore = await cookies();
      const token = cookieStore.get("token")?.value;
      
      console.log("Token present for current user:", !!token);
      
      if (!token) {
        console.log("No token found for current user query");
        return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
      }
      
      const AUTH_SECRET = process.env.AUTH_SECRET as string;
      const decoded = jwt.verify(token, AUTH_SECRET) as { id: string };
      console.log("User ID from token:", decoded.id);
      
      query.userId = decoded.id;
    } else if (userId) {
      query.userId = userId;
    }
    
    console.log("Final query:", query);
    
    const restaurants = await Restaurant.find(query);
    console.log("Found restaurants:", restaurants.length);
    console.log("Restaurant data:", restaurants.map(r => ({ id: r._id, name: r.name, isApproved: r.isApproved })));
    
    return NextResponse.json({ restaurants });
  } catch (error) {
    console.error("Error fetching restaurants:", error);
    return NextResponse.json({ error: "Failed to fetch restaurants" }, { status: 500 });
  }
}

// Create a new restaurant
export async function POST(req: NextRequest) {
  try {
    console.log("=== RESTAURANT REGISTRATION API ===");
    await connectDB();
    console.log("Connected to database");
    
    // Get user from token
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    
    console.log("Token present:", !!token);
    
    if (!token) {
      console.log("No token found - not authenticated");
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    
    const AUTH_SECRET = process.env.AUTH_SECRET as string;
    const decoded = jwt.verify(token, AUTH_SECRET) as { id: string };
    console.log("User ID from token:", decoded.id);
    
    const body = await req.json();
    console.log("Request body:", body);
    
    const { name, description, address, location, image, cuisine } = body;
    
    if (!name || !description || !address || !location || !image) {
      console.log("Missing required fields");
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    console.log("Creating restaurant with data:", {
      name,
      description,
      address,
      location,
      image,
      cuisine: cuisine || [],
      userId: decoded.id,
    });
    
    const restaurant = new Restaurant({
      name,
      description,
      address,
      location,
      image,
      cuisine: cuisine || [],
      userId: decoded.id,
    });
    
    const savedRestaurant = await restaurant.save();
    console.log("Restaurant saved successfully:", savedRestaurant._id);
    
    return NextResponse.json({ restaurant: savedRestaurant }, { status: 201 });
  } catch (error) {
    console.error("Error creating restaurant:", error);
    return NextResponse.json({ error: "Failed to create restaurant" }, { status: 500 });
  }
}
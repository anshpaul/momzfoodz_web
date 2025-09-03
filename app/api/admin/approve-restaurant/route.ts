import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Restaurant from "@/models/Restaurant";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Admin endpoint to approve a restaurant
export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
    
    // Get user from token
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    
    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }
    
    const AUTH_SECRET = process.env.AUTH_SECRET as string;
    const decoded = jwt.verify(token, AUTH_SECRET) as { id: string, role: string };
    
    // Check if user is admin
    if (decoded.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }
    
    const body = await req.json();
    const { restaurantId, approved } = body;
    
    if (!restaurantId) {
      return NextResponse.json({ error: "Restaurant ID is required" }, { status: 400 });
    }
    
    const restaurant = await Restaurant.findById(restaurantId);
    
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }
    
    restaurant.isApproved = approved === true;
    await restaurant.save();
    
    return NextResponse.json({ restaurant });
  } catch (error) {
    console.error("Error approving restaurant:", error);
    return NextResponse.json({ error: "Failed to approve restaurant" }, { status: 500 });
  }
}
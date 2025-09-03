import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Restaurant from "@/models/Restaurant";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Get a single restaurant
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    
    const restaurant = await Restaurant.findById(params.id);
    
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }
    
    return NextResponse.json({ restaurant });
  } catch (error) {
    console.error("Error fetching restaurant:", error);
    return NextResponse.json({ error: "Failed to fetch restaurant" }, { status: 500 });
  }
}

// Update a restaurant
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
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
    
    const restaurant = await Restaurant.findById(params.id);
    
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }
    
    // Check if user owns this restaurant
    if (restaurant.userId.toString() !== decoded.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }
    
    const body = await req.json();
    const { name, description, address, location, image, cuisine } = body;
    
    const updatedRestaurant = await Restaurant.findByIdAndUpdate(
      params.id,
      { name, description, address, location, image, cuisine },
      { new: true }
    );
    
    return NextResponse.json({ restaurant: updatedRestaurant });
  } catch (error) {
    console.error("Error updating restaurant:", error);
    return NextResponse.json({ error: "Failed to update restaurant" }, { status: 500 });
  }
}

// Delete a restaurant
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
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
    
    const restaurant = await Restaurant.findById(params.id);
    
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }
    
    // Check if user owns this restaurant
    if (restaurant.userId.toString() !== decoded.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }
    
    await Restaurant.findByIdAndDelete(params.id);
    
    return NextResponse.json({ message: "Restaurant deleted successfully" });
  } catch (error) {
    console.error("Error deleting restaurant:", error);
    return NextResponse.json({ error: "Failed to delete restaurant" }, { status: 500 });
  }
}
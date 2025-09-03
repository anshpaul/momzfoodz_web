import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import FoodItem from "@/models/FoodItem";
import Restaurant from "@/models/Restaurant";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Get a single food item
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectDB();
    
    const foodItem = await FoodItem.findById(params.id).populate("restaurantId", "name image");
    
    if (!foodItem) {
      return NextResponse.json({ error: "Food item not found" }, { status: 404 });
    }
    
    return NextResponse.json({ foodItem });
  } catch (error) {
    console.error("Error fetching food item:", error);
    return NextResponse.json({ error: "Failed to fetch food item" }, { status: 500 });
  }
}

// Update a food item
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
    
    const foodItem = await FoodItem.findById(params.id);
    
    if (!foodItem) {
      return NextResponse.json({ error: "Food item not found" }, { status: 404 });
    }
    
    // Check if user owns the restaurant that has this food item
    const restaurant = await Restaurant.findById(foodItem.restaurantId);
    
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }
    
    if (restaurant.userId.toString() !== decoded.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }
    
    const body = await req.json();
    const { name, description, price, image, category, isSpecial } = body;
    
    const updatedFoodItem = await FoodItem.findByIdAndUpdate(
      params.id,
      { name, description, price, image, category, isSpecial },
      { new: true }
    );
    
    return NextResponse.json({ foodItem: updatedFoodItem });
  } catch (error) {
    console.error("Error updating food item:", error);
    return NextResponse.json({ error: "Failed to update food item" }, { status: 500 });
  }
}

// Delete a food item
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
    
    const foodItem = await FoodItem.findById(params.id);
    
    if (!foodItem) {
      return NextResponse.json({ error: "Food item not found" }, { status: 404 });
    }
    
    // Check if user owns the restaurant that has this food item
    const restaurant = await Restaurant.findById(foodItem.restaurantId);
    
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }
    
    if (restaurant.userId.toString() !== decoded.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }
    
    await FoodItem.findByIdAndDelete(params.id);
    
    return NextResponse.json({ message: "Food item deleted successfully" });
  } catch (error) {
    console.error("Error deleting food item:", error);
    return NextResponse.json({ error: "Failed to delete food item" }, { status: 500 });
  }
}
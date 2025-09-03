import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Cart from "@/models/Cart";
import FoodItem from "@/models/FoodItem";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Get user's cart
export async function GET(req: NextRequest) {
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
    
    // Find user's cart
    let cart = await Cart.findOne({ userId: decoded.id });
    
    // If no cart exists, create an empty one
    if (!cart) {
      cart = new Cart({
        userId: decoded.id,
        items: [],
        totalAmount: 0,
      });
      await cart.save();
    }
    
    // Populate food item details
    await cart.populate({
      path: "items.foodItemId",
      select: "name price image",
      model: FoodItem,
    });
    
    return NextResponse.json({ cart });
  } catch (error) {
    console.error("Error fetching cart:", error);
    return NextResponse.json({ error: "Failed to fetch cart" }, { status: 500 });
  }
}

// Add item to cart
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
    const { foodItemId, quantity } = body;
    
    if (!foodItemId || !quantity) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    
    // Find the food item to get its price
    const foodItem = await FoodItem.findById(foodItemId);
    
    if (!foodItem) {
      return NextResponse.json({ error: "Food item not found" }, { status: 404 });
    }
    
    // Find user's cart
    let cart = await Cart.findOne({ userId: decoded.id });
    
    // If no cart exists, create a new one
    if (!cart) {
      cart = new Cart({
        userId: decoded.id,
        items: [],
        totalAmount: 0,
      });
    }
    
    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.foodItemId.toString() === foodItemId
    );
    
    if (existingItemIndex > -1) {
      // Update quantity if item exists
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item if it doesn't exist
      cart.items.push({
        foodItemId,
        quantity,
        price: foodItem.price,
      });
    }
    
    // Recalculate total amount
    cart.totalAmount = cart.items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
    
    await cart.save();
    
    // Populate food item details
    await cart.populate({
      path: "items.foodItemId",
      select: "name price image",
      model: FoodItem,
    });
    
    return NextResponse.json({ cart }, { status: 200 });
  } catch (error) {
    console.error("Error adding item to cart:", error);
    return NextResponse.json({ error: "Failed to add item to cart" }, { status: 500 });
  }
}

// Clear cart
export async function DELETE(req: NextRequest) {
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
    
    // Find and update user's cart
    await Cart.findOneAndUpdate(
      { userId: decoded.id },
      { items: [], totalAmount: 0 }
    );
    
    return NextResponse.json({ message: "Cart cleared successfully" });
  } catch (error) {
    console.error("Error clearing cart:", error);
    return NextResponse.json({ error: "Failed to clear cart" }, { status: 500 });
  }
}
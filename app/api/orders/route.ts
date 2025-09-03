import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Cart from "@/models/Cart";
import FoodItem from "@/models/FoodItem";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Get user's orders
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
    
    // Find user's orders
    const orders = await Order.find({ userId: decoded.id })
      .populate("restaurantId", "name image")
      .populate("items.foodItemId", "name image");
    
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

// Create a new order from cart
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
    const { deliveryAddress } = body;
    
    if (!deliveryAddress) {
      return NextResponse.json({ error: "Delivery address is required" }, { status: 400 });
    }
    
    // Find user's cart
    const cart = await Cart.findOne({ userId: decoded.id });
    
    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }
    
    // Get restaurant ID from the first item (assuming all items are from the same restaurant)
    const firstItemId = cart.items[0].foodItemId;
    const firstItem = await FoodItem.findById(firstItemId);
    
    if (!firstItem) {
      return NextResponse.json({ error: "Food item not found" }, { status: 404 });
    }
    
    const restaurantId = firstItem.restaurantId;
    
    // Create new order
    const order = new Order({
      userId: decoded.id,
      restaurantId,
      items: cart.items,
      totalAmount: cart.totalAmount,
      deliveryAddress,
      status: "pending",
    });
    
    await order.save();
    
    // Clear the cart
    cart.items = [];
    cart.totalAmount = 0;
    await cart.save();
    
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
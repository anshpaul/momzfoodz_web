import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

// Admin endpoint to get all users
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
    const decoded = jwt.verify(token, AUTH_SECRET) as { id: string, role: string };
    
    // Check if user is admin
    if (decoded.role !== "admin") {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }
    
    // Get all users except password field
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    
    return NextResponse.json({ users });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
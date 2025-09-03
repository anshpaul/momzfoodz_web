import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";

const JWT_SECRET = process.env.AUTH_SECRET as string;

if (!JWT_SECRET) {
  throw new Error("⚠️ Please define AUTH_SECRET in your .env.local file");
}

export async function GET() {
  try {
    console.log("=== AUTH ME API DEBUG ===");
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    console.log("Token present:", !!token);
    console.log("Token value (first 50 chars):", token?.substring(0, 50));

    if (!token) {
      console.log("No token found - not authenticated");
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      );
    }

    console.log("Verifying token...");
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    console.log("Token decoded successfully, user ID:", decoded.id);
    
    await connectDB();
    console.log("Connected to database");
    
    const user = await User.findById(decoded.id).select("-password");
    console.log("User found:", !!user);
    console.log("User data:", user ? { id: user._id, email: user.email, role: user.role } : null);
    
    if (!user) {
      console.log("User not found in database");
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    console.log("Returning user data successfully");
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json(
      { message: "Not authenticated" },
      { status: 401 }
    );
  }
}
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import User from "@/models/User";

const JWT_SECRET = process.env.AUTH_SECRET as string;
const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || "admin-secret-key-2024";

if (!JWT_SECRET) {
  throw new Error("⚠️ Please define AUTH_SECRET in your .env.local file");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, secretKey } = body;

    if (!name || !email || !password || !secretKey) {
      return NextResponse.json(
        { message: "Please provide all fields" },
        { status: 400 }
      );
    }

    // Verify admin secret key
    if (secretKey !== ADMIN_SECRET_KEY) {
      return NextResponse.json(
        { message: "Invalid admin secret key" },
        { status: 403 }
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: "admin"
    });
    await newUser.save();

    // Create JWT
    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, role: "admin" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Set cookie
    const cookieStore = cookies();
    cookieStore.set({
      name: "token",
      value: token,
      httpOnly: true,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
    });

    return NextResponse.json(
      { message: "Admin registered successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
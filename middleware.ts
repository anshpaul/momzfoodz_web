import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const path = req.nextUrl.pathname;

  // Skip middleware for login and register pages
  if (
    path === "/admin/login" || 
    path === "/admin/register" || 
    path === "/login" || 
    path === "/register" ||
    path === "/register-restaurant"
  ) {
    return NextResponse.next();
  }

  // If no token, redirect to appropriate login page
  if (!token) {
    if (path.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    const JWT_SECRET = process.env.AUTH_SECRET as string;
    const decoded = jwt.verify(token, JWT_SECRET) as { role?: string, id?: string };
    
    // For admin routes, verify admin role
    if (path.startsWith("/admin")) {
      if (decoded.role !== "admin") {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }
    
    // For restaurant dashboard routes, verify restaurant role
    if (path.startsWith("/dashboard/restaurant")) {
      if (decoded.role !== "restaurant" && decoded.role !== "admin") {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }
    
    // For user dashboard routes, verify user is authenticated
    if (path.startsWith("/dashboard") && !path.startsWith("/dashboard/restaurant")) {
      // All authenticated users can access their dashboard
      // No additional checks needed here
    }
  } catch (error) {
    if (path.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

// Protect only dashboard and admin routes, exclude login, register, and the main page
export const config = {
  matcher: [
    "/dashboard/:path*", 
    "/admin/:path*"
  ],
};

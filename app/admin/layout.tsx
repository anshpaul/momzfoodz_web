"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "GET",
        credentials: "include",
      });
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };
  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-purple-800 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link href="/admin/dashboard" className="text-xl font-bold">
            MomzFoodz Admin
          </Link>
          <div className="flex space-x-4">
            <Link href="/admin/dashboard" className="hover:text-purple-200">
              Dashboard
            </Link>
            <Link href="/admin/restaurants" className="hover:text-purple-200">
              Restaurants
            </Link>
            <Link href="/" className="hover:text-purple-200">
              Main Site
            </Link>
            <button onClick={handleLogout} className="hover:text-purple-200">
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="container mx-auto py-4">{children}</main>
    </div>
  );
}
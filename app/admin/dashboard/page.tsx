"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAdmin() {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          router.push("/admin/login");
          return;
        }

        const data = await res.json();
        if (!data.user || data.user.role !== "admin") {
          router.push("/login");
          return;
        }

        setUser(data.user);
      } catch (err) {
        console.error("Error checking admin:", err);
        router.push("/admin/login");
      } finally {
        setLoading(false);
      }
    }

    checkAdmin();
  }, [router]);

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Restaurant Management</h2>
          <p className="text-gray-600 mb-4">Approve or reject restaurant registrations</p>
          <Link 
            href="/admin/restaurants" 
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 inline-block"
          >
            Manage Restaurants
          </Link>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">User Management</h2>
          <p className="text-gray-600 mb-4">Manage user accounts and permissions</p>
          <Link 
            href="/admin/users" 
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 inline-block"
          >
            Manage Users
          </Link>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Order Management</h2>
          <p className="text-gray-600 mb-4">View and manage customer orders</p>
          <Link 
            href="/admin/orders" 
            className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 inline-block"
          >
            Manage Orders
          </Link>
        </div>
      </div>
      
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Admin Information</h2>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <p><strong>Name:</strong> {user?.name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Role:</strong> {user?.role}</p>
        </div>
      </div>
    </div>
  );
}
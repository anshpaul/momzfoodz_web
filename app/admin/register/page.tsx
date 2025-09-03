"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", secretKey: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store"
        });
        
        if (res.ok) {
          const data = await res.json();
          if (data.user && data.user.role === "admin") {
            setIsAuthenticated(true);
          }
        }
      } catch (err) {
        console.error("Auth check error:", err);
      } finally {
        setCheckingAuth(false);
      }
    }
    
    checkAuth();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/auth/admin/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Something went wrong");

      setMessage("✅ Admin registered successfully!");
      setForm({ name: "", email: "", password: "", secretKey: "" });

      setTimeout(() => router.push("/admin/login"), 1500);
    } catch (err: any) {
      setMessage("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="bg-white shadow-lg rounded-xl p-6 w-96 text-center">
          <p>Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="bg-white shadow-lg rounded-xl p-6 w-96 text-center">
          <h2 className="text-2xl font-bold mb-4">Admin Already Registered</h2>
          <p className="mb-4">You are already registered as an admin.</p>
          <Link href="/admin/restaurants" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
            Go to Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-xl p-6 w-96"
      >
        <h2 className="text-2xl font-bold mb-4 text-center">Admin Registration</h2>
        <p className="text-sm text-gray-600 mb-4 text-center">This page is for admin registration only.</p>

        <input
          type="text"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          className="border rounded w-full p-2 mb-3"
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          className="border rounded w-full p-2 mb-3"
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          className="border rounded w-full p-2 mb-3"
          required
        />
        <input
          type="password"
          name="secretKey"
          placeholder="Admin Secret Key"
          value={form.secretKey}
          onChange={handleChange}
          className="border rounded w-full p-2 mb-3"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-purple-600 text-white w-full py-2 rounded hover:bg-purple-700 disabled:bg-gray-400"
        >
          {loading ? "Registering..." : "Register as Admin"}
        </button>

        {message && <p className="mt-3 text-center">{message}</p>}
        
        <div className="mt-4 text-center">
          <Link href="/admin/login" className="text-blue-600 hover:underline">
            Already have an admin account? Login
          </Link>
        </div>
      </form>
    </div>
  );
}
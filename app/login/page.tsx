"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      console.log("Starting login process..."); // Debug log
      
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        cache: "no-store",
      });

      console.log("Response status:", res.status); // Debug log
      
      const data = await res.json();
      console.log("Response data:", data); // Debug log

      if (!res.ok) throw new Error(data.message || "Invalid credentials");

      setMessage("✅ Logged in successfully!");
      
      console.log("User data:", data.user); // Debug log
      
      // Emit auth change event for ProfileMenu
      window.dispatchEvent(new Event('authChange'));

      // Immediate redirect based on role
      if (data.user && data.user.role === "admin") {
        console.log("Redirecting to admin dashboard...");
        setTimeout(() => {
          window.location.href = "/admin/dashboard";
        }, 100);
      } else if (data.user && data.user.role === "restaurant") {
        console.log("Redirecting to restaurant dashboard...");
        setTimeout(() => {
          window.location.href = "/dashboard/restaurant";
        }, 100);
      } else {
        console.log("Redirecting to home page...");
        setTimeout(() => {
          window.location.href = "/";
        }, 100);
      }
    } catch (err: unknown) {
      console.error("Login error:", err); // Debug log
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      setMessage("❌ " + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-xl p-6 w-96"
      >
        <h2 className="text-2xl font-bold mb-4 text-center">Login</h2>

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
        
        <button
          type="submit"
          disabled={loading}
          className="bg-green-500 text-white w-full py-2 rounded hover:bg-green-600 disabled:bg-gray-400"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        {message && <p className="mt-3 text-center">{message}</p>}
        
        <div className="mt-4 text-center">
          <Link href="/register" className="text-blue-600 hover:underline">
            Don&apos;t have an account? Register
          </Link>
        </div>
      </form>
    </div>
  );
}

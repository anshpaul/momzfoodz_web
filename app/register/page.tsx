"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [showAdminOption, setShowAdminOption] = useState(false);
  const longPressTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const registerBtnRef = useRef<HTMLButtonElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Long press handlers for admin registration
  const handleLongPressStart = () => {
    longPressTimeoutRef.current = setTimeout(() => {
      setShowAdminOption(true);
      if (registerBtnRef.current) {
        registerBtnRef.current.classList.add('bg-purple-600');
        setTimeout(() => {
          if (registerBtnRef.current) {
            registerBtnRef.current.classList.remove('bg-purple-600');
          }
        }, 300);
      }
    }, 1000); // 1 second long press
  };

  const handleLongPressEnd = () => {
    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      // Determine which registration endpoint to use
      const endpoint = form.role === "admin" 
        ? "/api/auth/admin/register" 
        : "/api/auth/register";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Registration failed");

      setMessage("✅ Registration successful! Redirecting to login...");

      setTimeout(() => router.push("/login"), 1500);
    } catch (err: any) {
      setMessage("❌ " + err.message);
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
        <h2 className="text-2xl font-bold mb-4 text-center">Register</h2>

        <input
          type="text"
          name="name"
          placeholder="Full Name"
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
        
        {!showAdminOption ? (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Register as:</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="border rounded w-full p-2"
            >
              <option value="user">User</option>
              <option value="restaurant">Restaurant Owner</option>
            </select>
          </div>
        ) : (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Register as:</label>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className="border rounded w-full p-2"
            >
              <option value="user">User</option>
              <option value="restaurant">Restaurant Owner</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        )}

        <button
          ref={registerBtnRef}
          type="submit"
          disabled={loading}
          className="bg-green-500 text-white w-full py-2 rounded hover:bg-green-600 disabled:bg-gray-400 transition-colors"
          onTouchStart={handleLongPressStart}
          onTouchEnd={handleLongPressEnd}
          onMouseDown={handleLongPressStart}
          onMouseUp={handleLongPressEnd}
          onMouseLeave={handleLongPressEnd}
        >
          {loading ? "Registering..." : "Register Now"}
        </button>
        
        {showAdminOption && (
          <p className="mt-2 text-xs text-gray-500 text-center">
            Admin registration option unlocked
          </p>
        )}

        {message && <p className="mt-3 text-center">{message}</p>}
        
        <div className="mt-4 text-center">
          <Link href="/login" className="text-blue-600 hover:underline">
            Already have an account? Login
          </Link>
        </div>
      </form>
    </div>
  );
}

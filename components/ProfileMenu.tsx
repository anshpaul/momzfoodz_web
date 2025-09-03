"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface User {
  name: string;
  email: string;
  role: "user" | "restaurant" | "admin";
}

export default function ProfileMenu() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [adminLongPress, setAdminLongPress] = useState(false);
  const [pressTimer, setPressTimer] = useState<NodeJS.Timeout | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store", // Prevent caching to get fresh data
        });

        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        } else {
          // Clear user state if not authenticated
          setUser(null);
        }
      } catch (err) {
        console.error("Error fetching user:", err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();

    // Listen for authentication changes (e.g., when user logs in)
    const handleAuthChange = () => {
      setLoading(true);
      fetchUser();
    };

    // Check for auth changes every 10 seconds when component is active (reduced frequency)
    const interval = setInterval(() => {
      if (!document.hidden && !loading) {
        fetchUser();
      }
    }, 10000); // Increased from 5 seconds to 10 seconds

    // Close menu when clicking outside
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("authChange", handleAuthChange);
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("authChange", handleAuthChange);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "GET",
        credentials: "include",
      });
      setUser(null);
      setIsOpen(false);
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };

  const handleRegisterPress = () => {
    setPressTimer(
      setTimeout(() => {
        setAdminLongPress(true);
      }, 1000)
    );
  };

  const handleRegisterRelease = () => {
    if (pressTimer) {
      clearTimeout(pressTimer);
      setPressTimer(null);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="hover:text-green-600 focus:outline-none flex items-center gap-2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
          />
        </svg>
        {!loading && user && (
          <span className="text-sm font-medium text-gray-700 hidden sm:block">
            {user.name}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
          {loading ? (
            <div className="px-4 py-2 text-sm text-gray-700">Loading...</div>
          ) : user ? (
            <>
              <div className="px-4 py-2 text-sm text-gray-900 border-b">
                <div className="font-medium">{user.name}</div>
                <div className="text-gray-500">{user.email}</div>
              </div>

              <button
                onClick={() => {
                  setIsOpen(false);
                  // For restaurant owners, go directly to restaurant profile  
                  if (user.role === "restaurant") {
                    router.push("/profile"); // Show restaurant-specific profile content
                  } else {
                    router.push("/profile");
                  }
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                {user.role === "restaurant" ? "Restaurant Profile" : "Profile"}
              </button>

              {user.role === "user" && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    router.push("/dashboard");
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Dashboard
                </button>
              )}

              {user.role === "restaurant" && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    console.log("Navigating to restaurant dashboard");
                    // Use window.location.href for reliable navigation
                    window.location.href = "/dashboard/restaurant";
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-green-700 hover:bg-green-50 font-medium"
                >
                  → Restaurant Dashboard
                </button>
              )}

              {user.role === "admin" && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    router.push("/admin/dashboard");
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Admin Dashboard
                </button>
              )}

              <button
                onClick={handleLogout}
                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => setIsOpen(false)}
              >
                Login
              </Link>
              
              <div 
                className="relative"
                onMouseDown={handleRegisterPress}
                onMouseUp={handleRegisterRelease}
                onTouchStart={handleRegisterPress}
                onTouchEnd={handleRegisterRelease}
                onMouseLeave={handleRegisterRelease}
              >
                {adminLongPress ? (
                  <div className="px-4 py-2 bg-gray-50">
                    <Link
                      href="/register"
                      className="block py-1 text-sm text-gray-700 hover:text-green-600"
                      onClick={() => {
                        setIsOpen(false);
                        setAdminLongPress(false);
                      }}
                    >
                      Register as User
                    </Link>
                    <Link
                      href="/register-restaurant"
                      className="block py-1 text-sm text-blue-700 hover:text-blue-800"
                      onClick={() => {
                        setIsOpen(false);
                        setAdminLongPress(false);
                      }}
                    >
                      Register as Restaurant
                    </Link>
                    <Link
                      href="/admin/register"
                      className="block py-1 text-sm text-purple-700 hover:text-purple-800"
                      onClick={() => {
                        setIsOpen(false);
                        setAdminLongPress(false);
                      }}
                    >
                      Register as Admin
                    </Link>
                  </div>
                ) : (
                  <Link
                    href="/register"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsOpen(false)}
                  >
                    Register Now
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
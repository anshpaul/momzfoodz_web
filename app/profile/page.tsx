"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "user" | "restaurant" | "delivery" | "admin";
  addresses?: string[];
}

interface Restaurant {
  _id: string;
  name: string;
  description: string;
  address: string;
  location: string;
  image: string;
  cuisine: string[];
  rating: number;
  phone?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [newAddress, setNewAddress] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    phone: ""
  });

  // Sample data for development
  // const sampleUser: User = {
  //   _id: "user123",
  //   name: "John Doe",
  //   email: "john.doe@example.com",
  //   phone: "9876543210",
  //   role: "user",
  //   addresses: ["123 Main St, Apartment 4B, Mumbai", "456 Park Avenue, Mumbai"]
  // };

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
        });

        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          setFormData({
            name: data.user.name,
            phone: data.user.phone || ""
          });
          
          // If user is a restaurant owner, fetch restaurant data
          if (data.user.role === "restaurant") {
            try {
              const restaurantRes = await fetch("/api/restaurants?userId=current", {
                credentials: "include"
              });
              
              if (restaurantRes.ok) {
                const restaurantData = await restaurantRes.json();
                if (restaurantData.restaurants && restaurantData.restaurants.length > 0) {
                  setRestaurant(restaurantData.restaurants[0]);
                }
              }
            } catch (err) {
              console.error("Error fetching restaurant data:", err);
            }
          }
        } else {
          // User not authenticated, redirect to login
          router.push("/login");
        }
      } catch (err) {
        console.error("Error fetching user:", err);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [router]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const saveChanges = async () => {
    // In a real app, we would call the API to update user
    if (user) {
      const updatedUser = {
        ...user,
        name: formData.name,
        phone: formData.phone
      };
      
      setUser(updatedUser);
      setIsEditing(false);
      alert("Profile updated successfully!");
    }
  };

  const addAddress = () => {
    if (!newAddress.trim()) {
      alert("Please enter an address");
      return;
    }

    if (user) {
      const updatedAddresses = [...(user.addresses || []), newAddress];
      setUser({
        ...user,
        addresses: updatedAddresses
      });
      setNewAddress("");
    }
  };

  const removeAddress = (index: number) => {
    if (user && user.addresses) {
      const updatedAddresses = user.addresses.filter((_, i) => i !== index);
      setUser({
        ...user,
        addresses: updatedAddresses
      });
    }
  };

  const logout = () => {
    // In a real app, we would call the API to logout
    router.push("/login");
  };

  if (loading) {
    return <div className="container mx-auto p-4">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="container mx-auto p-4 text-center py-16">
        <h2 className="text-2xl font-bold mb-4">You are not logged in</h2>
        <p className="text-gray-600 mb-8">Please login to view your profile.</p>
        <Link href="/login" className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors">
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">
        {user.role === "restaurant" ? "Restaurant Owner Profile" : "Your Profile"}
      </h1>
      
      {/* Restaurant Information for Restaurant Owners */}
      {user.role === "restaurant" && restaurant && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">Restaurant Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-gray-500">Restaurant Name</span>
              <p className="font-medium">{restaurant.name}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Cuisine Type</span>
              <p>{Array.isArray(restaurant.cuisine) ? restaurant.cuisine.join(", ") : restaurant.cuisine}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Location</span>
              <p>{restaurant.location}</p>
            </div>
            <div>
              <span className="text-sm text-gray-500">Rating</span>
              <p>{restaurant.rating} ★</p>
            </div>
            <div className="md:col-span-2">
              <span className="text-sm text-gray-500">Address</span>
              <p>{restaurant.address}</p>
            </div>
            <div className="md:col-span-2">
              <span className="text-sm text-gray-500">Description</span>
              <p>{restaurant.description}</p>
            </div>
          </div>
          <div className="mt-4">
            <Link 
              href="/dashboard/restaurant" 
              className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Manage Restaurant
            </Link>
          </div>
        </div>
      )}
      
      {/* Show register restaurant option if no restaurant found for restaurant user */}
      {user.role === "restaurant" && !restaurant && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold mb-2 text-yellow-800">Complete Your Setup</h2>
          <p className="text-yellow-700 mb-4">You're registered as a restaurant owner but haven't set up your restaurant yet.</p>
          <Link 
            href="/register-restaurant" 
            className="inline-block bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors"
          >
            Register Your Restaurant
          </Link>
        </div>
      )}
      
      {/* User Information */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Personal Information</h2>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {isEditing ? "Cancel" : "Edit Profile"}
          </button>
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input 
                type="text" 
                name="name" 
                value={formData.name} 
                onChange={handleFormChange}
                className="w-full border rounded-md p-2"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input 
                type="email" 
                value={user.email} 
                disabled
                className="w-full border rounded-md p-2 bg-gray-100"
              />
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>
            
            <div>              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input 
                type="tel" 
                name="phone" 
                value={formData.phone} 
                onChange={handleFormChange}
                className="w-full border rounded-md p-2"
              />
            </div>
            
            <div className="pt-4">
              <button 
                onClick={saveChanges}
                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-sm text-gray-500">Name</span>
                <p>{user.name}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Email</span>
                <p>{user.email}</p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Phone</span>
                <p>{user.phone || "Not provided"}</p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Addresses */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">Saved Addresses</h2>
        
        <div className="space-y-4">
          {user.addresses && user.addresses.length > 0 ? (
            <div className="space-y-3">
              {user.addresses.map((address, index) => (
                <div key={index} className="flex justify-between items-center p-3 border rounded-md">
                  <p>{address}</p>
                  <button 
                    onClick={() => removeAddress(index)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No addresses saved yet. Add your first address below.</p>
          )}
          
          <div className="mt-4 pt-4 border-t">
            <label className="block text-sm font-medium text-gray-700 mb-2">Add New Address</label>
            <div className="flex">
              <input 
                type="text" 
                value={newAddress} 
                onChange={(e) => setNewAddress(e.target.value)}
                className="flex-grow border rounded-l-md p-2"
                placeholder="Enter your full address"
              />
              <button 
                onClick={addAddress}
                className="px-4 py-2 bg-green-600 text-white rounded-r-md hover:bg-green-700"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Quick Links */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Quick Links</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/orders" className="flex items-center p-3 border rounded-md hover:bg-gray-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Your Orders
          </Link>
          
          <Link href="/cart" className="flex items-center p-3 border rounded-md hover:bg-gray-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Your Cart
          </Link>
          
          {user.role === "restaurant" && (
            <Link href="/dashboard/restaurant" className="flex items-center p-3 border rounded-md hover:bg-gray-50">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Restaurant Dashboard
            </Link>
          )}
          
          <button 
            onClick={logout}
            className="flex items-center p-3 border rounded-md hover:bg-gray-50 text-left"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
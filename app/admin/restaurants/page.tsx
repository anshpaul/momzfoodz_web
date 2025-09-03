"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface Restaurant {
  _id: string;
  name: string;
  description: string;
  address: string;
  location: string;
  image: string;
  cuisine: string[];
  isApproved: boolean;
  userId: string;
}

export default function AdminRestaurantsPage() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function checkAdmin() {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
        });

        if (!res.ok) {
          router.push("/login");
          return;
        }

        const data = await res.json();
        if (!data.user || data.user.role !== "admin") {
          router.push("/dashboard");
          return;
        }

        setUser(data.user);
        fetchRestaurants();
      } catch (err) {
        console.error("Error checking admin:", err);
        router.push("/login");
      }
    }

    async function fetchRestaurants() {
      try {
        console.log("Fetching restaurants for admin...");
        const res = await fetch("/api/restaurants", {
          credentials: "include"
        });
        
        console.log("Restaurants API response status:", res.status);
        
        if (!res.ok) {
          const errorText = await res.text();
          console.error("Failed to fetch restaurants:", errorText);
          throw new Error("Failed to fetch restaurants");
        }
        
        const data = await res.json();
        console.log("Restaurants data received:", data);
        console.log("Number of restaurants:", data.restaurants?.length || 0);
        console.log("Raw restaurants:", data.restaurants);
        
        setRestaurants(data.restaurants || []);
      } catch (err) {
        console.error("Error fetching restaurants:", err);
      } finally {
        setLoading(false);
      }
    }

    checkAdmin();
  }, [router]);

  const handleApproval = async (restaurantId: string, approved: boolean) => {
    try {
      const res = await fetch("/api/admin/approve-restaurant", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ restaurantId, approved }),
      });

      if (!res.ok) throw new Error("Failed to update restaurant");
      
      // Update local state
      setRestaurants(prevRestaurants =>
        prevRestaurants.map(restaurant =>
          restaurant._id === restaurantId
            ? { ...restaurant, isApproved: approved }
            : restaurant
        )
      );
    } catch (err) {
      console.error("Error updating restaurant:", err);
    }
  };

  if (loading) {
    return <div className="p-6">Loading restaurants...</div>;
  }

  console.log("Rendering admin restaurants page with", restaurants.length, "restaurants");
  console.log("Restaurants:", restaurants);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Restaurant Management</h1>
      
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Pending Approval</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants
            .filter(restaurant => !restaurant.isApproved)
            .map(restaurant => (
              <div key={restaurant._id} className="border rounded-lg overflow-hidden bg-white">
                <div className="w-full h-40 relative">
                  <Image 
                    src={restaurant.image} 
                    alt={restaurant.name} 
                    fill 
                    style={{ objectFit: "cover" }} 
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg">{restaurant.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{restaurant.cuisine.join(", ")}</p>
                  <p className="text-sm mt-2">{restaurant.description}</p>
                  <p className="text-sm mt-2">{restaurant.address}</p>
                  
                  <div className="mt-4 flex justify-end space-x-2">
                    <button
                      onClick={() => handleApproval(restaurant._id, true)}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleApproval(restaurant._id, false)}
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
            
          {restaurants.filter(restaurant => !restaurant.isApproved).length === 0 && (
            <p className="col-span-full text-center text-gray-500">No pending restaurants</p>
          )}
        </div>
        
        <h2 className="text-xl font-semibold mt-8">Approved Restaurants</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants
            .filter(restaurant => restaurant.isApproved)
            .map(restaurant => (
              <div key={restaurant._id} className="border rounded-lg overflow-hidden bg-white">
                <div className="w-full h-40 relative">
                  <Image 
                    src={restaurant.image} 
                    alt={restaurant.name} 
                    fill 
                    style={{ objectFit: "cover" }} 
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg">{restaurant.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{restaurant.cuisine.join(", ")}</p>
                  <p className="text-sm mt-2">{restaurant.description}</p>
                  
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => handleApproval(restaurant._id, false)}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700"
                    >
                      Revoke Approval
                    </button>
                  </div>
                </div>
              </div>
            ))}
            
          {restaurants.filter(restaurant => restaurant.isApproved).length === 0 && (
            <p className="col-span-full text-center text-gray-500">No approved restaurants</p>
          )}
        </div>
      </div>
    </div>
  );
}
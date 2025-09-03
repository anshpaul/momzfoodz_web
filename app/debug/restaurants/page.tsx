"use client";

import { useState, useEffect } from "react";

export default function DebugRestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchRestaurants() {
      try {
        console.log("Debug: Fetching all restaurants...");
        
        // First, try to get restaurants for current user
        const userRes = await fetch("/api/restaurants?userId=current", {
          credentials: "include"
        });
        
        console.log("Debug: User restaurants response status:", userRes.status);
        
        if (userRes.ok) {
          const userData = await userRes.json();
          console.log("Debug: User restaurants:", userData);
        }
        
        // Then get all restaurants
        const res = await fetch("/api/restaurants", {
          credentials: "include"
        });
        
        console.log("Debug: All restaurants response status:", res.status);
        
        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errorText}`);
        }
        
        const data = await res.json();
        console.log("Debug: All restaurant data:", data);
        
        setRestaurants(data.restaurants || []);
      } catch (err: any) {
        console.error("Debug: Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchRestaurants();
  }, []);

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Debug: All Restaurants</h1>
      
      {error && (
        <div className="bg-red-100 p-4 rounded mb-4">
          <strong>Error:</strong> {error}
        </div>
      )}
      
      <div className="mb-4">
        <strong>Total restaurants found:</strong> {restaurants.length}
      </div>
      
      {restaurants.length > 0 ? (
        <div className="space-y-4">
          {restaurants.map((restaurant: {_id: string; name: string; isApproved: boolean; location: string; cuisine: string | string[]; userId: string}, index) => (
            <div key={restaurant._id || index} className="border p-4 rounded">
              <h3 className="font-bold">{restaurant.name}</h3>
              <p><strong>ID:</strong> {restaurant._id}</p>
              <p><strong>Approved:</strong> {restaurant.isApproved ? "Yes" : "No"}</p>
              <p><strong>Location:</strong> {restaurant.location}</p>
              <p><strong>Cuisine:</strong> {Array.isArray(restaurant.cuisine) ? restaurant.cuisine.join(", ") : restaurant.cuisine}</p>
              <p><strong>User ID:</strong> {restaurant.userId}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-gray-500">No restaurants found</div>
      )}
    </div>
  );
}
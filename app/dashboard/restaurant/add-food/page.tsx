"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface Restaurant {
  _id: string;
  name: string;
}

export default function AddFoodItemPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    restaurantId: "",
    category: "Breakfast",
    isSpecial: false
  });

  useEffect(() => {
    async function fetchUserRestaurants() {
      try {
        // Get user's restaurants
        const res = await fetch("/api/restaurants?userId=current", {
          credentials: "include"
        });
        
        if (!res.ok) {
          if (res.status === 401) {
            router.push("/login");
            return;
          }
          throw new Error("Failed to fetch restaurants");
        }
        
        const data = await res.json();
        setRestaurants(data.restaurants);
        
        // Set first restaurant as default if available
        if (data.restaurants.length > 0) {
          setFormData(prev => ({ ...prev, restaurantId: data.restaurants[0]._id }));
        }
      } catch (err) {
        console.error("Error fetching restaurants:", err);
        setError("Failed to load your restaurants. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    fetchUserRestaurants();
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // In a real app, you would upload the image to a storage service
    // For now, we'll just use the URL directly
    const value = e.target.value;
    setFormData(prev => ({ ...prev, image: value }));
    setImagePreview(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/foods", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price)
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to add food item");
      }

      setSuccess("Food item added successfully!");
      // Clear form except restaurant
      setFormData(prev => ({
        name: "",
        description: "",
        price: "",
        image: "",
        restaurantId: prev.restaurantId,
        category: "Breakfast",
        isSpecial: false
      }));
      setImagePreview("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading your restaurants...</div>;
  }

  if (restaurants.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Add Food Item</h1>
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          <p>You don't have any restaurants yet. Please register a restaurant first.</p>
          <button 
            onClick={() => router.push("/register-restaurant")}
            className="mt-2 bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
          >
            Register Restaurant
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Add Food Item</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-1">Select Restaurant</label>
          <select
            name="restaurantId"
            value={formData.restaurantId}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded-md"
          >
            {restaurants.map(restaurant => (
              <option key={restaurant._id} value={restaurant._id}>
                {restaurant.name}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Food Item Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded-md"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={3}
            className="w-full p-2 border rounded-md"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Price (₹)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
            className="w-full p-2 border rounded-md"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            className="w-full p-2 border rounded-md"
          >
            <option value="Breakfast">Breakfast</option>
            <option value="Lunch">Lunch</option>
            <option value="Dinner">Dinner</option>
            <option value="Snacks">Snacks</option>
          </select>
        </div>
        
        <div className="flex items-center">
          <input
            type="checkbox"
            id="isSpecial"
            name="isSpecial"
            checked={formData.isSpecial}
            onChange={handleCheckboxChange}
            className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
          />
          <label htmlFor="isSpecial" className="ml-2 block text-sm">
            Feature as Today's Special
          </label>
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Food Image URL</label>
          <input
            type="text"
            name="image"
            value={formData.image}
            onChange={handleImageChange}
            required
            placeholder="https://example.com/image.jpg"
            className="w-full p-2 border rounded-md"
          />
        </div>
        
        {imagePreview && (
          <div className="mt-2">
            <p className="text-sm font-medium mb-1">Image Preview:</p>
            <div className="w-full h-48 relative rounded-md overflow-hidden">
              <Image 
                src={imagePreview} 
                alt="Food item preview" 
                fill 
                style={{ objectFit: "cover" }} 
              />
            </div>
          </div>
        )}
        
        <div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2 px-4 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400"
          >
            {submitting ? "Adding..." : "Add Food Item"}
          </button>
        </div>
      </form>
    </div>
  );
}
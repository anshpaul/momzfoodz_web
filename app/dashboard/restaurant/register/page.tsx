"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterRestaurant() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    address: "",
    location: "",
    image: "",
    cuisine: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // In a real app, we would call the API to register restaurant
      // For now, just simulate a successful registration
      
      // Validate required fields
      if (!formData.name || !formData.description || !formData.address || !formData.location) {
        throw new Error("Please fill in all required fields");
      }

      // Set default image if not provided
      const restaurantData = {
        ...formData,
        image: formData.image || "https://source.unsplash.com/random/800x400/?restaurant",
        cuisine: formData.cuisine.split(",").map(item => item.trim())
      };

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Redirect to restaurant dashboard
      router.push("/dashboard/restaurant");
    } catch (err: any) {
      setError(err.message || "Failed to register restaurant");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Register Your Restaurant</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Restaurant Name <span className="text-red-500">*</span>
          </label>
          <input 
            type="text" 
            name="name" 
            value={formData.name} 
            onChange={handleChange}
            className="w-full border rounded-md p-2"
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea 
            name="description" 
            value={formData.description} 
            onChange={handleChange}
            className="w-full border rounded-md p-2 h-24"
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Address <span className="text-red-500">*</span>
          </label>
          <input 
            type="text" 
            name="address" 
            value={formData.address} 
            onChange={handleChange}
            className="w-full border rounded-md p-2"
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location <span className="text-red-500">*</span>
          </label>
          <input 
            type="text" 
            name="location" 
            value={formData.location} 
            onChange={handleChange}
            className="w-full border rounded-md p-2"
            placeholder="e.g., City Center, Downtown"
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Image URL
          </label>
          <input 
            type="text" 
            name="image" 
            value={formData.image} 
            onChange={handleChange}
            className="w-full border rounded-md p-2"
            placeholder="https://example.com/your-restaurant-image.jpg"
          />
          <p className="text-xs text-gray-500 mt-1">Leave blank to use a default image</p>
        </div>
        
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cuisine (comma separated)
          </label>
          <input 
            type="text" 
            name="cuisine" 
            value={formData.cuisine} 
            onChange={handleChange}
            className="w-full border rounded-md p-2"
            placeholder="e.g., Italian, Chinese, Indian"
          />
        </div>
        
        <div className="flex justify-between items-center">
          <button 
            type="submit"
            disabled={loading}
            className={`px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? "Registering..." : "Register Restaurant"}
          </button>
          
          <button 
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
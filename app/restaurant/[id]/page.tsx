"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

interface FoodItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isSpecial: boolean;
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
}

export default function RestaurantPage({ params }: { params: { id: string } }) {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");

  // Sample data for development
  const sampleRestaurant = {
    _id: params.id,
    name: "BUCO Cafe",
    description: "A cozy cafe serving homemade Italian and Continental cuisine.",
    address: "123 Main Street, City Center",
    location: "City Center",
    image: "https://source.unsplash.com/random/800x400/?restaurant",
    cuisine: ["Italian", "Continental"],
    rating: 4.5
  };

  const sampleMenuItems = [
    {
      _id: "1",
      name: "Margherita Pizza",
      description: "Classic pizza with tomato sauce, mozzarella, and basil",
      price: 299,
      image: "https://source.unsplash.com/random/300x200/?pizza",
      category: "Lunch",
      isSpecial: true
    },
    {
      _id: "2",
      name: "Pasta Carbonara",
      description: "Creamy pasta with bacon, eggs, and parmesan",
      price: 249,
      image: "https://source.unsplash.com/random/300x200/?pasta",
      category: "Dinner",
      isSpecial: false
    },
    {
      _id: "3",
      name: "Tiramisu",
      description: "Classic Italian dessert with coffee and mascarpone",
      price: 149,
      image: "https://source.unsplash.com/random/300x200/?tiramisu",
      category: "Snacks",
      isSpecial: false
    },
    {
      _id: "4",
      name: "Croissant",
      description: "Buttery, flaky pastry served with jam",
      price: 99,
      image: "https://source.unsplash.com/random/300x200/?croissant",
      category: "Breakfast",
      isSpecial: false
    }
  ];

  useEffect(() => {
    // In a real app, we would fetch from API
    // For now, using sample data
    setRestaurant(sampleRestaurant);
    setMenuItems(sampleMenuItems);
    setLoading(false);
  }, []);

  const { addToCart } = useCart();
  
  const handleAddToCart = (item: FoodItem) => {
    addToCart({
      _id: `cart-${item._id}`,
      foodItemId: item._id,
      name: item.name,
      price: item.price,
      image: item.image,
      restaurantId: restaurant?._id || '',
      restaurantName: restaurant?.name || ''
    });
    
    alert(`${item.name} added to cart!`);
  };

  const filteredItems = activeCategory === "all" 
    ? menuItems 
    : menuItems.filter(item => item.category.toLowerCase() === activeCategory.toLowerCase());

  if (loading) {
    return <div className="container mx-auto p-4">Loading...</div>;
  }

  if (!restaurant) {
    return <div className="container mx-auto p-4">Restaurant not found</div>;
  }

  return (
    <div className="container mx-auto p-4">
      {/* Restaurant Header */}
      <div className="relative h-64 w-full mb-6">
        <Image 
          src={restaurant.image} 
          alt={restaurant.name} 
          fill 
          style={{ objectFit: "cover" }} 
          className="rounded-lg" 
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-6">
          <h1 className="text-3xl font-bold text-white">{restaurant.name}</h1>
          <div className="flex items-center mt-2">
            <span className="text-yellow-400 mr-1">
              ★ {restaurant.rating}
            </span>
            <span className="text-white mx-2">•</span>
            <span className="text-white">{restaurant.cuisine.join(", ")}</span>
          </div>
        </div>
      </div>

      {/* Restaurant Info */}
      <div className="mb-8">
        <p className="text-gray-600 mb-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {restaurant.address}
        </p>
        <p className="text-gray-700">{restaurant.description}</p>
      </div>

      {/* Menu Categories */}
      <div className="flex overflow-x-auto space-x-4 mb-6 pb-2">
        <button 
          onClick={() => setActiveCategory("all")}
          className={`px-4 py-2 rounded-full whitespace-nowrap ${activeCategory === "all" ? "bg-green-600 text-white" : "bg-gray-200"}`}
        >
          All Items
        </button>
        <button 
          onClick={() => setActiveCategory("breakfast")}
          className={`px-4 py-2 rounded-full whitespace-nowrap ${activeCategory === "breakfast" ? "bg-green-600 text-white" : "bg-gray-200"}`}
        >
          Breakfast
        </button>
        <button 
          onClick={() => setActiveCategory("lunch")}
          className={`px-4 py-2 rounded-full whitespace-nowrap ${activeCategory === "lunch" ? "bg-green-600 text-white" : "bg-gray-200"}`}
        >
          Lunch
        </button>
        <button 
          onClick={() => setActiveCategory("dinner")}
          className={`px-4 py-2 rounded-full whitespace-nowrap ${activeCategory === "dinner" ? "bg-green-600 text-white" : "bg-gray-200"}`}
        >
          Dinner
        </button>
        <button 
          onClick={() => setActiveCategory("snacks")}
          className={`px-4 py-2 rounded-full whitespace-nowrap ${activeCategory === "snacks" ? "bg-green-600 text-white" : "bg-gray-200"}`}
        >
          Snacks
        </button>
      </div>

      {/* Menu Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div key={item._id} className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
            <div className="relative">
              <div className="h-48 w-full relative">
                <Image 
                  src={item.image} 
                  alt={item.name} 
                  fill 
                  style={{ objectFit: "cover" }} 
                />
              </div>
              {item.isSpecial && (
                <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                  Special
                </span>
              )}
              <button 
                onClick={() => handleAddToCart(item)}
                className="absolute bottom-2 right-2 bg-green-600 text-white p-2 rounded-full hover:bg-green-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-lg">{item.name}</h3>
              <p className="text-gray-600 text-sm mb-2">{item.description}</p>
              <p className="font-bold text-green-600">₹{item.price}</p>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <p className="text-center text-gray-500 py-8">No items found in this category</p>
      )}
    </div>
  );
}
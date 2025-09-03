"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";

// Components
const LocationInput = () => (
  <div className="relative w-full max-w-md mx-auto mb-4">
    <div className="flex items-center border rounded-md p-2 bg-white">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
      <input
        type="text"
        placeholder="Location..."
        className="w-full p-1 ml-2 focus:outline-none"
      />
    </div>
  </div>
);

const SearchBar = ({ onSearch }: { onSearch: (query: string) => void }) => {
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form onSubmit={handleSearch} className="relative w-full max-w-2xl mx-auto mb-6">
      <div className="flex items-center border rounded-md p-2 bg-white shadow-sm">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search for Home Kitchens & Foods..."
          className="w-full p-1 ml-2 focus:outline-none"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
    </form>
  );
};

const FoodCategory = ({ name, image }: { name: string; image: string }) => (
  <Link href={`/category/${name.toLowerCase()}`} className="flex flex-col items-center p-4 border rounded-lg hover:shadow-md transition-shadow">
    <div className="w-20 h-20 relative mb-2">
      <Image 
        src={image} 
        alt={name} 
        fill 
        style={{ objectFit: "cover" }} 
        className="rounded-full" 
      />
    </div>
    <span className="text-lg font-medium">{name}</span>
  </Link>
);

const FoodItem = ({ item }: { item: any }) => {
  const { addToCart } = useCart();
  
  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    addToCart({
      _id: `cart-${item._id}`,
      foodItemId: item._id,
      name: item.name,
      price: item.price,
      image: item.image,
      restaurantId: item.restaurant?.id || '',
      restaurantName: item.restaurant?.name || ''
    });
    
    alert(`${item.name} added to cart!`);
  };
  
  return (
    <div className="relative border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
      <button 
        className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md z-10"
        onClick={handleAddToCart}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>
      
      <Link href={`/food/${item._id}`}>
        <div className="w-full h-32 relative">
          <Image 
            src={item.image} 
            alt={item.name} 
            fill 
            style={{ objectFit: "cover" }} 
          />
        </div>
        <div className="p-3">
          <h3 className="font-medium">{item.name}</h3>
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm">{item.restaurant?.name}</span>
            <span className="font-bold text-green-600">₹{item.price}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};

const RestaurantCard = ({ restaurant }: { restaurant: any }) => (
  <Link href={`/restaurant/${restaurant._id}`} className="block border rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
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
    </div>
  </Link>
);

// Main Page Component
export default function Home() {
  const [specialItems, setSpecialItems] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        
        // Fetch special food items
        const specialsRes = await fetch('/api/foods?isSpecial=true');
        if (!specialsRes.ok) throw new Error('Failed to fetch special items');
        const specialsData = await specialsRes.json();
        
        // Format the data to match our component expectations
        const formattedSpecials = specialsData.foodItems.map((item: any) => ({
          _id: item._id,
          name: item.name,
          image: item.image,
          price: item.price,
          restaurant: { 
            id: item.restaurantId?._id || '',
            name: item.restaurantId?.name || 'Unknown Restaurant' 
          }
        }));
        
        setSpecialItems(formattedSpecials);
        
        // Fetch approved restaurants
        const restaurantsRes = await fetch('/api/restaurants?approvedOnly=true');
        if (!restaurantsRes.ok) throw new Error('Failed to fetch restaurants');
        const restaurantsData = await restaurantsRes.json();
        
        setRestaurants(restaurantsData.restaurants);
      } catch (error) {
        console.error('Error fetching data:', error);
        // Set empty arrays if fetch fails
        setSpecialItems([]);
        setRestaurants([]);
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, []);

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    setLoading(true);
    
    try {
      // Search for food items
      const foodRes = await fetch(`/api/foods?search=${encodeURIComponent(query)}`);
      if (!foodRes.ok) throw new Error('Failed to search food items');
      const foodData = await foodRes.json();
      
      // Format food items
      const formattedFoodItems = foodData.foodItems.map((item: any) => ({
        _id: item._id,
        name: item.name,
        image: item.image,
        price: item.price,
        restaurant: { 
          id: item.restaurantId?._id || '',
          name: item.restaurantId?.name || 'Unknown Restaurant' 
        }
      }));
      
      // Search for restaurants
      const restaurantRes = await fetch(`/api/restaurants?search=${encodeURIComponent(query)}&approvedOnly=true`);
      if (!restaurantRes.ok) throw new Error('Failed to search restaurants');
      const restaurantData = await restaurantRes.json();
      
      // Combine results
      setSearchResults([
        ...formattedFoodItems,
        ...restaurantData.restaurants
      ]);
    } catch (error) {
      console.error('Error searching:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { name: "Breakfast", image: "https://source.unsplash.com/random/100x100/?breakfast" },
    { name: "Lunch", image: "https://source.unsplash.com/random/100x100/?lunch" },
    { name: "Dinner", image: "https://source.unsplash.com/random/100x100/?dinner" },
    { name: "Snacks", image: "https://source.unsplash.com/random/100x100/?snacks" }
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Location Input */}
      <LocationInput />
      
      {/* Search Bar */}
      <SearchBar onSearch={handleSearch} />
      
      {isSearching ? (
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Search Results</h2>
          {searchResults.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {searchResults.map(item => (
                item.price ? (
                  <FoodItem key={item._id} item={item} />
                ) : (
                  <RestaurantCard key={item._id} restaurant={item} />
                )
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500">No results found</p>
          )}
          <button 
            onClick={() => setIsSearching(false)}
            className="mt-4 text-green-600 hover:underline"
          >
            Back to Home
          </button>
        </div>
      ) : (
        <>
          {/* Hero Banners */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="relative h-48 rounded-lg overflow-hidden">
              <Image 
                src="/banner.jpg" 
                alt="Taste That Feels Like Home - Wholesome, hand-cooked meals just like Mom makes" 
                fill 
                style={{ objectFit: "contain" }} 
                className="rounded-lg"
              />
            </div>
            
            <div className="relative h-48 rounded-lg overflow-hidden">
              <Image 
                src="/biryani.png" 
                alt="The Biriyani Like Mom's - Meals made with love and care, just like traditional home-cooked" 
                fill 
                style={{ objectFit: "contain" }} 
                className="rounded-lg"
              />
            </div>
          </div>
          
          {/* Food Categories */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            {categories.map((category, index) => (
              <FoodCategory key={index} name={category.name} image={category.image} />
            ))}
          </div>
          
          {/* Today's Special */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Today's Special :</h2>
            {loading ? (
              <p className="text-center">Loading...</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {specialItems.map(item => (
                  <FoodItem key={item._id} item={item} />
                ))}
              </div>
            )}
          </div>
          
          {/* Home Kitchen's */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Home Kitchen's</h2>
            {loading ? (
              <p className="text-center">Loading...</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {restaurants.map(restaurant => (
                  <RestaurantCard key={restaurant._id} restaurant={restaurant} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

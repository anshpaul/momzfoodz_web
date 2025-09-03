"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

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
  isApproved: boolean;
}

export default function RestaurantDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<{id: string; email: string; role: string; name: string} | null>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isAddingFood, setIsAddingFood] = useState(false);
  const [editingFoodId, setEditingFoodId] = useState<string | null>(null);

  // Form states
  const [restaurantForm, setRestaurantForm] = useState({
    name: "",
    description: "",
    address: "",
    location: "",
    image: "",
    cuisine: ""
  });

  const [foodForm, setFoodForm] = useState({
    name: "",
    description: "",
    price: 0,
    image: "",
    category: "Lunch",
    isSpecial: false
  });

  // Sample data for development
  const sampleRestaurant = {
    _id: "rest123",
    name: "BUCO Cafe",
    description: "A cozy cafe serving homemade Italian and Continental cuisine.",
    address: "123 Main Street, City Center",
    location: "City Center",
    image: "https://source.unsplash.com/random/800x400/?restaurant",
    cuisine: ["Italian", "Continental"],
    rating: 4.5,
    isApproved: true
  };

  const sampleFoodItems = [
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
    }
  ];

  useEffect(() => {
    async function checkAuthAndFetchData() {
      // Prevent multiple simultaneous calls
      if (authLoading) return;
      
      try {
        console.log("=== RESTAURANT DASHBOARD DEBUG ===");
        console.log("Starting authentication check...");
        console.log("Current URL:", window.location.href);
        
        // Check if user is authenticated and has the right role
        const authRes = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store"
        });

        console.log("Auth response status:", authRes.status);
        console.log("Auth response ok:", authRes.ok);

        if (!authRes.ok) {
          console.log("❌ Not authenticated, redirecting to login");
          console.log("Redirecting to /login...");
          setAuthLoading(false);
          setLoading(false);
          router.push("/login");
          return;
        }

        const authData = await authRes.json();
        console.log("✅ Auth successful! User data:", authData);
        console.log("User role:", authData.user?.role);
        
        if (!authData.user || (authData.user.role !== "restaurant" && authData.user.role !== "admin")) {
          console.log("❌ User does not have restaurant role, redirecting to home");
          console.log("Expected role: 'restaurant' or 'admin', got:", authData.user?.role);
          setAuthLoading(false);
          setLoading(false);
          router.push("/");
          return;
        }

        console.log("✅ Role check passed!");
        setUser(authData.user);
        setAuthLoading(false);

        // Fetch restaurant data for this user
        try {
          const restaurantRes = await fetch("/api/restaurants?userId=current", {
            credentials: "include"
          });

          if (restaurantRes.ok) {
            const restaurantData = await restaurantRes.json();
            console.log("Restaurant data:", restaurantData);
            
            if (restaurantData.restaurants && restaurantData.restaurants.length > 0) {
              const userRestaurant = restaurantData.restaurants[0];
              setRestaurant(userRestaurant);
              
              // Initialize form with restaurant data
              setRestaurantForm({
                name: userRestaurant.name,
                description: userRestaurant.description,
                address: userRestaurant.address,
                location: userRestaurant.location,
                image: userRestaurant.image,
                cuisine: Array.isArray(userRestaurant.cuisine) ? userRestaurant.cuisine.join(", ") : userRestaurant.cuisine
              });
              
              // Fetch food items for this restaurant
              const foodRes = await fetch(`/api/foods?restaurantId=${userRestaurant._id}`, {
                credentials: "include"
              });
              
              if (foodRes.ok) {
                const foodData = await foodRes.json();
                setFoodItems(foodData.foods || []);
              }
            } else {
              // No restaurant found - show registration form
              console.log("No restaurant found for user - needs to register restaurant");
              setRestaurant(null);
            }
          } else {
            console.log("Failed to fetch restaurants - using sample data for development");
            // For development, use sample data if API fails
            setRestaurant(sampleRestaurant);
            setFoodItems(sampleFoodItems);
            
            setRestaurantForm({
              name: sampleRestaurant.name,
              description: sampleRestaurant.description,
              address: sampleRestaurant.address,
              location: sampleRestaurant.location,
              image: sampleRestaurant.image,
              cuisine: sampleRestaurant.cuisine.join(", ")
            });
          }
        } catch (err) {
          console.error("Error fetching restaurant data:", err);
          // For development, use sample data if API fails
          setRestaurant(sampleRestaurant);
          setFoodItems(sampleFoodItems);
          
          setRestaurantForm({
            name: sampleRestaurant.name,
            description: sampleRestaurant.description,
            address: sampleRestaurant.address,
            location: sampleRestaurant.location,
            image: sampleRestaurant.image,
            cuisine: sampleRestaurant.cuisine.join(", ")
          });
        }
      } catch (err) {
        console.error("Auth check error:", err);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    }

    checkAuthAndFetchData();
  }, []); // Dependencies intentionally omitted to run only once on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps

  const handleRestaurantFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setRestaurantForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFoodFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFoodForm(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFoodForm(prev => ({
        ...prev,
        [name]: name === "price" ? parseFloat(value) || 0 : value
      }));
    }
  };

  const saveRestaurantChanges = async () => {
    // In a real app, we would call the API to update restaurant
    if (restaurant) {
      const updatedRestaurant = {
        ...restaurant,
        name: restaurantForm.name,
        description: restaurantForm.description,
        address: restaurantForm.address,
        location: restaurantForm.location,
        image: restaurantForm.image,
        cuisine: restaurantForm.cuisine.split(",").map(item => item.trim())
      };
      
      setRestaurant(updatedRestaurant);
      setIsEditing(false);
      alert("Restaurant details updated successfully!");
    }
  };

  const addFoodItem = async () => {
    // In a real app, we would call the API to add food item
    const newFoodItem = {
      _id: `food${Date.now()}`,
      ...foodForm
    };
    
    setFoodItems(prev => [...prev, newFoodItem]);
    setIsAddingFood(false);
    setFoodForm({
      name: "",
      description: "",
      price: 0,
      image: "",
      category: "Lunch",
      isSpecial: false
    });
    alert("Food item added successfully!");
  };

  const editFoodItem = (item: FoodItem) => {
    setEditingFoodId(item._id);
    setFoodForm({
      name: item.name,
      description: item.description,
      price: item.price,
      image: item.image,
      category: item.category,
      isSpecial: item.isSpecial
    });
  };

  const updateFoodItem = async () => {
    // In a real app, we would call the API to update food item
    if (editingFoodId) {
      const updatedItems = foodItems.map(item => {
        if (item._id === editingFoodId) {
          return {
            ...item,
            name: foodForm.name,
            description: foodForm.description,
            price: foodForm.price,
            image: foodForm.image,
            category: foodForm.category,
            isSpecial: foodForm.isSpecial
          };
        }
        return item;
      });
      
      setFoodItems(updatedItems);
      setEditingFoodId(null);
      setFoodForm({
        name: "",
        description: "",
        price: 0,
        image: "",
        category: "Lunch",
        isSpecial: false
      });
      alert("Food item updated successfully!");
    }
  };

  const deleteFoodItem = async (id: string) => {
    // In a real app, we would call the API to delete food item
    if (confirm("Are you sure you want to delete this item?")) {
      const updatedItems = foodItems.filter(item => item._id !== id);
      setFoodItems(updatedItems);
      alert("Food item deleted successfully!");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="container mx-auto p-4 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your restaurant dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto p-4 text-center py-16">
        <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
        <p className="text-gray-600 mb-8">You need to be logged in as a restaurant owner to access this page.</p>
        <Link href="/login" className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors">
          Login
        </Link>
      </div>
    );
  }

  if (loading) {
    return <div className="container mx-auto p-4">Loading...</div>;
  }

  if (!restaurant) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Welcome to Your Restaurant Dashboard!</h1>
            <p className="text-gray-600 mt-2">Hello, {user?.name}! Let's get your restaurant set up.</p>
          </div>
          <div className="text-sm text-gray-500 bg-gray-100 px-3 py-2 rounded-lg">
            <span className="font-medium">Account:</span> {user?.role}
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-blue-50 border border-green-200 rounded-lg p-8 max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-4 text-green-800">Set Up Your Restaurant</h2>
            <p className="text-green-700 mb-6">Complete your restaurant registration to start adding menu items and managing orders.</p>
          </div>
          
          {/* Quick Restaurant Registration Form */}
          <div className="bg-white rounded-lg p-6 shadow-md">
            <h3 className="text-lg font-semibold mb-4">Restaurant Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Restaurant Name *</label>
                <input 
                  type="text" 
                  name="name" 
                  value={restaurantForm.name} 
                  onChange={handleRestaurantFormChange}
                  placeholder="Enter your restaurant name"
                  className="w-full border rounded-md p-2"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                <input 
                  type="text" 
                  name="location" 
                  value={restaurantForm.location} 
                  onChange={handleRestaurantFormChange}
                  placeholder="e.g., Downtown, City Center"
                  className="w-full border rounded-md p-2"
                  required
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea 
                  name="description" 
                  value={restaurantForm.description} 
                  onChange={handleRestaurantFormChange}
                  placeholder="Describe your restaurant and cuisine"
                  className="w-full border rounded-md p-2 h-20"
                  required
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                <input 
                  type="text" 
                  name="address" 
                  value={restaurantForm.address} 
                  onChange={handleRestaurantFormChange}
                  placeholder="Full address of your restaurant"
                  className="w-full border rounded-md p-2"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Restaurant Image URL *</label>
                <input 
                  type="text" 
                  name="image" 
                  value={restaurantForm.image} 
                  onChange={handleRestaurantFormChange}
                  placeholder="https://example.com/restaurant-image.jpg"
                  className="w-full border rounded-md p-2"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cuisine Types *</label>
                <input 
                  type="text" 
                  name="cuisine" 
                  value={restaurantForm.cuisine} 
                  onChange={handleRestaurantFormChange}
                  placeholder="e.g., Italian, Chinese, Fast Food"
                  className="w-full border rounded-md p-2"
                  required
                />
              </div>
            </div>
            
            <div className="mt-6 flex flex-col sm:flex-row gap-4">
              <button 
                onClick={async () => {
                  try {
                    setLoading(true);
                    const response = await fetch("/api/restaurants", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({
                        ...restaurantForm,
                        cuisine: restaurantForm.cuisine.split(",").map(item => item.trim()).filter(item => item !== "")
                      }),
                      credentials: "include"
                    });
                    
                    if (response.ok) {
                      alert("Restaurant registered successfully! Refreshing dashboard...");
                      window.location.reload();
                    } else {
                      const data = await response.json();
                      alert(`Error: ${data.error || "Failed to register restaurant"}`);
                    }
                  } catch (err) {
                    alert("Error registering restaurant. Please try again.");
                  } finally {
                    setLoading(false);
                  }
                }}
                disabled={loading || !restaurantForm.name || !restaurantForm.description || !restaurantForm.address || !restaurantForm.location || !restaurantForm.image || !restaurantForm.cuisine}
                className="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? "Registering..." : "Register Restaurant"}
              </button>
              
              <Link 
                href="/register-restaurant" 
                className="flex-1 text-center bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Use Full Registration Form
              </Link>
            </div>
            
            <p className="text-sm text-gray-600 mt-4 text-center">
              After registration, your restaurant will be reviewed by admin before it goes live. You can still add menu items in the meantime.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Restaurant Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back, {user?.name}! Manage your restaurant "{restaurant.name}" from here.</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500 bg-gray-100 px-3 py-2 rounded-lg">
            <span className="font-medium">Account:</span> {user?.role}
          </div>
          <div className="text-sm text-green-600 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
            <span className="font-medium">Status:</span> {restaurant.isApproved ? "Approved" : "Pending Review"}
          </div>
        </div>
      </div>
      
      {/* Restaurant Profile Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Restaurant Profile</h2>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {isEditing ? "Cancel" : "Edit Profile"}
          </button>
        </div>

        {isEditing ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Restaurant Name</label>
              <input 
                type="text" 
                name="name" 
                value={restaurantForm.name} 
                onChange={handleRestaurantFormChange}
                className="w-full border rounded-md p-2"
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea 
                name="description" 
                value={restaurantForm.description} 
                onChange={handleRestaurantFormChange}
                className="w-full border rounded-md p-2 h-24"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input 
                type="text" 
                name="address" 
                value={restaurantForm.address} 
                onChange={handleRestaurantFormChange}
                className="w-full border rounded-md p-2"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input 
                type="text" 
                name="location" 
                value={restaurantForm.location} 
                onChange={handleRestaurantFormChange}
                className="w-full border rounded-md p-2"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
              <input 
                type="text" 
                name="image" 
                value={restaurantForm.image} 
                onChange={handleRestaurantFormChange}
                className="w-full border rounded-md p-2"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cuisine (comma separated)</label>
              <input 
                type="text" 
                name="cuisine" 
                value={restaurantForm.cuisine} 
                onChange={handleRestaurantFormChange}
                className="w-full border rounded-md p-2"
              />
            </div>
            
            <div className="md:col-span-2 mt-4">
              <button 
                onClick={saveRestaurantChanges}
                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
              <div className="relative h-48 w-full">
                <Image 
                  src={restaurant.image} 
                  alt={restaurant.name} 
                  fill 
                  style={{ objectFit: "cover" }} 
                  className="rounded-lg" 
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <h3 className="font-bold text-lg">{restaurant.name}</h3>
              <p className="text-gray-600 mb-2">{restaurant.description}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="font-medium">Address:</span> {restaurant.address}
                </div>
                <div>
                  <span className="font-medium">Location:</span> {restaurant.location}
                </div>
                <div>
                  <span className="font-medium">Cuisine:</span> {restaurant.cuisine.join(", ")}
                </div>
                <div>
                  <span className="font-medium">Rating:</span> {restaurant.rating} ★
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Food Items Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Menu Items</h2>
          <div className="flex space-x-2">
            <Link 
              href="/dashboard/restaurant/add-food"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Add Food (New Page)
            </Link>
            <button 
              onClick={() => {
                setIsAddingFood(true);
                setEditingFoodId(null);
                setFoodForm({
                  name: "",
                  description: "",
                  price: 0,
                  image: "",
                  category: "Lunch",
                  isSpecial: false
                });
              }}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Quick Add Item
            </button>
          </div>
        </div>

        {/* Add/Edit Food Form */}
        {(isAddingFood || editingFoodId) && (
          <div className="bg-gray-50 p-4 rounded-md mb-6">
            <h3 className="font-bold mb-4">{editingFoodId ? "Edit Food Item" : "Add New Food Item"}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input 
                  type="text" 
                  name="name" 
                  value={foodForm.name} 
                  onChange={handleFoodFormChange}
                  className="w-full border rounded-md p-2"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                <input 
                  type="number" 
                  name="price" 
                  value={foodForm.price} 
                  onChange={handleFoodFormChange}
                  className="w-full border rounded-md p-2"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea 
                  name="description" 
                  value={foodForm.description} 
                  onChange={handleFoodFormChange}
                  className="w-full border rounded-md p-2 h-20"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                <input 
                  type="text" 
                  name="image" 
                  value={foodForm.image} 
                  onChange={handleFoodFormChange}
                  className="w-full border rounded-md p-2"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select 
                  name="category" 
                  value={foodForm.category} 
                  onChange={handleFoodFormChange}
                  className="w-full border rounded-md p-2"
                >
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Dinner">Dinner</option>
                  <option value="Snacks">Snacks</option>
                </select>
              </div>
              
              <div className="md:col-span-2">
                <label className="flex items-center">
                  <input 
                    type="checkbox" 
                    name="isSpecial" 
                    checked={foodForm.isSpecial} 
                    onChange={handleFoodFormChange}
                    className="mr-2"
                  />
                  <span className="text-sm font-medium text-gray-700">Mark as Today's Special</span>
                </label>
              </div>
              
              <div className="md:col-span-2 flex space-x-4">
                <button 
                  onClick={editingFoodId ? updateFoodItem : addFoodItem}
                  className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  {editingFoodId ? "Update Item" : "Add Item"}
                </button>
                <button 
                  onClick={() => {
                    setIsAddingFood(false);
                    setEditingFoodId(null);
                  }}
                  className="px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Food Items List */}
        {foodItems.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No menu items added yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {foodItems.map((item) => (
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
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-lg">{item.name}</h3>
                      <p className="text-sm text-gray-500">{item.category}</p>
                    </div>
                    <p className="font-bold text-green-600">₹{item.price}</p>
                  </div>
                  <p className="text-gray-600 text-sm my-2">{item.description}</p>
                  <div className="flex space-x-2 mt-4">
                    <button 
                      onClick={() => editFoodItem(item)}
                      className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => deleteFoodItem(item._id)}
                      className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
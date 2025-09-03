"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

interface FoodItemProps {
  _id: string;
  name: string;
  restaurantName: string;
  restaurantId: string;
  price: number;
  image: string;
}

export default function FoodItem({ _id, name, restaurantName, restaurantId, price, image }: FoodItemProps) {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart({
      _id: `cart-${_id}`, // Generate a unique ID for the cart item
      foodItemId: _id,
      name,
      restaurantId,
      restaurantName,
      price,
      image,
      quantity: 1
    });
    
    // Show feedback to user
    alert(`${name} added to cart!`);
  };

  return (
    <div className="relative group">
      <div className="relative h-36 w-full overflow-hidden rounded-lg">
        <Image 
          src={image} 
          alt={name} 
          fill 
          style={{ objectFit: "cover" }} 
          className="group-hover:scale-110 transition-transform duration-300" 
        />
        <button 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleAddToCart();
          }}
          className="absolute bottom-2 right-2 bg-green-600 text-white p-1.5 rounded-full hover:bg-green-700 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>
      <Link href={`/restaurant/${restaurantId}`}>
        <div className="mt-2">
          <h3 className="font-medium text-sm">{name}</h3>
          <p className="text-xs text-gray-500">{restaurantName}</p>
          <p className="text-sm font-bold text-green-600 mt-1">₹{price}</p>
        </div>
      </Link>
    </div>
  );
}
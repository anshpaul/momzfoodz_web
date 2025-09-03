"use client";

import { useCart } from "@/context/CartContext";

export default function CartCount() {
  const { cartCount } = useCart();
  
  if (cartCount === 0) return null;
  
  return (
    <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
      {cartCount > 9 ? '9+' : cartCount}
    </span>
  );
}
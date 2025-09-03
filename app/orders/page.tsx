"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

interface OrderItem {
  foodItemId: {
    _id: string;
    name: string;
    price: number;
    image: string;
  };
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  restaurantId: {
    _id: string;
    name: string;
    image: string;
  };
  items: OrderItem[];
  totalAmount: number;
  status: "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";
  createdAt: string;
  deliveryAddress: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Sample data for development
  // const sampleOrders: Order[] = [
  //   {
  //     _id: "order1",
  //     restaurantId: {
  //       _id: "rest1",
  //       name: "South Indian Kitchen",
  //       image: "https://source.unsplash.com/random/100x100/?restaurant"
  //     },
  //     items: [
  //       {
  //         foodItemId: {
  //           _id: "food1",
  //           name: "Masala Dosa",
  //           price: 149,
  //           image: "https://source.unsplash.com/random/100x100/?dosa"
  //         },
  //         quantity: 2,
  //         price: 298
  //       },
  //       {
  //         foodItemId: {
  //           _id: "food2",
  //           name: "Idli Sambar",
  //           price: 99,
  //           image: "https://source.unsplash.com/random/100x100/?idli"
  //         },
  //         quantity: 1,
  //         price: 99
  //       }
  //     ],
  //     totalAmount: 397,
  //     status: "delivered",
  //     createdAt: "2023-06-15T10:30:00Z",
  //     deliveryAddress: "123 Main St, Apartment 4B, Mumbai"
  //   },
  //   {
  //     _id: "order2",
  //     restaurantId: {
  //       _id: "rest2",
  //       name: "BUCO Cafe",
  //       image: "https://source.unsplash.com/random/100x100/?cafe"
  //     },
  //     items: [
  //       {
  //         foodItemId: {
  //           _id: "food3",
  //           name: "Margherita Pizza",
  //           price: 299,
  //           image: "https://source.unsplash.com/random/100x100/?pizza"
  //         },
  //         quantity: 1,
  //         price: 299
  //       }
  //     ],
  //     totalAmount: 299,
  //     status: "preparing",
  //     createdAt: "2023-06-18T18:45:00Z",
  //     deliveryAddress: "456 Park Avenue, Mumbai"
  //   }
  // ];

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders", {
          method: "GET",
          credentials: "include",
        });

        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders || []);
        } else {
          console.error("Failed to fetch orders");
          setOrders([]);
        }
      } catch (err) {
        console.error("Error fetching orders:", err);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  const getStatusBadge = (status: Order["status"]) => {
    const statusConfig = {
      pending: { color: "bg-yellow-100 text-yellow-800", text: "Pending" },
      confirmed: { color: "bg-blue-100 text-blue-800", text: "Confirmed" },
      preparing: { color: "bg-purple-100 text-purple-800", text: "Preparing" },
      out_for_delivery: { color: "bg-indigo-100 text-indigo-800", text: "Out for Delivery" },
      delivered: { color: "bg-green-100 text-green-800", text: "Delivered" },
      cancelled: { color: "bg-red-100 text-red-800", text: "Cancelled" }
    };

    const config = statusConfig[status];
    return (
      <span className={`${config.color} text-xs px-2 py-1 rounded`}>
        {config.text}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (loading) {
    return <div className="container mx-auto p-4">Loading...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="container mx-auto p-4 text-center py-16">
        <div className="mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold mb-4">No orders yet</h2>
        <p className="text-gray-600 mb-8">You haven't placed any orders yet.</p>
        <Link href="/" className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors">
          Browse Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Your Orders</h1>
      
      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order._id} className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* Order Header */}
            <div className="bg-gray-50 p-4 border-b flex justify-between items-center">
              <div className="flex items-center">
                <div className="w-12 h-12 relative flex-shrink-0">
                  <Image 
                    src={order.restaurantId.image} 
                    alt={order.restaurantId.name} 
                    fill 
                    style={{ objectFit: "cover" }} 
                    className="rounded-md" 
                  />
                </div>
                <div className="ml-3">
                  <Link href={`/restaurant/${order.restaurantId._id}`} className="font-bold hover:text-green-600">
                    {order.restaurantId.name}
                  </Link>
                  <div className="text-xs text-gray-500">
                    Order #{order._id.slice(-6)} • {formatDate(order.createdAt)}
                  </div>
                </div>
              </div>
              <div>
                {getStatusBadge(order.status)}
              </div>
            </div>
            
            {/* Order Items */}
            <div className="p-4">
              <div className="space-y-3">
                {order.items.map((item, index) => (
                  <div key={index} className="flex items-center">
                    <div className="w-10 h-10 relative flex-shrink-0">
                      <Image 
                        src={item.foodItemId.image} 
                        alt={item.foodItemId.name} 
                        fill 
                        style={{ objectFit: "cover" }} 
                        className="rounded-md" 
                      />
                    </div>
                    <div className="ml-3 flex-grow">
                      <div className="font-medium text-sm">{item.foodItemId.name}</div>
                      <div className="text-xs text-gray-500">₹{item.foodItemId.price} × {item.quantity}</div>
                    </div>
                    <div className="font-medium">₹{item.price}</div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 pt-4 border-t flex justify-between items-center">
                <div>
                  <div className="text-sm text-gray-500">Delivery Address:</div>
                  <div className="text-sm">{order.deliveryAddress}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">Total Amount:</div>
                  <div className="font-bold text-green-600">₹{order.totalAmount}</div>
                </div>
              </div>
              
              {/* Order Actions */}
              <div className="mt-4 flex justify-end space-x-3">
                <Link 
                  href={`/restaurant/${order.restaurantId._id}`}
                  className="text-sm text-green-600 hover:text-green-700"
                >
                  Order Again
                </Link>
                {order.status === "delivered" && (
                  <button className="text-sm text-blue-600 hover:text-blue-700">
                    Leave Review
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
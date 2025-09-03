import Link from "next/link";
import "./globals.css";
import { Suspense } from "react";
import { CartProvider } from '@/context/CartContext';
import CartCount from "@/components/CartCount";
import ProfileMenu from "@/components/ProfileMenu";

export const metadata = {
  title: "MomzFoodz",
  description: "Home food delivery app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // We'll handle admin status in client components instead of here
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <header className="bg-white shadow-md">
            <div className="container mx-auto p-4">
              <div className="flex items-center justify-between">
                <Link href="/" className="text-2xl font-bold text-green-600">MomzFoodz</Link>
                
                <div className="flex items-center gap-4">
                  <ProfileMenu />
                  
                  <Link href="/cart" className="hover:text-green-600 relative">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <Suspense fallback={null}>
                      <CartCount />
                    </Suspense>
                  </Link>
                </div>
              </div>
            </div>
          </header>
          <main>{children}</main>
        </CartProvider>
      </body>
    </html>
  );
}

import Image from "next/image";
import Link from "next/link";

interface RestaurantCardProps {
  id: string;
  name: string;
  image: string;
  cuisine: string[];
  rating: number;
}

export default function RestaurantCard({ id, name, image, cuisine, rating }: RestaurantCardProps) {
  return (
    <Link href={`/restaurant/${id}`} className="block group">
      <div className="relative h-48 w-full overflow-hidden rounded-lg">
        <Image 
          src={image} 
          alt={name} 
          fill 
          style={{ objectFit: "cover" }} 
          className="group-hover:scale-105 transition-transform duration-300" 
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
          <h3 className="text-white font-bold">{name}</h3>
          <div className="flex items-center mt-1">
            <span className="text-yellow-400 mr-1">
              ★ {rating}
            </span>
            <span className="text-white text-xs mx-1">•</span>
            <span className="text-white text-sm">{cuisine.join(", ")}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
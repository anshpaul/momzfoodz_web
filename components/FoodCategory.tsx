import Image from "next/image";
import Link from "next/link";

interface FoodCategoryProps {
  name: string;
  image: string;
  onClick?: () => void;
}

export default function FoodCategory({ name, image, onClick }: FoodCategoryProps) {
  return (
    <div 
      className="flex flex-col items-center cursor-pointer transition-transform hover:scale-105"
      onClick={onClick}
    >
      <div className="w-16 h-16 md:w-20 md:h-20 relative mb-2">
        <Image 
          src={image} 
          alt={name} 
          fill 
          style={{ objectFit: "cover" }} 
          className="rounded-full border-2 border-green-500" 
        />
      </div>
      <span className="text-sm font-medium">{name}</span>
    </div>
  );
}
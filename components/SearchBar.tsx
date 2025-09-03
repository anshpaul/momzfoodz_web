"use client";

import { useState, useEffect, useRef } from "react";

interface SearchResult {
  _id: string;
  name: string;
  image: string;
  type: "food" | "restaurant";
  price?: number;
  restaurantName?: string;
  cuisine?: string[];
}

interface SearchBarProps {
  onSearch: (query: string) => void;
  onResultSelect: (result: SearchResult) => void;
}

export default function SearchBar({ onSearch, onResultSelect }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Sample search results for development
  const sampleResults: SearchResult[] = [
    {
      _id: "food1",
      name: "Masala Dosa",
      image: "https://source.unsplash.com/random/100x100/?dosa",
      type: "food",
      price: 149,
      restaurantName: "South Indian Kitchen"
    },
    {
      _id: "food2",
      name: "Idli Sambar",
      image: "https://source.unsplash.com/random/100x100/?idli",
      type: "food",
      price: 99,
      restaurantName: "South Indian Kitchen"
    },
    {
      _id: "rest1",
      name: "BUCO Cafe",
      image: "https://source.unsplash.com/random/100x100/?cafe",
      type: "restaurant",
      cuisine: ["Italian", "Continental"]
    },
    {
      _id: "rest2",
      name: "Zen Cafe",
      image: "https://source.unsplash.com/random/100x100/?restaurant",
      type: "restaurant",
      cuisine: ["Japanese", "Asian"]
    }
  ];

  useEffect(() => {
    // In a real app, we would call the API to search
    // For now, using sample data
    if (query.trim()) {
      const filtered = sampleResults.filter(item =>
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        (item.type === "food" && item.restaurantName?.toLowerCase().includes(query.toLowerCase())) ||
        (item.type === "restaurant" && item.cuisine?.some(c => c.toLowerCase().includes(query.toLowerCase())))
      );
      setResults(filtered);
    } else {
      setResults([]);
    }
  }, [query]);

  useEffect(() => {
    // Close search results when clicking outside
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
      setShowResults(false);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    onResultSelect(result);
    setQuery("");
    setShowResults(false);
  };

  return (
    <div className="relative w-full" ref={searchRef}>
      <form onSubmit={handleSearch}>
        <div className="flex items-center border rounded-md bg-white overflow-hidden">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowResults(true)}
            placeholder="Search for Home Kitchens & Foods..."
            className="py-2 px-4 w-full outline-none"
          />
          <button 
            type="submit"
            className="px-4 py-2 bg-green-600 text-white hover:bg-green-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </div>
      </form>
      
      {showResults && results.length > 0 && (
        <div className="absolute z-20 w-full mt-1 bg-white border rounded-md shadow-lg max-h-96 overflow-y-auto">
          {results.map((result) => (
            <div 
              key={result._id}
              className="flex items-center p-3 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
              onClick={() => handleResultClick(result)}
            >
              <div className="w-12 h-12 relative flex-shrink-0">
                <img 
                  src={result.image} 
                  alt={result.name} 
                  className="w-full h-full object-cover rounded-md" 
                />
              </div>
              <div className="ml-3">
                <div className="font-medium">{result.name}</div>
                <div className="text-xs text-gray-500">
                  {result.type === "food" ? (
                    <>
                      <span className="bg-orange-100 text-orange-800 text-xs px-2 py-0.5 rounded mr-2">Food</span>
                      <span>{result.restaurantName}</span>
                      {result.price && <span className="ml-2 font-medium">₹{result.price}</span>}
                    </>
                  ) : (
                    <>
                      <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded mr-2">Restaurant</span>
                      {result.cuisine?.join(", ")}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
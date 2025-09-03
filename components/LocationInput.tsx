"use client";

import { useState, useEffect } from "react";

interface LocationInputProps {
  onLocationChange?: (location: string) => void;
}

export default function LocationInput({ onLocationChange }: LocationInputProps) {
  const [location, setLocation] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Sample location suggestions for development
  const sampleLocations = [
    "Andheri, Mumbai",
    "Bandra, Mumbai",
    "Powai, Mumbai",
    "Juhu, Mumbai",
    "Worli, Mumbai"
  ];

  useEffect(() => {
    // In a real app, we would use browser geolocation API
    // and integrate with Google Places API for location suggestions
    const savedLocation = localStorage.getItem("userLocation");
    if (savedLocation) {
      setLocation(savedLocation);
      onLocationChange?.(savedLocation);
    }
  }, [onLocationChange]);

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocation(value);
    
    // Filter suggestions based on input
    if (value.trim()) {
      const filtered = sampleLocations.filter(loc => 
        loc.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const selectLocation = (loc: string) => {
    setLocation(loc);
    setSuggestions([]);
    setShowSuggestions(false);
    localStorage.setItem("userLocation", loc);
    onLocationChange?.(loc);
  };

  const detectCurrentLocation = () => {
    // In a real app, we would use browser geolocation API
    // For now, just simulate with a fixed location
    const detectedLocation = "Andheri, Mumbai";
    setLocation(detectedLocation);
    localStorage.setItem("userLocation", detectedLocation);
    onLocationChange?.(detectedLocation);
  };

  return (
    <div className="relative">
      <div className="flex items-center border rounded-md bg-white overflow-hidden">
        <div className="pl-3 text-green-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <input
          type="text"
          value={location}
          onChange={handleLocationChange}
          placeholder="Enter your location"
          className="py-2 px-3 w-full outline-none"
          onFocus={() => location.trim() && setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
        />
        {location ? (
          <button 
            onClick={() => {
              setLocation("");
              localStorage.removeItem("userLocation");
              onLocationChange?.("");
            }}
            className="px-3 text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        ) : (
          <button 
            onClick={detectCurrentLocation}
            className="px-3 text-sm text-green-600 hover:text-green-700 whitespace-nowrap"
          >
            Detect
          </button>
        )}
      </div>
      
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg">
          {suggestions.map((suggestion, index) => (
            <div 
              key={index}
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => selectLocation(suggestion)}
            >
              <div className="flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                {suggestion}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
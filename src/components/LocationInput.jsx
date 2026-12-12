import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, X, LocateFixed, Search, Loader2, ArrowRight } from "lucide-react";

// Dummy locations for Autocomplete
const MOCK_LOCATIONS = [
  "Connaught Place, New Delhi",
  "Indira Gandhi International Airport (T3)",
  "Cyber City, Gurugram",
  "Noida Sector 62",
  "Bandra West, Mumbai",
  "Koramangala, Bangalore",
  "Hitech City, Hyderabad",
  "Salt Lake Sector V, Kolkata",
  "Hinjewadi Phase 1, Pune",
];

const LocationInput = ({ type = "pickup", placeholder, value, onChange, onSelectLocation }) => {
  const [inputValue, setInputValue] = useState(value || "");
  const [isFocused, setIsFocused] = useState(false);
  const [filteredLocations, setFilteredLocations] = useState([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isLocating, setIsLocating] = useState(false);
  
  const containerRef = useRef(null);

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter logic
  useEffect(() => {
    if (inputValue.trim() === "") {
      setFilteredLocations([]);
      return;
    }
    const filtered = MOCK_LOCATIONS.filter((loc) =>
      loc.toLowerCase().includes(inputValue.toLowerCase())
    );
    setFilteredLocations(filtered);
    setHighlightedIndex(-1);
  }, [inputValue]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    if (onChange) onChange(val);
    setIsFocused(true);
  };

  const handleSelect = (location) => {
    setInputValue(location);
    if (onChange) onChange(location);
    if (onSelectLocation) onSelectLocation(location);
    setIsFocused(false);
  };

  const handleClear = () => {
    setInputValue("");
    if (onChange) onChange("");
    if (onSelectLocation) onSelectLocation("");
    setFilteredLocations([]);
  };

  // Keyboard Navigation
  const handleKeyDown = (e) => {
    if (!isFocused || filteredLocations.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < filteredLocations.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0) {
        handleSelect(filteredLocations[highlightedIndex]);
      }
    } else if (e.key === "Escape") {
      setIsFocused(false);
    }
  };

  // Simulate Current Location Fetching
  const handleUseCurrentLocation = () => {
    setIsLocating(true);
    setTimeout(() => {
      const mockCurrentLocation = "Sector 44, Gurugram (Current Location)";
      handleSelect(mockCurrentLocation);
      setIsLocating(false);
    }, 1500); // 1.5s delay to show spinner
  };

  // Determine Left Icon based on type
  const LeftIcon = () => {
    if (type === "pickup") {
      return (
        <div className="relative flex items-center justify-center">
          <div className="w-3 h-3 bg-green-500 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.6)] z-10"></div>
          <div className="absolute top-3 w-0.5 h-6 bg-gray-600"></div>
        </div>
      );
    }
    return <div className="w-3 h-3 bg-red-500 rounded-sm shadow-[0_0_10px_rgba(239,68,68,0.6)]"></div>;
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      
      {/* Input Box */}
      <div className={`relative flex items-center bg-black/40 border ${isFocused ? "border-cyan-400/50 ring-1 ring-cyan-400/50" : "border-white/10"} rounded-xl py-3 pl-12 pr-12 transition-all duration-300 backdrop-blur-md`}>
        
        {/* Left Indicator */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2">
          <LeftIcon />
        </div>

        {/* Input Field */}
        <input
          type="text"
          placeholder={placeholder || "Search for a location..."}
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => setIsFocused(true)}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent text-white placeholder:text-gray-500 focus:outline-none text-sm font-medium"
        />

        {/* Right Actions (Clear / Locate) */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {inputValue && (
            <button onClick={handleClear} className="p-1 text-gray-400 hover:text-white transition-colors bg-white/5 rounded-full">
              <X size={14} />
            </button>
          )}
          
          {type === "pickup" && (
            <button 
              onClick={handleUseCurrentLocation}
              disabled={isLocating}
              className="p-1.5 text-cyan-400 hover:text-cyan-300 transition-colors bg-cyan-400/10 rounded-full disabled:opacity-50"
              title="Use Current Location"
            >
              {isLocating ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />}
            </button>
          )}
        </div>
      </div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {isFocused && inputValue.trim() !== "" && filteredLocations.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-[110%] left-0 right-0 z-50 bg-[#0a1120]/95 backdrop-blur-2xl border border-white/10 rounded-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] overflow-hidden"
          >
            <ul className="max-h-60 overflow-y-auto py-2">
              {filteredLocations.map((loc, index) => (
                <li
                  key={loc}
                  onClick={() => handleSelect(loc)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  className={`px-4 py-3 flex items-center gap-3 cursor-pointer transition-colors ${
                    highlightedIndex === index ? "bg-cyan-500/20 text-white" : "text-gray-300 hover:bg-white/5"
                  }`}
                >
                  <MapPin size={16} className={highlightedIndex === index ? "text-cyan-400" : "text-gray-500"} />
                  <span className="text-sm font-medium">{loc}</span>
                  {highlightedIndex === index && <ArrowRight size={14} className="ml-auto text-cyan-400" />}
                </li>
              ))}
            </ul>
            <div className="bg-black/50 px-4 py-2 text-[10px] text-gray-500 flex justify-between uppercase tracking-wider">
              <span>Use ↑ ↓ to navigate</span>
              <span>Enter to select</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default LocationInput;
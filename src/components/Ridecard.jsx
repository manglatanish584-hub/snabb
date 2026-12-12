import React from "react";
import { motion } from "framer-motion";
import { Bike, CarFront, Truck, CheckCircle2 } from "lucide-react";

function Ridecard({ name, price, time, selected, onClick, capacity, tag }) {
  
  // Ride Name ke hisaab se Icon aur Color decide karne ka logic
  const getIconDetails = () => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes("bike")) {
      return { icon: <Bike size={28} />, color: "text-yellow-400", bg: "bg-yellow-400/10" };
    }
    if (lowerName.includes("auto")) {
      return { icon: <Truck size={28} />, color: "text-green-400", bg: "bg-green-400/10" };
    }
    // Default for Cab
    return { icon: <CarFront size={28} />, color: "text-blue-400", bg: "bg-blue-400/10" };
  };

  const { icon, color, bg } = getIconDetails();

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative cursor-pointer w-full p-4 rounded-2xl border transition-all duration-300 flex items-center justify-between overflow-hidden group ${
        selected
          ? "bg-cyan-950/40 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.15)]"
          : "bg-[#0a1120]/60 backdrop-blur-md border-white/10 hover:bg-white/5 hover:border-white/20"
      }`}
    >
      {/* Selected ke waqt ek subtle gradient background */}
      {selected && (
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-transparent pointer-events-none"></div>
      )}

      {/* Left Side: Icon & Details */}
      <div className="flex items-center gap-4 relative z-10">
        {/* Ride Icon */}
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-colors ${selected ? "bg-cyan-400/20" : bg}`}>
          <div className={`${selected ? "text-cyan-400" : color}`}>
            {icon}
          </div>
        </div>

        {/* Text Info */}
        <div>
          <div className="flex items-center gap-2">
            <h3 className={`font-bold text-lg ${selected ? "text-white" : "text-gray-200"}`}>
              {name}
            </h3>
            {/* Optional Tag (e.g., "Fastest", "AC") */}
            {tag && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-gray-300 border border-white/5">
                {tag}
              </span>
            )}
          </div>
          
          <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span>
            {time}
          </p>
          
          {/* Optional Capacity Info */}
          {capacity && (
            <p className="text-[11px] text-gray-500 mt-1">• {capacity}</p>
          )}
        </div>
      </div>

      {/* Right Side: Price & Selection Indicator */}
      <div className="flex flex-col items-end relative z-10 gap-1">
        <h3 className={`font-black text-xl ${selected ? "text-cyan-400" : "text-white"}`}>
          ₹{price}
        </h3>
        
        {/* Radio / Checkmark indicator */}
        <div className="flex items-center gap-1 mt-1">
          {selected ? (
            <motion.div 
              initial={{ scale: 0 }} 
              animate={{ scale: 1 }} 
              className="flex items-center gap-1 text-[11px] font-bold text-cyan-400 uppercase tracking-wider"
            >
              <CheckCircle2 size={14} /> Selected
            </motion.div>
          ) : (
            <span className="text-[11px] font-medium text-gray-500 group-hover:text-gray-300 transition-colors uppercase tracking-wider">
              Select
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default Ridecard;

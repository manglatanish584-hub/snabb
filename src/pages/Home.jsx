
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Navigation,
  Bike,
  CarFront,
  Truck,
  CheckCircle2,
  X,
  ArrowRight,
} from "lucide-react";

import LiveMap from "../components/LiveMap";

// Ride Card Component
const Ridecard = ({ name, price, time, selected, onClick, icon }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`cursor-pointer p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-2 ${
        selected
          ? "bg-cyan-500/20 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]"
          : "bg-black/20 border-white/10 hover:bg-white/5"
      }`}
    >
      <div
        className={`p-3 rounded-full ${
          selected
            ? "bg-cyan-400 text-black"
            : "bg-white/10 text-gray-300"
        }`}
      >
        {icon}
      </div>

      <div className="text-center">
        <h3 className="font-bold text-white">{name}</h3>
        <p className="text-xs text-gray-400">{time}</p>
        <p className="text-sm font-semibold text-cyan-300 mt-1">
          ₹{price}
        </p>
      </div>
    </motion.div>
  );
};

// Main Home Component
function Home() {
  const [bookingDone, setBookingDone] = useState(false);
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [selectedRide, setSelectedRide] = useState("Auto");
  const [showRides, setShowRides] = useState(false);

  const rides = [
    {
      name: "Bike",
      price: 50,
      time: "5 min away",
      icon: <Bike size={24} />,
    },
    {
      name: "Auto",
      price: 100,
      time: "8 min away",
      icon: <Truck size={24} />,
    },
    {
      name: "Cab",
      price: 180,
      time: "10 min away",
      icon: <CarFront size={24} />,
    },
  ];

  const handleSeeRides = () => {
    if (!pickup.trim() || !drop.trim()) {
      alert("Please enter pickup and drop location");
      return;
    }

    setShowRides(true);
  };

  const handleBooking = () => {
    if (!pickup.trim() || !drop.trim()) {
      alert("Please enter pickup and drop location");
      return;
    }

    setBookingDone(true);
  };

  const resetBooking = () => {
    setBookingDone(false);
    setPickup("");
    setDrop("");
    setShowRides(false);
  };

  return (
    <div className="min-h-screen w-full bg-[#050a14] relative overflow-hidden flex flex-col font-sans">

      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Hero Section */}
      <section className="flex-1 relative z-10 flex items-center justify-center px-5 py-16 lg:py-24">

        {/* Decorative City Road Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">

          <div className="absolute top-10 right-[-10%] w-[70%] h-40 border border-cyan-400/20 rounded-full rotate-[-18deg]"></div>

          <div className="absolute top-32 right-[-5%] w-[65%] h-40 border border-blue-400/20 rounded-full rotate-[-18deg]"></div>

          <div className="absolute bottom-10 right-[-10%] w-[75%] h-48 border border-cyan-400/20 rounded-full rotate-[-18deg]"></div>

          {/* Moving Cars */}
          <motion.div
            animate={{ x: [0, 100, 0] }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute top-[25%] right-[15%] text-cyan-400/50"
          >
            <CarFront size={48} />
          </motion.div>

          <motion.div
            animate={{ x: [100, 0, 100] }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute bottom-[20%] right-[25%] text-blue-400/50"
          >
            <CarFront size={55} />
          </motion.div>
        </div>

        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">

          {/* Left Side - Hero Text */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center lg:text-left"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-300 text-sm font-semibold mb-6">
              <MapPin size={16} />
              YOUR CITY, YOUR RIDE
            </span>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight tracking-tight">
              Move faster.
              <span className="block text-cyan-400">
                Live better.
              </span>
            </h1>

            <p className="text-gray-400 text-lg mt-6 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              Your journey starts with Snabb. Book your ride in seconds
              and travel comfortably.
            </p>

            {/* Feature Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-10">
              {[
                ["⚡", "Quick Booking"],
                ["🛡️", "Safe Rides"],
                ["💳", "Affordable"],
                ["◷", "Save Time"],
              ].map(([icon, title]) => (
                <div
                  key={title}
                  className="bg-white/[0.04] border border-white/10 rounded-xl p-3 text-center backdrop-blur-md"
                >
                  <div className="text-2xl mb-2">{icon}</div>
                  <p className="text-white text-xs font-semibold">
                    {title}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Side - Booking Card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="w-full max-w-lg mx-auto"
          >
            <div className="bg-white/[0.06] backdrop-blur-[30px] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">

              <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-white/10 to-transparent pointer-events-none"></div>

              {/* Header */}
              <div className="mb-8 relative z-10">
                <h2 className="text-3xl font-bold text-white mb-2">
                  Book Your Ride
                </h2>

                <p className="text-gray-400 text-sm">
                  Where would you like to go today?
                </p>
              </div>

              {/* Input Fields */}
              <div className="space-y-4 relative z-10">

                {/* Pickup Input */}
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <div className="w-0.5 h-6 bg-gray-600"></div>
                  </div>

                  <input
                    type="text"
                    placeholder="Enter pickup location"
                    value={pickup}
                    onChange={(e) => {
                      setPickup(e.target.value);
                      setShowRides(false);
                    }}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400 transition-all"
                  />
                </div>

                {/* Drop Input */}
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2">
                    <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                  </div>

                  <input
                    type="text"
                    placeholder="Enter drop location"
                    value={drop}
                    onChange={(e) => {
                      setDrop(e.target.value);
                      setShowRides(false);
                    }}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400 transition-all"
                  />
                </div>

                {!showRides && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSeeRides}
                    className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-[#07111f] font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
                  >
                    Find a Ride <ArrowRight size={18} />
                  </motion.button>
                )}
              </div>

              {/* Ride Selection */}
              <AnimatePresence>
                {showRides && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: "auto", marginTop: 24 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    className="overflow-hidden relative z-10"
                  >
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <Navigation size={18} className="text-cyan-400" />
                      Choose Your Ride
                    </h2>

                    <div className="grid grid-cols-3 gap-3 mb-6">
                      {rides.map((ride) => (
                        <Ridecard
                          key={ride.name}
                          name={ride.name}
                          price={ride.price}
                          time={ride.time}
                          icon={ride.icon}
                          selected={selectedRide === ride.name}
                          onClick={() => setSelectedRide(ride.name)}
                        />
                      ))}
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleBooking}
                      className="w-full bg-gradient-to-r from-cyan-400 to-blue-500 text-[#0a1120] font-bold py-4 rounded-xl"
                    >
                      Confirm {selectedRide} Booking
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Map Section */}
      <section className="relative z-10 w-full max-w-7xl mx-auto px-5 py-16">
        <div className="text-center mb-8">
          <p className="text-cyan-400 font-semibold text-sm tracking-widest uppercase">
            Explore Your City
          </p>

          <h2 className="text-3xl sm:text-4xl font-black text-white mt-2">
            Find Your Route
          </h2>

          <p className="text-gray-400 mt-3">
            Select your pickup and drop locations on the map.
          </p>
        </div>

        <LiveMap />
      </section>

      {/* Success Modal */}
      <AnimatePresence>
        {bookingDone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#0a1120] border border-white/10 p-8 rounded-3xl w-full max-w-sm relative shadow-2xl text-center"
            >
              <button
                onClick={resetBooking}
                className="absolute top-4 right-4 text-gray-400 hover:text-white bg-white/5 p-2 rounded-full"
              >
                <X size={16} />
              </button>

              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} className="text-green-400" />
              </div>

              <h2 className="text-2xl font-bold text-white mb-2">
                Booking Confirmed!
              </h2>

              <p className="text-gray-400 text-sm mb-6">
                Your {selectedRide} is on the way.
              </p>

              <div className="bg-black/30 rounded-xl p-4 text-left space-y-3 mb-6 border border-white/5">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></div>

                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">
                      Pickup
                    </p>
                    <p className="text-sm text-white font-medium">
                      {pickup}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-red-500 rounded-sm mt-1.5"></div>

                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider">
                      Drop
                    </p>
                    <p className="text-sm text-white font-medium">
                      {drop}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={resetBooking}
                className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Book Another Ride
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Home;

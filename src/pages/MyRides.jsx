
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bike,
  CarFront,
  Truck,
  MapPin,
  CalendarDays,
  Clock,
  ArrowRight,
  Route,
  Wallet,
} from "lucide-react";

import "../styles/MyRides.css";

const rides = [
  {
    id: 1,
    type: "Bike",
    pickup: "Home",
    drop: "Railway Station",
    date: "09 Dec 2026",
    time: "10:30 AM",
    price: 50,
    status: "Completed",
    icon: Bike,
  },
  {
    id: 2,
    type: "Auto",
    pickup: "City Mall",
    drop: "Home",
    date: "08 Dec 2026",
    time: "05:15 PM",
    price: 100,
    status: "Completed",
    icon: Truck,
  },
  {
    id: 3,
    type: "Cab",
    pickup: "Office",
    drop: "Airport",
    date: "10 Dec 2026",
    time: "09:00 AM",
    price: 180,
    status: "Upcoming",
    icon: CarFront,
  },
  {
    id: 4,
    type: "Bike",
    pickup: "Market",
    drop: "Home",
    date: "07 Dec 2026",
    time: "07:20 PM",
    price: 50,
    status: "Cancelled",
    icon: Bike,
  },
];

function MyRides() {
  const [activeFilter, setActiveFilter] = useState("All");

  const filters = ["All", "Completed", "Upcoming", "Cancelled"];

  const filteredRides =
    activeFilter === "All"
      ? rides
      : rides.filter((ride) => ride.status === activeFilter);

  const completedRides = rides.filter(
    (ride) => ride.status === "Completed"
  ).length;

  const totalSpent = rides
    .filter((ride) => ride.status === "Completed")
    .reduce((total, ride) => total + ride.price, 0);

  return (
     
    <div className="min-h-screen bg-[#050a14] text-white px-5 py-12">
    
      <div className="max-w-7xl mx-auto">

        {/* Page Header */}
        <div className="flex flex-wrap justify-between items-center gap-5 mb-10">
          <div>
            <p className="text-cyan-400 text-sm font-semibold tracking-widest uppercase">
              Your Journey
            </p>

            <h1 className="text-4xl sm:text-5xl font-black mt-2">
              My Rides<span className="text-cyan-400">.</span>
            </h1>

            <p className="text-gray-400 mt-3">
              Manage and track your ride bookings.
            </p>
          </div>

          <Link
            to="/"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-[#07111f] font-bold flex items-center gap-2 hover:scale-105 transition"
          >
            Book a Ride <ArrowRight size={18} />
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-12">

          <div className="bg-white/[0.05] border border-white/10 rounded-2xl p-6">
            <div className="flex justify-between items-center">
              <p className="text-gray-400">Total Rides</p>
              <Route className="text-cyan-400" size={24} />
            </div>

            <h2 className="text-4xl font-black mt-4">
              {rides.length}
            </h2>
          </div>

          <div className="bg-white/[0.05] border border-white/10 rounded-2xl p-6">
            <div className="flex justify-between items-center">
              <p className="text-gray-400">Completed Rides</p>
              <Bike className="text-green-400" size={24} />
            </div>

            <h2 className="text-4xl font-black mt-4">
              {completedRides}
            </h2>
          </div>

          <div className="bg-white/[0.05] border border-white/10 rounded-2xl p-6">
            <div className="flex justify-between items-center">
              <p className="text-gray-400">Total Spent</p>
              <Wallet className="text-cyan-400" size={24} />
            </div>

            <h2 className="text-4xl font-black mt-4">
              ₹{totalSpent}
            </h2>
          </div>

        </div>

        {/* Ride History */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold">Ride History</h2>
          <p className="text-gray-400 text-sm mt-2">
            View your previous and upcoming rides.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-7">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                activeFilter === filter
                  ? "bg-cyan-400 text-[#07111f]"
                  : "bg-white/5 text-gray-400 border border-white/10 hover:border-cyan-400"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Ride Cards */}
        <div className="space-y-5">

          {filteredRides.length > 0 ? (
            filteredRides.map((ride) => {
              const RideIcon = ride.icon;

              return (
                <div
                  key={ride.id}
                  className="bg-white/[0.05] border border-white/10 rounded-2xl p-5 sm:p-6 hover:border-cyan-400/40 transition"
                >

                  <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-xl bg-cyan-400/10 flex items-center justify-center text-cyan-400">
                        <RideIcon size={28} />
                      </div>

                      <div>
                        <h3 className="text-lg font-bold">
                          {ride.type} Ride
                        </h3>

                        <p className="text-sm text-gray-400">
                          Ride #{ride.id}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-4 py-2 rounded-full text-xs font-bold ${
                        ride.status === "Completed"
                          ? "bg-green-500/10 text-green-400"
                          : ride.status === "Upcoming"
                          ? "bg-blue-500/10 text-blue-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {ride.status}
                    </span>

                  </div>

                  {/* Locations */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">

                    <div className="flex items-start gap-3">
                      <MapPin className="text-green-400 mt-1" size={19} />

                      <div>
                        <p className="text-xs text-gray-500 uppercase">
                          Pickup
                        </p>

                        <p className="font-semibold mt-1">
                          {ride.pickup}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <MapPin className="text-red-400 mt-1" size={19} />

                      <div>
                        <p className="text-xs text-gray-500 uppercase">
                          Drop
                        </p>

                        <p className="font-semibold mt-1">
                          {ride.drop}
                        </p>
                      </div>
                    </div>

                  </div>

                  <div className="border-t border-white/10 pt-5 flex flex-wrap justify-between items-center gap-4">

                    <div className="flex flex-wrap gap-5 text-sm text-gray-400">

                      <div className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        {ride.date}
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        {ride.time}
                      </div>

                    </div>

                    <div className="text-xl font-black text-cyan-400">
                      ₹{ride.price}
                    </div>

                  </div>

                </div>
              );
            })
          ) : (
            <div className="text-center py-16 bg-white/[0.04] border border-white/10 rounded-2xl">
              <Route size={45} className="text-gray-500 mx-auto mb-4" />

              <h3 className="text-xl font-bold">
                No {activeFilter} Rides
              </h3>

              <p className="text-gray-400 mt-2">
                No rides found in this category.
              </p>
            </div>
          )}

        </div>

        <p className="text-xs text-gray-500 mt-8 text-center">
          Demo ride history — sample data for frontend preview.
        </p>

      </div>
    </div>
  );
}

export default MyRides;

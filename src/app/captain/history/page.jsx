
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CarFront,
  MapPin,
  CalendarDays,
  IndianRupee,
  Clock,
} from "lucide-react";

const demoRides = [
  {
    id: "SNB-1001",
    pickup: "Sector 15, Faridabad",
    drop: "NIT Market, Faridabad",
    fare: 180,
    date: "30 Dec 2026",
    time: "10:30 AM",
    status: "Completed",
    vehicle: "Auto",
  },
  {
    id: "SNB-1002",
    pickup: "Badarpur Border",
    drop: "Sector 21, Faridabad",
    fare: 240,
    date: "29 Dec 2026",
    time: "04:15 PM",
    status: "Cancelled",
    vehicle: "Bike",
  },
  {
    id: "SNB-1003",
    pickup: "Old Faridabad Metro",
    drop: "Surajkund",
    fare: 210,
    date: "28 Dec 2026",
    time: "11:00 AM",
    status: "Completed",
    vehicle: "Auto",
  },
];

export default function CaptainHistory() {
  const router = useRouter();
  const [filter, setFilter] = useState("All");

  const filteredRides =
    filter === "All"
      ? demoRides
      : demoRides.filter((ride) => ride.status === filter);

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-5 py-8 md:px-10">
      <div className="max-w-5xl mx-auto">

        <button
          onClick={() => router.push("/captain/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold">
            Ride History
          </h1>
          <p className="text-gray-400 mt-2">
            Your previous demo rides and trip details.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">Total Demo Rides</p>
            <h2 className="text-3xl font-bold mt-2">3</h2>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">Demo Earnings</p>
            <h2 className="text-3xl font-bold mt-2 text-cyan-400">
              ₹390
            </h2>
          </div>
        </div>

        <div className="flex gap-3 mb-6 flex-wrap">
          {["All", "Completed", "Cancelled"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition ${
                filter === item
                  ? "bg-cyan-400 text-[#07111E]"
                  : "bg-[#111B2B] text-gray-400 border border-white/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filteredRides.map((ride) => (
            <div
              key={ride.id}
              className="bg-[#111B2B] border border-white/10 rounded-2xl p-5 md:p-6"
            >
              <div className="flex justify-between gap-3 flex-wrap mb-5">
                <div className="flex items-center gap-3">
                  <div className="bg-cyan-400/10 text-cyan-400 p-3 rounded-xl">
                    <CarFront size={23} />
                  </div>
                  <div>
                    <h3 className="font-bold">{ride.id}</h3>
                    <p className="text-gray-400 text-sm">
                      {ride.vehicle}
                    </p>
                  </div>
                </div>

                <span
                  className={`h-fit px-3 py-1 rounded-full text-xs font-semibold ${
                    ride.status === "Completed"
                      ? "bg-green-400/10 text-green-400"
                      : "bg-red-400/10 text-red-400"
                  }`}
                >
                  {ride.status}
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <MapPin className="text-green-400 shrink-0" size={18} />
                  <p className="text-gray-300 text-sm">{ride.pickup}</p>
                </div>

                <div className="flex gap-3">
                  <MapPin className="text-red-400 shrink-0" size={18} />
                  <p className="text-gray-300 text-sm">{ride.drop}</p>
                </div>
              </div>

              <div className="border-t border-white/10 mt-5 pt-4 flex justify-between gap-3 flex-wrap">
                <div className="flex gap-4 text-gray-400 text-xs flex-wrap">
                  <span className="flex items-center gap-1">
                    <CalendarDays size={14} />
                    {ride.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {ride.time}
                  </span>
                </div>

                <p className="text-cyan-400 font-bold flex items-center">
                  <IndianRupee size={16} />
                  {ride.fare}
                </p>
              </div>
            </div>
          ))}
        </div>

        {filteredRides.length === 0 && (
          <p className="text-center text-gray-400 py-10">
            No rides found.
          </p>
        )}

        <p className="text-xs text-gray-500 text-center mt-8">
          Demo only — these are sample rides, not actual ride records.
        </p>
      </div>
    </main>
  );
}

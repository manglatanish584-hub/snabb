
"use client";

import { useMemo, useState } from "react";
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

  const filteredRides = useMemo(() => {
    if (filter === "All") return demoRides;

    return demoRides.filter(
      (ride) => ride.status === filter
    );
  }, [filter]);

  const totalRides = demoRides.length;

  const completedRides = demoRides.filter(
    (ride) => ride.status === "Completed"
  );

  const totalDemoEarnings = completedRides.reduce(
    (total, ride) => total + ride.fare,
    0
  );

  const cancelledRides = demoRides.filter(
    (ride) => ride.status === "Cancelled"
  ).length;

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-5 py-8 md:px-10">
      <div className="max-w-5xl mx-auto">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => router.push("/captain/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 mb-8 transition"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-cyan-400 text-xs font-bold uppercase tracking-widest">
              Captain Activity
            </p>

            <h1 className="text-3xl md:text-4xl font-bold mt-2">
              Ride History
            </h1>

            <p className="text-gray-400 mt-2">
              Your previous demo rides and trip details.
            </p>
          </div>

          <span className="w-fit px-3 py-1.5 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-300 text-xs font-bold">
            SAMPLE DATA
          </span>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">
                Total Demo Rides
              </p>

              <CarFront size={21} className="text-cyan-400" />
            </div>

            <h2 className="text-3xl font-bold mt-3">
              {totalRides}
            </h2>

            <p className="text-xs text-gray-500 mt-2">
              Sample ride count
            </p>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">
                Demo Earnings
              </p>

              <IndianRupee size={21} className="text-cyan-400" />
            </div>

            <h2 className="text-3xl font-bold mt-3 text-cyan-400">
              ₹{totalDemoEarnings}
            </h2>

            <p className="text-xs text-gray-500 mt-2">
              Completed sample rides only
            </p>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">
                Cancelled Rides
              </p>

              <Clock size={21} className="text-red-400" />
            </div>

            <h2 className="text-3xl font-bold mt-3">
              {cancelledRides}
            </h2>

            <p className="text-xs text-gray-500 mt-2">
              Sample cancelled rides
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <h2 className="font-bold text-lg mb-4">
            Your Trips
          </h2>

          <div className="flex gap-3 flex-wrap">
            {["All", "Completed", "Cancelled"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                aria-pressed={filter === item}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition ${
                  filter === item
                    ? "bg-cyan-400 text-[#07111E]"
                    : "bg-[#111B2B] text-gray-400 border border-white/10 hover:border-cyan-400/30"
                }`}
              >
                {item}
                {item === "All" && ` (${totalRides})`}
                {item === "Completed" &&
                  ` (${completedRides.length})`}
                {item === "Cancelled" &&
                  ` (${cancelledRides})`}
              </button>
            ))}
          </div>
        </div>

        {/* Ride List */}
        <div className="space-y-4">
          {filteredRides.map((ride) => (
            <div
              key={ride.id}
              className="bg-[#111B2B] border border-white/10 rounded-2xl p-5 md:p-6 hover:border-cyan-400/20 transition"
            >
              {/* Ride Header */}
              <div className="flex justify-between gap-3 flex-wrap mb-5">
                <div className="flex items-center gap-3">
                  <div className="bg-cyan-400/10 text-cyan-400 p-3 rounded-xl">
                    <CarFront size={23} />
                  </div>

                  <div>
                    <h3 className="font-bold">
                      {ride.id}
                    </h3>

                    <p className="text-gray-400 text-sm capitalize">
                      {ride.vehicle} Demo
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

              {/* Route */}
              <div className="space-y-4">
                <div className="flex gap-3">
                  <MapPin
                    className="text-green-400 shrink-0"
                    size={18}
                  />

                  <div>
                    <p className="text-gray-500 text-xs mb-1">
                      PICKUP
                    </p>

                    <p className="text-gray-300 text-sm">
                      {ride.pickup}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <MapPin
                    className="text-red-400 shrink-0"
                    size={18}
                  />

                  <div>
                    <p className="text-gray-500 text-xs mb-1">
                      DROP
                    </p>

                    <p className="text-gray-300 text-sm">
                      {ride.drop}
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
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

        {/* Empty State */}
        {filteredRides.length === 0 && (
          <div className="text-center py-14 bg-[#111B2B] border border-white/10 rounded-2xl">
            <CarFront
              size={35}
              className="text-gray-500 mx-auto mb-3"
            />

            <p className="text-gray-300 font-semibold">
              No rides found
            </p>

            <p className="text-gray-500 text-sm mt-1">
              There are no rides in this demo category.
            </p>
          </div>
        )}

        {/* Demo Notice */}
        <div className="mt-8 p-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <p className="text-xs text-gray-400 text-center">
            Demo only — these are illustrative sample rides,
            not actual ride records or earnings.
          </p>
        </div>

      </div>
    </main>
  );
}

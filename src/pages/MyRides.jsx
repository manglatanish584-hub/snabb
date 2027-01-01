
"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";

import {
  Bike,
  CarFront,
  Truck,
  Route,
  Search,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Wallet,
  XCircle,
  UserRound,
  ShieldCheck,
} from "lucide-react";

const filters = [
  "All",
  "Requested",
  "Accepted",
  "Ongoing",
  "Completed",
  "Cancelled",
];

const getRideIcon = (type) => {
  switch (type?.toLowerCase()) {
    case "bike":
      return Bike;
    case "auto":
      return Truck;
    case "cab":
    case "mini":
    case "premium":
      return CarFront;
    default:
      return CarFront;
  }
};

const formatStatus = (status) => {
  if (!status) return "Unknown";

  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
};

const formatCurrency = (amount) => {
  return `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyle = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "completed":
      return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";

    case "requested":
      return "bg-blue-500/15 text-blue-400 border-blue-500/30";

    case "accepted":
    case "ongoing":
      return "bg-cyan-500/15 text-cyan-400 border-cyan-500/30";

    case "cancelled":
      return "bg-red-500/15 text-red-400 border-red-500/30";

    default:
      return "bg-white/10 text-gray-300 border-white/10";
  }
};

export default function MyRides() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [expandedId, setExpandedId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Demo Captain Profile
  const [demoCaptain, setDemoCaptain] = useState({
    name: "Not available",
    vehicle: "Not selected",
  });

  // Fetch rider bookings and demo captain profile
  useEffect(() => {
    let isMounted = true;

    const fetchRides = async () => {
      try {
        setLoading(true);
        setError("");

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          if (isMounted) {
            setIsLoggedIn(false);
            setRides([]);
          }
          return;
        }

        // Fetch demo Captain profile
        const {
          data: captainData,
          error: captainError,
        } = await supabase
          .from("demo_captain_profile")
          .select("display_name, vehicle_type")
          .eq("id", true)
          .maybeSingle();

        if (captainError) {
          console.error("Demo Captain profile error:", captainError);
        }

        if (isMounted && captainData) {
          setDemoCaptain({
            name: captainData.display_name || "Not available",
            vehicle: captainData.vehicle_type || "Not selected",
          });
        }

        // Fetch rider bookings
        const { data, error: fetchError } = await supabase
          .from("rides")
          .select(
            "id, pickup, drop, ride_type, fare, status, payment_method, distance_km, created_at"
          )
          .eq("rider_id", user.id)
          .order("created_at", { ascending: false });

        if (fetchError) throw fetchError;

        const formattedRides = (data || []).map((ride) => ({
          id: ride.id,
          type: ride.ride_type || "Ride",
          pickup: ride.pickup || "Not available",
          drop: ride.drop || "Not available",
          date: formatDate(ride.created_at),
          time: formatTime(ride.created_at),
          price: Number(ride.fare) || 0,
          status: formatStatus(ride.status),
          payment: ride.payment_method || "Not recorded",
          distance:
            ride.distance_km !== null &&
            ride.distance_km !== undefined
              ? Number(ride.distance_km)
              : null,
        }));

        if (isMounted) {
          setRides(formattedRides);
          setIsLoggedIn(true);
          setError("");
        }
      } catch (err) {
        console.error("Fetch rides error:", err);

        if (isMounted) {
          setError(
            err.message || "Unable to load your booking records."
          );
          setRides([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRides();

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  // Ride statistics
  const statistics = useMemo(() => {
    const completed = rides.filter(
      (ride) => ride.status.toLowerCase() === "completed"
    );

    const cancelled = rides.filter(
      (ride) => ride.status.toLowerCase() === "cancelled"
    );

    const totalFare = completed.reduce(
      (sum, ride) => sum + ride.price,
      0
    );

    return {
      total: rides.length,
      completed: completed.length,
      cancelled: cancelled.length,
      totalFare,
    };
  }, [rides]);

  // Search and filters
  const filteredRides = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return rides.filter((ride) => {
      const matchesFilter =
        activeFilter === "All" ||
        ride.status.toLowerCase() === activeFilter.toLowerCase();

      const matchesSearch = [
        ride.pickup,
        ride.drop,
        ride.type,
        String(ride.id),
        ride.status,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );

      return matchesFilter && matchesSearch;
    });
  }, [rides, activeFilter, searchQuery]);

  const handleRetry = () => {
    setReloadKey((previous) => previous + 1);
  };

  // Authentication screen
  if (!loading && !isLoggedIn && !error) {
    return (
      <div className="min-h-screen bg-[#050a14] text-white flex items-center justify-center px-4 pt-28 pb-16">
        <div className="max-w-md w-full bg-[#0a1120]/75 backdrop-blur-3xl border border-white/15 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center mx-auto mb-5 text-cyan-400">
            <Route size={32} />
          </div>

          <h2 className="text-2xl font-black mb-2">
            Sign In to View Rides
          </h2>

          <p className="text-gray-400 text-sm mb-6">
            Sign in with your registered Snabb account to access
            your booking history.
          </p>

          <Link
            href="/login"
            className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] font-bold py-3.5 rounded-xl"
          >
            Go to Login
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#050a14] text-white px-4 sm:px-8 pt-28 pb-20 relative overflow-x-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:44px_44px]" />

        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-600/20 rounded-full blur-[140px]" />

        <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-cyan-500/15 rounded-full blur-[140px]" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-end gap-5 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-cyan-400 text-xs font-bold uppercase tracking-[0.2em]">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              Your Journey
            </span>

            <h1 className="text-4xl sm:text-5xl font-black mt-2 tracking-tight">
              My Rides<span className="text-cyan-400">.</span>
            </h1>

            <p className="text-gray-400 text-sm mt-2">
              View your saved booking records.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleRetry}
              disabled={loading}
              className="px-5 py-3.5 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-sm flex items-center gap-2 hover:border-cyan-400/40 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              href="/book"
              className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] font-black text-sm flex items-center gap-2"
            >
              Open Booking Demo
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="p-6 mb-8 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400">
            <div className="flex items-center justify-center gap-2 font-bold">
              <AlertCircle size={20} />
              Unable to Load Booking Records
            </div>

            <p className="text-sm text-center mt-3 text-red-300/80">
              {error}
            </p>

            <div className="flex justify-center mt-5">
              <button
                onClick={handleRetry}
                className="px-5 py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-sm font-bold flex items-center gap-2 hover:bg-red-500/25"
              >
                <RefreshCw size={15} />
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Statistics */}
        {!error && !loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {[
              {
                label: "Total Rides",
                value: statistics.total,
                icon: <Route size={22} />,
                color: "text-cyan-400",
                bg: "bg-cyan-400/10",
              },
              {
                label: "Completed Rides",
                value: statistics.completed,
                icon: <CheckCircle2 size={22} />,
                color: "text-emerald-400",
                bg: "bg-emerald-400/10",
              },
              {
                label: "Cancelled Rides",
                value: statistics.cancelled,
                icon: <XCircle size={22} />,
                color: "text-red-400",
                bg: "bg-red-400/10",
              },
              {
                label: "Completed Fare Total",
                value: formatCurrency(statistics.totalFare),
                icon: <Wallet size={22} />,
                color: "text-yellow-400",
                bg: "bg-yellow-400/10",
              },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.07 }}
                className="bg-[#0a1120]/70 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-cyan-400/30 transition-all"
              >
                <div className="flex justify-between items-center gap-2">
                  <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">
                    {stat.label}
                  </p>

                  <div className={`p-2 rounded-xl ${stat.bg} ${stat.color}`}>
                    {stat.icon}
                  </div>
                </div>

                <h2 className="text-2xl sm:text-3xl font-black mt-3 text-white break-words">
                  {stat.value}
                </h2>
              </motion.div>
            ))}
          </div>
        )}

        {/* Search and Filters */}
        {!error && !loading && (
          <div className="flex flex-col gap-4 mb-7">
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => {
                const isActive = activeFilter === filter;

                return (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                      isActive
                        ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14]"
                        : "bg-white/5 text-gray-400 border border-white/10 hover:border-cyan-400/40 hover:text-white"
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-80">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search pickup, drop or ride..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full bg-[#0a1120]/80 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/50"
              />
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((number) => (
              <div
                key={number}
                className="h-36 rounded-3xl bg-white/[0.03] border border-white/5 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Rides List */}
        {!loading && !error && (
          <div className="space-y-4">
            {filteredRides.length > 0 ? (
              filteredRides.map((ride, index) => {
                const RideIcon = getRideIcon(ride.type);
                const isExpanded = expandedId === ride.id;

                return (
                  <motion.div
                    key={ride.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-[#0a1120]/70 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 sm:p-6 hover:border-cyan-400/35 transition-all shadow-lg"
                  >
                    {/* Ride Header */}
                    <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-white/10">
                      <div className="flex items-center gap-4">
                        <div className="w-13 h-13 p-3 rounded-2xl bg-cyan-400/10 border border-cyan-400/20 text-cyan-400 flex items-center justify-center">
                          <RideIcon size={26} />
                        </div>

                        <div>
                          <h3 className="text-lg font-black text-white">
                            {ride.type}
                          </h3>

                          <p className="text-xs text-gray-400 font-mono mt-1">
                            Ride #{ride.id}
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            {ride.date} at {ride.time}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-wrap">
                        <span
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${getStatusStyle(
                            ride.status
                          )}`}
                        >
                          {ride.status}
                        </span>

                        <div className="text-xl font-black text-cyan-400">
                          {formatCurrency(ride.price)}
                        </div>
                      </div>
                    </div>

                    {/* Route */}
                    <div className="py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex items-start gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                        <div className="w-2.5 h-2.5 rounded-full bg-green-400 mt-1.5 shrink-0" />

                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">
                            Pickup
                          </p>

                          <p className="font-semibold text-sm text-gray-200 mt-0.5">
                            {ride.pickup}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                        <div className="w-2.5 h-2.5 rounded-sm bg-red-400 mt-1.5 shrink-0" />

                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">
                            Drop
                          </p>

                          <p className="font-semibold text-sm text-gray-200 mt-0.5">
                            {ride.drop}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="pt-3">
                      <button
                        onClick={() =>
                          setExpandedId(isExpanded ? null : ride.id)
                        }
                        className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                      >
                        {isExpanded ? "Hide Details" : "View Ride Details"}

                        <ChevronDown
                          size={15}
                          className={`transition-transform ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="mt-4 space-y-4">
                          {/* Booking Details */}
                          <div className="bg-black/40 border border-white/10 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                            <div>
                              <p className="text-gray-500">
                                Selected Payment Method
                              </p>

                              <p className="font-bold text-white mt-1">
                                {ride.payment}
                              </p>
                            </div>

                            <div>
                              <p className="text-gray-500">
                                Recorded Distance
                              </p>

                              <p className="font-bold text-white mt-1">
                                {ride.distance !== null &&
                                Number.isFinite(ride.distance)
                                  ? `${ride.distance.toFixed(2)} km`
                                  : "Not recorded"}
                              </p>
                            </div>

                            <div>
                              <p className="text-gray-500">
                                Recorded Fare
                              </p>

                              <p className="font-bold text-white mt-1">
                                {formatCurrency(ride.price)}
                              </p>
                            </div>
                          </div>

                          {/* Demo Captain Profile */}
                          <div className="rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/[0.08] to-blue-500/[0.06] p-4 sm:p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                              <div className="flex items-center gap-2">
                                <div className="w-10 h-10 rounded-xl bg-cyan-400/15 border border-cyan-400/20 flex items-center justify-center text-cyan-400">
                                  <UserRound size={21} />
                                </div>

                                <div>
                                  <h4 className="text-sm font-black text-white">
                                    Captain Profile
                                  </h4>

                                  <p className="text-[10px] text-gray-400 mt-0.5">
                                    Sample profile preview
                                  </p>
                                </div>
                              </div>

                              <span className="px-3 py-1 rounded-full text-[10px] font-black tracking-wider bg-amber-400/10 text-amber-300 border border-amber-400/20">
                                DEMO PROFILE
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="bg-black/20 rounded-xl p-3 border border-white/5">
                                <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                                  Captain Name
                                </p>

                                <p className="text-sm font-bold text-white mt-1">
                                  {demoCaptain.name}
                                </p>
                              </div>

                              <div className="bg-black/20 rounded-xl p-3 border border-white/5">
                                <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                                  Vehicle Type
                                </p>

                                <p className="text-sm font-bold text-white mt-1 capitalize">
                                  {demoCaptain.vehicle}
                                </p>
                              </div>
                            </div>

                            <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-400/5 border border-amber-400/15 p-3">
                              <ShieldCheck
                                size={16}
                                className="text-amber-300 shrink-0 mt-0.5"
                              />

                              <p className="text-[11px] leading-relaxed text-gray-300">
                                This is a shared demo Captain profile for UI
                                preview only. No captain is assigned to this
                                booking, and these details do not represent
                                verified driver information.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="text-center py-16 bg-[#0a1120]/60 backdrop-blur-xl border border-white/10 rounded-3xl">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4 text-gray-400">
                  <Route size={32} />
                </div>

                <h3 className="text-xl font-bold text-white">
                  {rides.length === 0
                    ? "No Booking Records Yet"
                    : "No Matching Rides Found"}
                </h3>

                <p className="text-gray-400 text-sm mt-2">
                  {rides.length === 0
                    ? "Your saved booking records will appear here."
                    : "Try changing your search or status filter."}
                </p>

                {rides.length === 0 && (
                  <Link
                    href="/book"
                    className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-cyan-400 text-[#050a14] font-bold text-xs"
                  >
                    Open Booking Demo
                    <ArrowRight size={15} />
                  </Link>
                )}
              </div>
            )}
          </div>
        )}

        {/* Demo Notice */}
        {!loading && !error && (
          <div className="mt-8 p-4 rounded-2xl bg-cyan-400/5 border border-cyan-400/15 text-center">
            <p className="text-xs text-gray-400">
              These are saved prototype booking records. Displayed fares
              and payment selections do not represent processed payments
              or confirmed real-world rides. Captain profile previews are
              also demonstrations and do not indicate an actual assignment.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

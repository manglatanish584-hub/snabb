"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bike, CarFront, Truck, MapPin, CalendarDays, Clock,
  ArrowRight, Route, Wallet, Search, ChevronDown, CheckCircle2,
  XCircle, ShieldCheck, Star, Phone, MessageSquare, Download,
  RefreshCw, Sparkles, Navigation, IndianRupee, AlertCircle
} from "lucide-react";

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

// Demo Rides for Demo Login User
const DEMO_RIDES = [
  {
    id: "SNB-9042",
    type: "Cab Prime",
    pickup: "Sector 44, Gurugram",
    drop: "Cyber City, Gurugram",
    date: "Today",
    time: "10:45 AM",
    price: 240,
    status: "Upcoming",
    driver: { name: "Rahul Kumar", rating: 4.9, vehicle: "DL 3C 8421", otp: "4821", eta: "3 min" },
    payment: "UPI",
    breakdown: { base: 80, distance: 120, tax: 20, discount: 20 },
  },
  {
    id: "SNB-8815",
    type: "Bike",
    pickup: "Huda City Centre Metro",
    drop: "DLF Phase 3",
    date: "Yesterday",
    time: "06:15 PM",
    price: 55,
    status: "Completed",
    driver: { name: "Amit Sharma", rating: 4.8, vehicle: "HR 26 E 3310" },
    payment: "Cash",
    breakdown: { base: 25, distance: 30, tax: 5, discount: 5 },
  },
  {
    id: "SNB-7701",
    type: "Auto",
    pickup: "Sector 49, Sohna Road",
    drop: "MG Road Metro Station",
    date: "14 Dec 2026",
    time: "09:20 AM",
    price: 110,
    status: "Completed",
    driver: { name: "Suresh Yadav", rating: 4.7, vehicle: "DL 1R 7742" },
    payment: "UPI",
    breakdown: { base: 40, distance: 60, tax: 10, discount: 0 },
  },
  {
    id: "SNB-6540",
    type: "Cab Mini",
    pickup: "IGI Airport T3",
    drop: "Connaught Place, Delhi",
    date: "10 Dec 2026",
    time: "02:00 PM",
    price: 390,
    status: "Cancelled",
    payment: "Card",
    breakdown: { base: 120, distance: 240, tax: 30, discount: 0 },
  },
];

function MyRides() {
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [toast, setToast] = useState("");

  // Toast helper
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  useEffect(() => {
    const fetchRides = async () => {
      try {
        setLoading(true);
        let sbUser = null;

        try {
          const { data } = await supabase.auth.getSession();
          sbUser = data?.session?.user ?? null;
        } catch {
          sbUser = null;
        }

        let demoUser = null;
        try {
          const raw = localStorage.getItem("snabb_demo_user");
          demoUser = raw ? JSON.parse(raw) : null;
        } catch {
          demoUser = null;
        }

        // 1. If Demo User (and no real Supabase user)
        if (!sbUser && demoUser) {
          const localSaved = JSON.parse(localStorage.getItem("snabb_local_rides") || "[]");
          setRides([...localSaved, ...DEMO_RIDES]);
          setIsLoggedIn(true);
          setLoading(false);
          return;
        }

        // 2. If no user at all
        if (!sbUser && !demoUser) {
          setIsLoggedIn(false);
          setRides([]);
          setLoading(false);
          return;
        }

        // 3. Real Supabase Rides
        const { data, error: fetchErr } = await supabase
          .from("rides")
          .select("*")
          .eq("rider_id", sbUser.id)
          .order("created_at", { ascending: false });

        if (fetchErr) throw fetchErr;

        const formattedRides = (data || []).map((ride) => ({
          id: ride.id,
          type: ride.ride_type || "Cab",
          pickup: ride.pickup,
          drop: ride.drop,
          date: new Date(ride.created_at).toLocaleDateString("en-IN"),
          time: new Date(ride.created_at).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          price: Number(ride.fare) || 0,
          status:
            ride.status?.toLowerCase() === "requested"
              ? "Upcoming"
              : ride.status || "Completed",
          payment: ride.payment_method || "Cash",
          breakdown: { base: 40, distance: Number(ride.fare) - 50 || 50, tax: 10, discount: 0 },
        }));

        setRides(formattedRides);
        setIsLoggedIn(true);
      } catch (err) {
        console.error("Fetch rides error:", err);
        setError(err.message || "Unable to load rides.");
      } finally {
        setLoading(false);
      }
    };

    fetchRides();
  }, []);

  // Stats
  const completedRides = rides.filter((r) => r.status === "Completed").length;
  const upcomingRides = rides.filter((r) => r.status === "Upcoming");
  const activeRide = upcomingRides[0] || null;

  const totalSpent = rides
    .filter((r) => r.status === "Completed")
    .reduce((sum, r) => sum + r.price, 0);

  const totalSaved = rides.reduce(
    (sum, r) => sum + (r.breakdown?.discount || 20),
    0
  );

  // Filters + Search
  const filters = ["All", "Upcoming", "Completed", "Cancelled"];

  const filteredRides = rides.filter((ride) => {
    const matchesFilter = activeFilter === "All" || ride.status === activeFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      ride.pickup?.toLowerCase().includes(q) ||
      ride.drop?.toLowerCase().includes(q) ||
      ride.type?.toLowerCase().includes(q) ||
      String(ride.id).toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const handleCancelRide = (id) => {
    setRides((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "Cancelled" } : r))
    );
    showToast(`Ride #${id} cancelled successfully.`);
  };

  const handleBookAgain = (ride) => {
    localStorage.setItem(
      "snabb_last_booking",
      JSON.stringify({ pickup: ride.pickup, drop: ride.drop, type: ride.type })
    );
    showToast(`Locations pre-filled for ${ride.type}. Redirecting...`);
    setTimeout(() => navigate("/book"), 700);
  };

  const handleDownloadReceipt = (ride) => {
    showToast(`Invoice for Ride #${ride.id} (₹${ride.price}) downloaded!`);
  };

  // Unauthenticated State
  if (!loading && !isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#050a14] text-white flex items-center justify-center px-4 pt-28 pb-16">
        <div className="max-w-md w-full bg-[#0a1120]/75 backdrop-blur-3xl border border-white/15 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center mx-auto mb-5 text-cyan-400">
            <Route size={32} />
          </div>
          <h2 className="text-2xl font-black mb-2">Sign In to View Rides</h2>
          <p className="text-gray-400 text-sm mb-6">
            Login with your account or use the 1-Click Demo Login to see your ride history.
          </p>
          <Link
            to="/login"
            className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] font-bold py-3.5 rounded-xl shadow-[0_0_20px_rgba(34,211,238,0.35)]"
          >
            Go to Login <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#050a14] text-white px-4 sm:px-8 pt-28 pb-20 relative overflow-x-hidden">
      
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:44px_44px]" />
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-600/20 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-cyan-500/15 rounded-full blur-[140px]" />
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -30, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -30, x: "-50%" }}
            className="fixed top-24 left-1/2 z-50 bg-[#0a1120]/95 backdrop-blur-xl border border-cyan-400/40 text-cyan-200 px-5 py-3 rounded-2xl shadow-[0_0_25px_rgba(34,211,238,0.25)] text-xs sm:text-sm font-semibold flex items-center gap-2"
          >
            <Sparkles size={16} className="text-cyan-400" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="flex flex-wrap justify-between items-end gap-5 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-cyan-400 text-xs font-bold uppercase tracking-[0.2em]">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Your Journey
            </span>
            <h1 className="text-4xl sm:text-5xl font-black mt-2 tracking-tight">
              My Rides<span className="text-cyan-400">.</span>
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              Track live trips, view receipts & manage your bookings.
            </p>
          </div>

          <Link
            to="/book"
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] font-black text-sm flex items-center gap-2 shadow-[0_0_25px_rgba(34,211,238,0.3)] hover:scale-[1.02] transition-all"
          >
            Book New Ride <ArrowRight size={18} />
          </Link>
        </div>

        {/* LIVE ACTIVE RIDE BANNER (If any Upcoming ride) */}
        {activeRide && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-cyan-950/60 via-[#0a1120]/90 to-blue-950/60 backdrop-blur-2xl border border-cyan-400/35 shadow-[0_0_40px_rgba(34,211,238,0.12)] relative overflow-hidden"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Captain On The Way • ETA {activeRide.driver?.eta || "3 min"}
                </span>
              </div>
              <div className="flex items-center gap-3 bg-black/50 border border-white/10 px-4 py-1.5 rounded-xl">
                <span className="text-[10px] uppercase tracking-wider text-gray-400">Start OTP</span>
                <span className="text-lg font-black tracking-widest text-cyan-400">
                  {activeRide.driver?.otp || "4821"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              {/* Driver Info */}
              <div className="flex items-center gap-3.5 bg-white/[0.04] p-3 rounded-2xl border border-white/10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-[#050a14] font-black text-lg flex items-center justify-center">
                  {activeRide.driver?.name?.charAt(0) || "R"}
                </div>
                <div>
                  <p className="font-bold text-white text-sm">
                    {activeRide.driver?.name || "Rahul Kumar"}
                  </p>
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <Star size={11} className="text-yellow-400 fill-yellow-400" />
                    {activeRide.driver?.rating || "4.9"} • {activeRide.type}
                  </p>
                  <p className="text-[11px] font-mono text-cyan-300 mt-0.5">
                    {activeRide.driver?.vehicle || "DL 3C 8421"}
                  </p>
                </div>
              </div>

              {/* Route Summary */}
              <div className="text-xs space-y-2 bg-white/[0.03] p-3 rounded-2xl border border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400 shrink-0" />
                  <span className="text-gray-300 truncate">{activeRide.pickup}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-red-400 shrink-0" />
                  <span className="text-gray-300 truncate">{activeRide.drop}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => showToast("Calling Captain Rahul...")}
                  className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/25 transition"
                  title="Call Captain"
                >
                  <Phone size={18} />
                </button>
                <button
                  onClick={() => showToast("Chat opened with Captain.")}
                  className="p-3 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 hover:bg-cyan-500/25 transition"
                  title="Message Captain"
                >
                  <MessageSquare size={18} />
                </button>
                <button
                  onClick={() => handleCancelRide(activeRide.id)}
                  className="px-4 py-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-bold hover:bg-red-500/25 transition"
                >
                  Cancel Ride
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* STATS GRID */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            { label: "Total Rides", value: rides.length, icon: <Route size={22} />, color: "text-cyan-400", bg: "bg-cyan-400/10" },
            { label: "Completed", value: completedRides, icon: <CheckCircle2 size={22} />, color: "text-emerald-400", bg: "bg-emerald-400/10" },
            { label: "Total Spent", value: `₹${totalSpent}`, icon: <Wallet size={22} />, color: "text-blue-400", bg: "bg-blue-400/10" },
            { label: "Rewards Saved", value: `₹${totalSaved}`, icon: <Sparkles size={22} />, color: "text-yellow-400", bg: "bg-yellow-400/10" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="bg-[#0a1120]/70 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:border-cyan-400/30 transition-all"
            >
              <div className="flex justify-between items-center">
                <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">{stat.label}</p>
                <div className={`p-2 rounded-xl ${stat.bg} ${stat.color}`}>{stat.icon}</div>
              </div>
              <h2 className="text-3xl font-black mt-3 text-white">{stat.value}</h2>
            </motion.div>
          ))}
        </div>

        {/* SEARCH + FILTERS BAR */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-7">
          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    isActive
                      ? "bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] shadow-[0_0_15px_rgba(34,211,238,0.35)]"
                      : "bg-white/5 text-gray-400 border border-white/10 hover:border-cyan-400/40 hover:text-white"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search ride, pickup, drop..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0a1120]/80 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/50"
            />
          </div>
        </div>

        {/* LOADING SKELETON */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-36 rounded-3xl bg-white/[0.03] border border-white/5 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-center flex items-center justify-center gap-2">
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {/* RIDES LIST */}
        {!loading && !error && (
          <div className="space-y-4">
            {filteredRides.length > 0 ? (
              filteredRides.map((ride, idx) => {
                const RideIcon = getRideIcon(ride.type);
                const isExpanded = expandedId === ride.id;

                return (
                  <motion.div
                    key={ride.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-[#0a1120]/70 backdrop-blur-2xl border border-white/10 rounded-3xl p-5 sm:p-6 hover:border-cyan-400/35 transition-all shadow-lg"
                  >
                    {/* Top Row */}
                    <div className="flex flex-wrap justify-between items-center gap-4 pb-4 border-b border-white/10">
                      <div className="flex items-center gap-4">
                        <div className="w-13 h-13 p-3 rounded-2xl bg-cyan-400/10 border border-cyan-400/20 text-cyan-400 flex items-center justify-center">
                          <RideIcon size={26} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-black text-white">{ride.type}</h3>
                            <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-white/10 text-gray-300">
                              {ride.payment || "Cash"}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 font-mono mt-0.5">
                            Ride #{ride.id} • {ride.date} at {ride.time}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                            ride.status === "Completed"
                              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                              : ride.status === "Upcoming"
                              ? "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                              : "bg-red-500/15 text-red-400 border border-red-500/30"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              ride.status === "Completed"
                                ? "bg-emerald-400"
                                : ride.status === "Upcoming"
                                ? "bg-blue-400 animate-ping"
                                : "bg-red-400"
                            }`}
                          />
                          {ride.status}
                        </span>

                        <div className="text-xl font-black text-cyan-400">
                          ₹{ride.price}
                        </div>
                      </div>
                    </div>

                    {/* Middle Route Timeline */}
                    <div className="py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex items-start gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                        <div className="w-2.5 h-2.5 rounded-full bg-green-400 mt-1.5 shrink-0 shadow-[0_0_8px_rgba(74,222,128,0.8)]" />
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Pickup</p>
                          <p className="font-semibold text-sm text-gray-200 mt-0.5">{ride.pickup}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 bg-white/[0.02] p-3 rounded-xl border border-white/5">
                        <div className="w-2.5 h-2.5 rounded-sm bg-red-400 mt-1.5 shrink-0 shadow-[0_0_8px_rgba(248,113,113,0.8)]" />
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">Drop</p>
                          <p className="font-semibold text-sm text-gray-200 mt-0.5">{ride.drop}</p>
                        </div>
                      </div>
                    </div>

                    {/* Actions Footer */}
                    <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : ride.id)}
                        className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                      >
                        {isExpanded ? "Hide Details" : "View Fare Breakdown"}
                        <ChevronDown
                          size={15}
                          className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                        />
                      </button>

                      <div className="flex items-center gap-2">
                        {ride.status === "Completed" && (
                          <>
                            <button
                              onClick={() => handleDownloadReceipt(ride)}
                              className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-gray-200 flex items-center gap-1.5"
                            >
                              <Download size={14} /> Receipt
                            </button>
                            <button
                              onClick={() => handleBookAgain(ride)}
                              className="px-3.5 py-2 rounded-xl bg-cyan-400/15 border border-cyan-400/30 hover:bg-cyan-400/25 text-xs font-bold text-cyan-300 flex items-center gap-1.5"
                            >
                              <RefreshCw size={14} /> Book Again
                            </button>
                          </>
                        )}

                        {ride.status === "Upcoming" && (
                          <button
                            onClick={() => handleBookAgain(ride)}
                            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] text-xs font-black flex items-center gap-1.5"
                          >
                            <Navigation size={14} /> View Route
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Expandable Fare Breakdown */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                          animate={{ opacity: 1, height: "auto", marginTop: 16 }}
                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-black/40 border border-white/10 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                            <div>
                              <p className="text-gray-500">Base Fare</p>
                              <p className="font-bold text-white mt-0.5">₹{ride.breakdown?.base || 40}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Distance Charge</p>
                              <p className="font-bold text-white mt-0.5">₹{ride.breakdown?.distance || 60}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Taxes & Fees</p>
                              <p className="font-bold text-white mt-0.5">₹{ride.breakdown?.tax || 10}</p>
                            </div>
                            <div>
                              <p className="text-emerald-400">Promo Discount</p>
                              <p className="font-bold text-emerald-400 mt-0.5">
                                -₹{ride.breakdown?.discount || 0}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })
            ) : (
              <div className="text-center py-16 bg-[#0a1120]/60 backdrop-blur-xl border border-white/10 rounded-3xl">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4 text-gray-400">
                  <Route size={32} />
                </div>
                <h3 className="text-xl font-bold text-white">
                  No {activeFilter} Rides Found
                </h3>
                <p className="text-gray-400 text-sm mt-1.5">
                  Try changing the filter or book a new ride with Snabb.
                </p>
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-cyan-400 text-[#050a14] font-bold text-xs"
                >
                  Book a Ride <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyRides;

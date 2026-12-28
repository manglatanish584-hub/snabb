import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  MapPin,
  Navigation,
  Bike,
  CarFront,
  Truck,
  ArrowRight,
  ArrowDownUp,
  Clock3,
  ShieldCheck,
  Wallet,
  CreditCard,
  Banknote,
  LocateFixed,
  X,
  CheckCircle2,
  Zap,
} from "lucide-react";

import { supabase } from "../lib/supabase";

// Ride pricing configuration
const RIDES = [
  {
    id: "bike",
    name: "Bike",
    description: "Quick & affordable",
    baseFare: 15,
    perKm: 8,
    eta: "3–5 min",
    icon: Bike,
    tag: "Fastest",
  },
  {
    id: "auto",
    name: "Auto",
    description: "Everyday comfort",
    baseFare: 25,
    perKm: 12,
    eta: "4–7 min",
    icon: Truck,
    tag: "Popular",
  },
  {
    id: "mini",
    name: "Mini",
    description: "Affordable AC ride",
    baseFare: 40,
    perKm: 15,
    eta: "6–9 min",
    icon: CarFront,
  },
  {
    id: "premium",
    name: "Premium",
    description: "Travel in comfort",
    baseFare: 60,
    perKm: 20,
    eta: "8–12 min",
    icon: CarFront,
  },
];

const PAYMENTS = [
  { id: "cash", label: "Cash", icon: Banknote },
  { id: "upi", label: "UPI", icon: Wallet },
  { id: "card", label: "Card", icon: CreditCard },
];

// Mock coordinates for common cities (fallback when geocoding APIs fail)
const MOCK_COORDS = {
  "delhi": [77.2090, 28.6139],
  "new delhi": [77.2090, 28.6139],
  "gurugram": [77.0266, 28.4595],
  "gurgaon": [77.0266, 28.4595],
  "noida": [77.3270, 28.5355],
  "mumbai": [72.8777, 19.0760],
  "bangalore": [77.5946, 12.9716],
  "hyderabad": [78.4867, 17.3850],
  "kolkata": [88.3639, 22.5726],
  "pune": [73.8567, 18.5204],
  "chennai": [80.2707, 13.0827],
};

// Convert address into longitude and latitude
const getCoordinates = async (location) => {
  const coordinateMatch = location.match(
    /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/
  );

  // Supports current-location coordinates: latitude, longitude
  if (coordinateMatch) {
    const latitude = Number(coordinateMatch[1]);
    const longitude = Number(coordinateMatch[2]);

    if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
      throw new Error("Invalid latitude or longitude.");
    }

    return [longitude, latitude];
  }

  const query = encodeURIComponent(location.trim());
  const lowerQuery = location.trim().toLowerCase();

  // 1) Photon (OpenStreetMap) geocoder
  try {
    const response = await fetch(
      `https://photon.komoot.io/api/?q=${query}&limit=1`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (response.ok) {
      const data = await response.json();
      const coords = data.features?.[0]?.geometry?.coordinates;
      if (Array.isArray(coords) && coords.length >= 2) return coords;
    }
  } catch {
    // fall through to Nominatim
  }

  // 2) Fallback: Nominatim geocoder
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${query}`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data[0]?.lon && data[0]?.lat) {
        return [Number(data[0].lon), Number(data[0].lat)];
      }
    }
  } catch {
    // fall through to mock
  }

  // 3) Mock fallback for local development when external APIs are blocked
  for (const [city, coords] of Object.entries(MOCK_COORDS)) {
    if (lowerQuery.includes(city)) {
      return coords;
    }
  }

  throw new Error(`Location not found: ${location}. Try a more specific name.`);
};

const getStraightLineKm = (start, end) => {
  const toRad = (v) => (v * Math.PI) / 180;
  const [lon1, lat1] = start;
  const [lon2, lat2] = end;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Calculate road distance using OSRM, with straight-line fallback
const getRoadDistance = async (pickup, drop) => {
  const start = await getCoordinates(pickup);
  const end = await getCoordinates(drop);

  try {
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${start[0]},${start[1]};${end[0]},${end[1]}?overview=false`,
      { signal: AbortSignal.timeout(10000) }
    );

    if (response.ok) {
      const data = await response.json();
      if (data.code === "Ok" && data.routes?.length) {
        return data.routes[0].distance / 1000;
      }
    }
  } catch {
    // fall back to straight-line estimate
  }

  // Fallback: straight-line distance * 1.25 road factor
  const straight = getStraightLineKm(start, end);
  if (Number.isFinite(straight) && straight > 0) {
    return straight * 1.25;
  }

  throw new Error("Could not calculate distance. Please try different locations.");
};

// Get demo user from localStorage (fallback for instant demo login)
const getDemoUser = () => {
  try {
    const raw = localStorage.getItem("snabb_demo_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function Home() {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");

  const [selectedRide, setSelectedRide] = useState("auto");
  const [payment, setPayment] = useState("cash");
  const [currentStep, setCurrentStep] = useState(1);

  const [distanceKm, setDistanceKm] = useState(null);
  const [distanceLoading, setDistanceLoading] = useState(false);

  const [booking, setBooking] = useState(null);
  const [rides, setRides] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Your browser does not support location.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        setPickup(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        setLocationLoading(false);
      },
      () => {
        setLocationLoading(false);
        setError("Please allow location access or enter pickup manually.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  }, []);

  // Selected ride and its dynamic fare
  const selectedRideDetails =
    RIDES.find((r) => r.id === selectedRide) || RIDES[1];

  const ride = {
    ...selectedRideDetails,
    price:
      distanceKm === null
        ? 0
        : Math.ceil(
            selectedRideDetails.baseFare +
              distanceKm * selectedRideDetails.perKm
          ),
  };

  // Calculate price for each ride
  const getRidePrice = (item) => {
    if (distanceKm === null) return 0;

    return Math.ceil(
      item.baseFare + distanceKm * item.perKm
    );
  };

  // Swap pickup and destination
  const swapLocations = () => {
    setPickup(drop);
    setDrop(pickup);
    setDistanceKm(null);
    setError("");
  };

  // Use current location
  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Location services are not supported by this browser.");
      return;
    }

    setLocationLoading(true);
    setError("");
    setDistanceKm(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        setPickup(`${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        setLocationLoading(false);
      },
      () => {
        setError("Location permission denied. Enter your pickup manually.");
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  // Calculate road distance before showing ride options
  const continueToRide = async () => {
    if (!pickup.trim() || !drop.trim()) {
      setError("Please enter both pickup and destination.");
      return;
    }

    if (
      pickup.trim().toLowerCase() ===
      drop.trim().toLowerCase()
    ) {
      setError("Pickup and destination cannot be the same.");
      return;
    }

    setError("");
    setDistanceLoading(true);

    try {
      const distance = await getRoadDistance(pickup, drop);

      if (!Number.isFinite(distance) || distance <= 0) {
        throw new Error("Invalid road distance. Try different locations.");
      }

      setDistanceKm(distance);
      setCurrentStep(2);
    } catch (err) {
      setError(
        err.message || "Unable to calculate road distance. Please check your internet connection and try again."
      );
    } finally {
      setDistanceLoading(false);
    }
  };

  // Continue to payment
  const continueToPayment = () => {
    if (distanceKm === null) {
      setError("Please calculate your route first.");
      setCurrentStep(1);
      return;
    }

    setError("");
    setCurrentStep(3);
  };

  // Save booking to Supabase
  const handleBooking = async () => {
    if (distanceKm === null) {
      setError("Please calculate your route first.");
      setCurrentStep(1);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      // Real Supabase login OR demo user fallback (matches Navbar logic)
      let user = session?.user;

      // Fallback to demo user stored in localStorage (matches Navbar logic)
      if (!user) {
        const demo = getDemoUser();
        if (demo) {
          user = {
            id: demo.id || "demo-rider",
            email: demo.email || "demo@snabb.in",
            user_metadata: demo.user_metadata || { full_name: "Demo Rider", role: "rider" },
          };
        }
      }

      if (!user) {
        setError("Please log in before booking a ride.");
        return;
      }

      // Supabase na ho (demo mode) toh local booking create karo
      let savedRide;
      try {
        const { data, error: insertError } = await supabase
          .from("rides")
          .insert({
            rider_id: user.id,
            pickup: pickup.trim(),
            drop: drop.trim(),
            ride_type: ride.name,
            fare: ride.price,
            status: "requested",
            distance_km: Number(distanceKm.toFixed(2)),
            payment_method: payment,
          })
          .select()
          .single();

        if (insertError) throw insertError;
        savedRide = data;
      } catch (supabaseErr) {
        // Demo fallback: Supabase unavailable
        console.warn("Supabase unavailable, using local demo booking:", supabaseErr.message);
        savedRide = {
          id: "demo-" + Date.now(),
          pickup: pickup.trim(),
          drop: drop.trim(),
          ride_type: ride.name,
          fare: ride.price,
          distance_km: Number(distanceKm.toFixed(2)),
          payment_method: payment,
          created_at: new Date().toISOString(),
        };
      }

      const newRide = {
        id: savedRide.id,
        pickup: savedRide.pickup,
        drop: savedRide.drop,
        ride: savedRide.ride_type,
        price: Number(savedRide.fare),
        distance: Number(savedRide.distance_km),
        payment: String(savedRide.payment_method).toUpperCase(),
        date: savedRide.created_at
          ? new Date(savedRide.created_at).toLocaleString()
          : new Date().toLocaleString(),
      };

      setRides((old) => [newRide, ...old]);
      setBooking(newRide);

    } catch (err) {
      console.error("Booking error details:", err);

      setError(
        err?.message ||
        err?.details ||
        "Booking failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070B14] text-white">

      {/* Background effects */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.08] blur-[150px]" />
        <div className="absolute -bottom-40 -right-40 h-[550px] w-[550px] rounded-full bg-blue-600/[0.09] blur-[150px]" />
      </div>

      <div className="relative mx-auto max-w-[1450px] px-4 pb-12 pt-8 sm:px-8 lg:px-10">

        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[2px] text-cyan-300">
              <Zap size={13} />
              Move smarter with Snabb
            </div>

            <h1 className="text-4xl font-black tracking-[-2px] sm:text-5xl lg:text-6xl">
              Your city.
              <br />
              <span className="bg-gradient-to-r from-cyan-200 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Your journey.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-400">
              Book your next ride in seconds. Find a ride that
              matches your plans, your comfort and your budget.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3">
              <div className="flex items-center gap-2 text-cyan-300">
                <ShieldCheck size={16} />
                <span className="text-xs font-bold">Safety first</span>
              </div>
              <p className="mt-1 text-[10px] text-slate-500">
                Designed for safer journeys
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3">
              <div className="flex items-center gap-2 text-cyan-300">
                <Clock3 size={16} />
                <span className="text-xs font-bold">Easy booking</span>
              </div>
              <p className="mt-1 text-[10px] text-slate-500">
                Simple ride selection
              </p>
            </div>
          </div>
        </motion.section>

        {/* Booking section */}
        <section className="mx-auto w-full max-w-[680px]">

          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-[30px] border border-white/20 bg-white/[0.07] p-6 shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-[30px] sm:p-8"
          >
            <div className="pointer-events-none absolute inset-0 rounded-[30px] bg-gradient-to-br from-cyan-300/[0.12] via-transparent to-blue-500/[0.08]" />
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-200/60 to-transparent" />

            {/* Booking heading */}
            <div className="relative mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Book a ride</h2>
                <p className="mt-1 text-xs text-slate-500">
                  {currentStep === 1 && "Enter your trip details"}
                  {currentStep === 2 && "Choose your preferred ride"}
                  {currentStep === 3 && "Select your payment method"}
                </p>
              </div>

              <div className="grid h-11 w-11 place-items-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-300">
                <Navigation size={21} />
              </div>
            </div>

            {/* Step indicators */}
            <div className="mb-7 flex items-center gap-2">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`h-1.5 flex-1 rounded-full transition-all ${
                    currentStep >= step
                      ? "bg-cyan-400"
                      : "bg-white/10"
                  }`}
                />
              ))}
            </div>

            <AnimatePresence mode="wait">

              {/* STEP 1: Pickup and Destination */}
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="relative mb-7 space-y-5">

                    <div className="absolute left-[19px] top-[43px] h-[70px] border-l border-dashed border-slate-600" />

                    {/* Pickup */}
                    <div>
                      <label className="mb-2 block text-[10px] font-bold uppercase tracking-[1.7px] text-slate-500">
                        Pickup location
                      </label>

                      <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 shadow-inner backdrop-blur-xl transition-all duration-300 focus-within:border-cyan-300/60 focus-within:bg-white/[0.10] focus-within:shadow-[0_0_25px_rgba(34,211,238,0.10)]">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />

                        <input
                          value={pickup}
                          onChange={(e) => {
                            setPickup(e.target.value);
                            setDistanceKm(null);
                            setError("");
                          }}
                          placeholder="Enter pickup location"
                          className="h-[55px] min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-600"
                        />

                        <button
                          type="button"
                          onClick={useMyLocation}
                          disabled={locationLoading}
                          title="Use my current location"
                          className="text-slate-500 hover:text-cyan-300"
                        >
                          <LocateFixed
                            size={19}
                            className={
                              locationLoading ? "animate-pulse" : ""
                            }
                          />
                        </button>
                      </div>
                    </div>

                    {/* Swap locations */}
                    <div className="absolute right-4 top-[77px] z-10">
                      <button
                        type="button"
                        onClick={swapLocations}
                        title="Swap locations"
                        className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-[#1B293C] text-slate-300 transition hover:rotate-180 hover:text-cyan-300"
                      >
                        <ArrowDownUp size={15} />
                      </button>
                    </div>

                    {/* Destination */}
                    <div>
                      <label className="mb-2 block text-[10px] font-bold uppercase tracking-[1.7px] text-slate-500">
                        Destination
                      </label>

                      <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 shadow-inner backdrop-blur-xl transition-all duration-300 focus-within:border-cyan-300/60 focus-within:bg-white/[0.10]">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-[3px] bg-rose-400 shadow-[0_0_12px_#fb7185]" />

                        <input
                          value={drop}
                          onChange={(e) => {
                            setDrop(e.target.value);
                            setDistanceKm(null);
                            setError("");
                          }}
                          placeholder="Where are you going?"
                          className="h-[55px] min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-600"
                        />

                        <MapPin size={18} className="text-slate-500" />
                      </div>
                    </div>

                    {error && (
                      <p role="alert" className="text-xs font-medium text-rose-300">
                        {error}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={continueToRide}
                    disabled={distanceLoading || locationLoading}
                    className="flex w-full items-center justify-between rounded-xl bg-cyan-400 px-5 py-4 font-bold text-[#06111D] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {distanceLoading
                      ? "Calculating road distance..."
                      : "Continue to Choose Ride"}
                    <ArrowRight size={19} />
                  </button>

                  <p className="mt-3 text-center text-[10px] text-slate-500">
                    Road distance will be calculated automatically.
                  </p>
                </motion.div>
              )}

              {/* STEP 2: Choose Ride */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-[11px] font-bold uppercase tracking-[1.5px] text-slate-400">
                      Choose your ride
                    </h3>
                    <span className="text-[10px] text-slate-400">
                      {distanceKm?.toFixed(1)} km · Road distance
                    </span>
                  </div>

                  <div className="mb-6 space-y-2.5">
                    {RIDES.map((item) => {
                      const Icon = item.icon;
                      const active = selectedRide === item.id;
                      const itemPrice = getRidePrice(item);

                      return (
                        <motion.button
                          key={item.id}
                          whileTap={{ scale: 0.985 }}
                          onClick={() => setSelectedRide(item.id)}
                          className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-all ${
                            active
                              ? "border-cyan-300/60 bg-cyan-300/[0.08] shadow-[0_0_25px_rgba(34,211,238,.06)]"
                              : "border-white/[0.07] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.05]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`grid h-12 w-12 place-items-center rounded-xl ${
                                active
                                  ? "bg-cyan-300/10 text-cyan-200"
                                  : "bg-white/[0.05] text-slate-400"
                              }`}
                            >
                              <Icon size={25} />
                            </div>

                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-bold">
                                  {item.name}
                                </h4>

                                {item.tag && (
                                  <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[8px] font-bold uppercase text-cyan-200">
                                    {item.tag}
                                  </span>
                                )}
                              </div>

                              <p className="mt-1 text-[10px] text-slate-500">
                                {item.description}
                              </p>

                              <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                                <Clock3 size={11} />
                                {item.eta} indicative
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <p
                              className={`text-lg font-extrabold ${
                                active ? "text-cyan-200" : "text-white"
                              }`}
                            >
                              ₹{itemPrice}
                            </p>

                            {active && (
                              <span className="text-[9px] font-semibold text-cyan-300">
                                Selected
                              </span>
                            )}
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setCurrentStep(1)}
                      className="w-1/3 rounded-xl border border-white/10 py-4 text-sm font-bold text-slate-300 transition hover:bg-white/5"
                    >
                      Back
                    </button>

                    <button
                      onClick={continueToPayment}
                      className="flex flex-1 items-center justify-between rounded-xl bg-cyan-400 px-5 py-4 font-bold text-[#06111D] transition hover:bg-cyan-300"
                    >
                      Continue to Payment
                      <ArrowRight size={19} />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: Payment */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[1.5px] text-slate-400">
                    Payment method
                  </h3>

                  <div className="mb-6 grid grid-cols-3 gap-2">
                    {PAYMENTS.map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        onClick={() => setPayment(id)}
                        className={`flex flex-col items-center justify-center gap-2 rounded-xl border py-4 text-xs font-bold transition ${
                          payment === id
                            ? "border-cyan-300/60 bg-cyan-300/10 text-cyan-200"
                            : "border-white/[0.07] bg-white/[0.025] text-slate-500 hover:text-white"
                        }`}
                      >
                        <Icon size={20} />
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Trip summary */}
                  <div className="mb-5 space-y-3 rounded-xl border border-white/10 bg-[#080F1B] p-4">
                    <div>
                      <p className="text-[10px] uppercase text-slate-500">
                        Pickup
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {pickup}
                      </p>
                    </div>

                    <div className="border-t border-white/10 pt-3">
                      <p className="text-[10px] uppercase text-slate-500">
                        Destination
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {drop}
                      </p>
                    </div>

                    <div className="border-t border-white/10 pt-3">
                      <p className="text-[10px] uppercase text-slate-500">
                        Road distance
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {distanceKm?.toFixed(1)} km
                      </p>
                    </div>

                    <div className="border-t border-white/10 pt-3">
                      <p className="text-[10px] uppercase text-slate-500">
                        Selected ride
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {ride.name}
                      </p>
                    </div>
                  </div>

                  {/* Estimated fare */}
                  <div className="mb-5 flex items-center justify-between rounded-xl bg-[#080F1B] px-4 py-4">
                    <div>
                      <p className="text-xs font-semibold">
                        Estimated fare
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        Distance-based fare
                      </p>
                    </div>

                    <p className="text-2xl font-black">
                      ₹{ride.price}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setCurrentStep(2)}
                      disabled={loading}
                      className="w-1/3 rounded-xl border border-white/10 py-4 text-sm font-bold text-slate-300 transition hover:bg-white/5"
                    >
                      Back
                    </button>

                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      disabled={loading}
                      onClick={handleBooking}
                      className="flex flex-1 items-center justify-between rounded-xl bg-gradient-to-r from-cyan-300 to-blue-400 px-5 py-4 text-sm font-extrabold text-[#06111D] shadow-lg shadow-cyan-500/10 transition disabled:opacity-60"
                    >
                      <span>
                        {loading ? "Creating booking..." : "Book your ride"}
                      </span>

                      <span className="flex items-center gap-2">
                        ₹{ride.price}
                        <ArrowRight size={18} />
                      </span>
                    </motion.button>
                  </div>

                  {error && (
                    <p className="mt-3 text-center text-sm text-rose-400">
                      {error}
                    </p>
                  )}

                  <p className="mt-3 text-center text-[9px] text-slate-600">
                    Prototype mode · No real payment or driver dispatch
                  </p>
                </motion.div>
              )}

            </AnimatePresence>
          </motion.div>
        </section>

        {/* Recent rides */}
        <section className="mt-12">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-cyan-300">
                Your activity
              </p>
              <h2 className="mt-1 text-xl font-bold">
                Recent bookings
              </h2>
            </div>

            <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-slate-500">
              {rides.length} bookings
            </span>
          </div>

          {rides.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-5 py-8 text-center">
              <Clock3 size={22} className="mx-auto text-slate-600" />
              <p className="mt-3 text-sm font-semibold text-slate-400">
                No recent bookings
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Your upcoming and previous demo bookings will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {rides.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#101827] p-5"
                >
                  <div className="mb-4 flex justify-between gap-3">
                    <span className="rounded-full bg-amber-300/10 px-3 py-1 text-[10px] font-bold text-amber-200">
                      Demo booking
                    </span>

                    <span className="text-[10px] text-slate-500">
                      {item.date}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    <span className="text-emerald-400">●</span>{" "}
                    {item.pickup}
                  </p>

                  <p className="mt-3 text-xs text-slate-400">
                    <span className="text-rose-400">●</span>{" "}
                    {item.drop}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs text-slate-500">
                      {item.ride} · {item.distance.toFixed(1)} km · {item.payment}
                    </span>
                    <strong>₹{item.price}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* About Snabb */}
        <section
          id="about"
          className="relative mt-12 overflow-hidden bg-[#050a14] py-24"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 md:grid-cols-2">
            <div>
              <p className="mb-4 text-sm font-bold uppercase tracking-[4px] text-cyan-400">
                About Snabb
              </p>

              <h2 className="text-4xl font-black leading-tight text-white md:text-5xl">
                Moving Your City,
                <span className="block text-cyan-400">
                  One Ride at a Time.
                </span>
              </h2>

              <p className="mt-6 leading-8 text-gray-400">
                Snabb is designed to make everyday city travel
                simple, convenient and accessible. Whether you
                need a quick bike ride, an auto or a comfortable cab,
                we bring your ride options together in one place.
              </p>

              <p className="mt-4 leading-8 text-gray-400">
                Our goal is to make booking a ride easier,
                so you can spend less time planning and more
                time enjoying your journey.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div className="rounded-2xl border border-white/10 bg-[#101c2d] p-7 transition hover:border-cyan-400/50">
                <div className="mb-5 text-4xl">⚡</div>
                <h3 className="text-xl font-bold text-white">
                  Easy Booking
                </h3>
                <p className="mt-3 text-sm text-gray-400">
                  Book your ride with a simple experience.
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#101c2d] p-7 transition hover:border-cyan-400/50">
                <div className="mb-5 text-4xl">🚗</div>
                <h3 className="text-xl font-bold text-white">
                  Ride Choices
                </h3>
                <p className="mt-3 text-sm text-gray-400">
                  Choose from different ride categories.
                </p>
              </div>

              <div className="col-span-2 rounded-2xl border border-white/10 bg-[#101c2d] p-7 transition hover:border-cyan-400/50">
                <div className="mb-5 text-4xl">📍</div>
                <h3 className="text-xl font-bold text-white">
                  Your City, Your Journey
                </h3>
                <p className="mt-3 text-sm text-gray-400">
                  A convenient way to plan your everyday city travel.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} Snabb Mobility.
          </p>

          <p className="text-[10px] text-slate-600">
            Designed for the next generation of urban mobility.
          </p>
        </footer>
      </div>

      {/* Booking confirmation */}
      <AnimatePresence>
        {booking && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBooking(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              className="relative w-full max-w-md rounded-[28px] border border-white/10 bg-[#111C2B] p-7 shadow-2xl"
              initial={{ scale: 0.93, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setBooking(null)}
                className="absolute right-5 top-5 text-slate-500 hover:text-white"
              >
                <X size={19} />
              </button>

              <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-emerald-300/20 bg-emerald-300/10 text-emerald-300">
                <CheckCircle2 size={34} />
              </div>

              <p className="mt-5 text-center text-[10px] font-bold uppercase tracking-[2px] text-emerald-300">
                Booking confirmed
              </p>

              <h2 className="mt-2 text-center text-2xl font-black">
                You're all set!
              </h2>

              <p className="mt-2 text-center text-xs leading-5 text-slate-400">
                Your ride request has been saved. You can track it in My Rides.
                No driver has been assigned and no payment was processed.
              </p>

              <div className="mt-6 space-y-4 rounded-2xl border border-white/10 bg-[#080F1B] p-4">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Booking ID</span>
                  <strong>{booking.id}</strong>
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Ride</span>
                  <strong>{booking.ride}</strong>
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Road distance</span>
                  <strong>{booking.distance.toFixed(1)} km</strong>
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Payment</span>
                  <strong>{booking.payment}</strong>
                </div>

                <div className="flex justify-between border-t border-white/10 pt-3">
                  <span className="text-sm text-slate-400">
                    Estimated fare
                  </span>
                  <strong className="text-xl">
                    ₹{booking.price}
                  </strong>
                </div>
              </div>

              <button
                onClick={() => {
                  setBooking(null);
                  setCurrentStep(1);
                  setPickup("");
                  setDrop("");
                  setDistanceKm(null);
                  setError("");
                  setSelectedRide("auto");
                  setPayment("cash");
                }}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-cyan-300 to-blue-400 py-3.5 text-sm font-extrabold text-[#07111D]"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

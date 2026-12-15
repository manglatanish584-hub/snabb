
import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  MapPin, Navigation, Bike, CarFront, Truck,
  ArrowRight, ArrowDownUp, Clock3, ShieldCheck,
  Wallet, CreditCard, Banknote, LocateFixed,
  Search, ChevronRight, X, CheckCircle2,
  Route, Zap, Star, Headphones
} from "lucide-react";

const RIDES = [
  { id: "bike", name: "Bike", description: "Quick & affordable", price: 45, eta: "3–5 min", icon: Bike, tag: "Fastest" },
  { id: "auto", name: "Auto", description: "Everyday comfort", price: 85, eta: "4–7 min", icon: Truck, tag: "Popular" },
  { id: "mini", name: "Mini", description: "Affordable AC ride", price: 139, eta: "6–9 min", icon: CarFront },
  { id: "premium", name: "Premium", description: "Travel in comfort", price: 219, eta: "8–12 min", icon: CarFront }
];

const PAYMENTS = [
  { id: "cash", label: "Cash", icon: Banknote },
  { id: "upi", label: "UPI", icon: Wallet },
  { id: "card", label: "Card", icon: CreditCard }
];

export default function Home() {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [selectedRide, setSelectedRide] = useState("auto");
  const [payment, setPayment] = useState("cash");
  const [booking, setBooking] = useState(null);
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);

  const ride = RIDES.find(r => r.id === selectedRide) || RIDES[1];

  const swapLocations = () => {
    setPickup(drop);
    setDrop(pickup);
    setError("");
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Location services are not supported by this browser.");
      return;
    }

    setLocationLoading(true);
    setError("");

    navigator.geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        setPickup(
          `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
        );
        setLocationLoading(false);
      },
      () => {
        setError("Location permission denied. Enter your pickup manually.");
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleBooking = () => {
    if (!pickup.trim() || !drop.trim()) {
      setError("Please enter both pickup and destination.");
      return;
    }

    if (pickup.trim().toLowerCase() === drop.trim().toLowerCase()) {
      setError("Pickup and destination cannot be the same.");
      return;
    }

    setError("");
    setLoading(true);

    // Demo booking only. Connect your booking API here.
    setTimeout(() => {
      const newRide = {
        id: "SNB-" + Date.now().toString().slice(-7),
        pickup,
        drop,
        ride: ride.name,
        price: ride.price,
        payment: payment.toUpperCase(),
        date: new Date().toLocaleString()
      };

      setRides(old => [newRide, ...old]);
      setBooking(newRide);
      setLoading(false);
    }, 700);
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
              <Zap size={13} /> Move smarter with Snabb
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

        {/* Booking and map */}
        <section className="mx-auto grid w-full max-w-[680px] grid-cols-1 gap-6">

          {/* LEFT: Booking panel */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#111A29]/95 p-5 shadow-2xl backdrop-blur-2xl sm:p-7"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-cyan-300/[0.06] to-transparent" />

            <div className="relative mb-7 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Book a ride</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter your trip details
                </p>
              </div>

              <div className="grid h-11 w-11 place-items-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-300">
                <Navigation size={21} />
              </div>
            </div>

            {/* Location fields */}
            <div className="relative mb-7 space-y-3">

              <div className="absolute left-[19px] top-[43px] h-[45px] border-l border-dashed border-slate-600" />

              <div>
                <label className="mb-2 block text-[10px] font-bold uppercase tracking-[1.7px] text-slate-500">
                  Pickup location
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#080F1B] px-4 transition focus-within:border-cyan-400/50">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />

                  <input
                    value={pickup}
                    onChange={e => {
                      setPickup(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter pickup location"
                    className="h-[55px] min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-600"
                  />

                  <button
                    onClick={useMyLocation}
                    disabled={locationLoading}
                    title="Use my current location"
                    className="text-slate-500 hover:text-cyan-300"
                  >
                    <LocateFixed size={19} className={locationLoading ? "animate-pulse" : ""} />
                  </button>
                </div>
              </div>

              <div className="absolute right-4 top-[77px] z-10">
                <button
                  onClick={swapLocations}
                  title="Swap locations"
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-[#1B293C] text-slate-300 transition hover:rotate-180 hover:text-cyan-300"
                >
                  <ArrowDownUp size={15} />
                </button>
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-bold uppercase tracking-[1.7px] text-slate-500">
                  Destination
                </label>

                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#080F1B] px-4 transition focus-within:border-cyan-400/50">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-[3px] bg-rose-400 shadow-[0_0_12px_#fb7185]" />

                  <input
                    value={drop}
                    onChange={e => {
                      setDrop(e.target.value);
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

            {/* Ride selection */}
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[11px] font-bold uppercase tracking-[1.5px] text-slate-400">
                Choose your ride
              </h3>
              <span className="text-[10px] text-slate-600">
                Indicative fares
              </span>
            </div>

            <div className="mb-6 space-y-2.5">
              {RIDES.map(item => {
                const Icon = item.icon;
                const active = selectedRide === item.id;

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
                      <div className={`grid h-12 w-12 place-items-center rounded-xl ${
                        active ? "bg-cyan-300/10 text-cyan-200" : "bg-white/[0.05] text-slate-400"
                      }`}>
                        <Icon size={25} />
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold">{item.name}</h4>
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
                          <Clock3 size={11} /> {item.eta} indicative
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className={`text-lg font-extrabold ${active ? "text-cyan-200" : "text-white"}`}>
                        ₹{item.price}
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

            {/* Payment */}
            <div className="mb-5">
              <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[1.5px] text-slate-400">
                Payment method
              </h3>

              <div className="grid grid-cols-3 gap-2">
                {PAYMENTS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    onClick={() => setPayment(id)}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold transition ${
                      payment === id
                        ? "border-white/20 bg-white/[0.10] text-white"
                        : "border-white/[0.07] bg-white/[0.025] text-slate-500 hover:text-white"
                    }`}
                  >
                    <Icon size={15} />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-4 flex items-center justify-between rounded-xl bg-[#080F1B] px-4 py-3.5">
              <div>
                <p className="text-xs font-semibold">Estimated fare</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Final fare after route calculation
                </p>
              </div>
              <p className="text-2xl font-black">₹{ride.price}</p>
            </div>

            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              onClick={handleBooking}
              className="flex w-full items-center justify-between rounded-2xl bg-gradient-to-r from-cyan-300 to-blue-400 px-5 py-4 text-sm font-extrabold text-[#06111D] shadow-lg shadow-cyan-500/10 transition hover:shadow-cyan-400/20 disabled:opacity-60"
            >
              <span>{loading ? "Creating booking..." : "Book your ride"}</span>
              <span className="flex items-center gap-2">
                ₹{ride.price}
                <ArrowRight size={18} />
              </span>
            </motion.button>

            <p className="mt-3 text-center text-[9px] text-slate-600">
              Prototype mode · No real payment or driver dispatch
            </p>

          </motion.div>
         
        </section>

        {/* Recent rides */}
        <section className="mt-12">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-cyan-300">
                Your activity
              </p>
              <h2 className="mt-1 text-xl font-bold">Recent bookings</h2>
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
              {rides.map(item => (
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
                    <span className="text-emerald-400">●</span> {item.pickup}
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    <span className="text-rose-400">●</span> {item.drop}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs text-slate-500">
                      {item.ride} · {item.payment}
                    </span>
                    <strong>₹{item.price}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>


        {/* ABOUT SNABB SECTION */}
        <section id="about" className="relative py-24 px-6 bg-[#050a14] overflow-hidden">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-14 items-center">

            <div>
              <p className="text-cyan-400 uppercase tracking-[4px] text-sm font-bold mb-4">
                About Snabb
              </p>

              <h2 className="text-4xl md:text-5xl font-black text-white leading-tight">
                Moving Your City,
                <span className="block text-cyan-400">
                  One Ride at a Time.
                </span>
              </h2>

              <p className="text-gray-400 leading-8 mt-6">
                Snabb is designed to make everyday city travel
                simple, convenient and accessible. Whether you
                need a quick bike ride, an auto or a comfortable cab,
                we bring your ride options together in one place.
              </p>

              <p className="text-gray-400 leading-8 mt-4">
                Our goal is to make booking a ride easier,
                so you can spend less time planning and more
                time enjoying your journey.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-5">

              <div className="bg-[#101c2d] border border-white/10 rounded-2xl p-7 hover:border-cyan-400/50 transition">
                <div className="text-4xl mb-5">⚡</div>
                <h3 className="text-white text-xl font-bold">Easy Booking</h3>
                <p className="text-gray-400 text-sm mt-3">
                  Book your ride with a simple experience.
                </p>
              </div>

              <div className="bg-[#101c2d] border border-white/10 rounded-2xl p-7 hover:border-cyan-400/50 transition">
                <div className="text-4xl mb-5">🚗</div>
                <h3 className="text-white text-xl font-bold">Ride Choices</h3>
                <p className="text-gray-400 text-sm mt-3">
                  Choose from different ride categories.
                </p>
              </div>

              <div className="bg-[#101c2d] border border-white/10 rounded-2xl p-7 hover:border-cyan-400/50 transition col-span-2">
                <div className="text-4xl mb-5">📍</div>
                <h3 className="text-white text-xl font-bold">Your City, Your Journey</h3>
                <p className="text-gray-400 text-sm mt-3">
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
              initial={{ scale: .93, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: .95, y: 15 }}
              onClick={e => e.stopPropagation()}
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
                Demo booking created
              </p>
              <h2 className="mt-2 text-center text-2xl font-black">
                You're all set!
              </h2>

              <p className="mt-2 text-center text-xs leading-5 text-slate-400">
                This prototype has recorded your booking locally.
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
                  <span className="text-slate-500">Payment</span>
                  <strong>{booking.payment}</strong>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3">
                  <span className="text-sm text-slate-400">Estimated fare</span>
                  <strong className="text-xl">₹{booking.price}</strong>
                </div>
              </div>

              <button
                onClick={() => setBooking(null)}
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

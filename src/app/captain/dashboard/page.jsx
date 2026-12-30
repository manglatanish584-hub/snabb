
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Power, Wallet, CarFront, Clock,
  Star, MapPin, Bell, LogOut, UserRound,
} from "lucide-react";

export default function CaptainDashboard() {
  const router = useRouter();
  const [online, setOnline] = useState(false);

  const [vehicle, setVehicle] = useState("Not selected");

  useEffect(() => {
    const savedVehicle = sessionStorage.getItem("snabb_demo_vehicle");
    if (savedVehicle) {
        setVehicle(savedVehicle);
    }
  }, []);
  return (
    <main className="min-h-screen bg-[#070B14] text-white px-4 py-28">
      <div className="max-w-6xl mx-auto">

        <div className="flex flex-wrap justify-between items-center gap-5">
          <div>
            <p className="text-cyan-400 font-bold text-sm uppercase">
              Snabb Captain Demo
            </p>
            <h1 className="text-3xl sm:text-4xl font-black mt-2">
              Welcome, Captain!
            </h1>
            <button
              onClick={() => router.push("/captain/history")}
              className="mt-4 flex items-center gap-2 bg-cyan-400/10 border border-cyan-400/30 text-cyan-400 hover:bg-cyan-400 hover:text-[#07111E] font-semibold px-5 py-3 rounded-xl transition"
            >
              <Clock size={18} />
              Ride History
            </button>
            <p className="text-gray-400 mt-2">
              Preview your Captain dashboard.
            </p>

            <button
              onClick={() => router.push("/captain/profile")}
              className="mt-5 flex items-center gap-2 bg-cyan-400 hover:bg-cyan-300 text-[#07111E] font-bold px-5 py-3 rounded-xl transition"
            >
              <UserRound size={18} />
              My Profile
            </button>
          </div>

          <button onClick={() => setOnline(!online)}
            className={`px-7 py-4 rounded-xl font-black flex items-center gap-2 ${
              online
                ? "bg-red-400 text-black"
                : "bg-cyan-400 text-black"
            }`}>
            <Power size={20} />
            {online ? "GO OFFLINE" : "GO ONLINE"}
          </button>
        </div>

        <div className="mt-8 p-5 rounded-2xl border border-white/10 bg-[#101a2a] flex items-center gap-3">
          <span className={`w-3 h-3 rounded-full ${
            online ? "bg-green-400" : "bg-gray-500"
          }`} />
          <div>
            <h2 className="font-bold">
              {online ? "Demo Online" : "You are Offline"}
            </h2>
            <p className="text-gray-400 text-sm">
              {online
                ? "Demo mode is active. No real ride requests are received."
                : "Turn on demo mode to preview the online state."}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-7">
          {[
            { label: "Demo Earnings", value: "₹850", Icon: Wallet },
            { label: "Sample Rides", value: "8", Icon: CarFront },
            { label: "Demo Hours", value: "5.5 hrs", Icon: Clock },
            { label: "Sample Rating", value: "4.8 ★", Icon: Star },
          ].map(({ label, value, Icon }) => (
            <div key={label}
              className="p-6 rounded-2xl bg-[#101a2a] border border-white/10">
              <Icon className="text-cyan-400" size={25} />
              <p className="text-gray-400 text-sm mt-5">{label}</p>
              <h2 className="text-2xl font-black mt-2">{value}</h2>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-5 mt-7">
          <section className="p-6 rounded-2xl bg-[#101a2a] border border-white/10">
            <MapPin className="text-cyan-400" size={25} />
            <h2 className="text-xl font-bold mt-4">Vehicle Overview</h2>
            <p className="text-gray-400 mt-2">
              Selected demo vehicle: <span className="text-cyan-300 capitalize">{vehicle}</span>
            </p>
            <p className="text-gray-500 text-sm mt-4">
              Live GPS is not connected in this prototype.
            </p>
          </section>

          <section className="p-6 rounded-2xl bg-[#101a2a] border border-white/10">
            <Bell className="text-cyan-400" size={25} />
            <h2 className="text-xl font-bold mt-4">Ride Requests</h2>
            <p className="text-gray-400 mt-2">
              No live ride requests.
            </p>
            <div className="mt-4 p-4 rounded-xl bg-white/5 text-sm text-gray-400">
              Sample requests and earnings are placeholders for UI testing.
            </div>
          </section>
        </div>

        <button onClick={() => router.push("/")}
          className="mt-8 flex items-center gap-2 text-gray-400 hover:text-red-400">
          <LogOut size={18} /> Exit Demo
        </button>
      </div>
    </main>
  );
}


"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bike, CarFront, Truck, ArrowLeft, ArrowRight, CheckCircle } from "lucide-react";

const vehicles = [
  { id: "bike", name: "Bike", description: "Two-wheeler demo", icon: Bike },
  { id: "auto", name: "Auto", description: "Three-wheeler demo", icon: Truck },
  { id: "car", name: "Car", description: "Four-wheeler demo", icon: CarFront },
];

export default function CaptainVehicles() {
  const router = useRouter();
  const [selected, setSelected] = useState("");

  const handleContinue = () => {
    if (!selected) return;
    sessionStorage.setItem("snabb_demo_vehicle", selected);
    router.push("/captain/verification");
  };

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-4 py-16">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => router.push("/captain/register")}
          className="flex items-center gap-2 text-gray-400 mb-8 hover:text-cyan-400">
          <ArrowLeft size={18} /> Back
        </button>

        <p className="text-cyan-400 text-sm font-bold uppercase tracking-widest">
          Captain Onboarding
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold mt-3">
          Select Your Vehicle
        </h1>
        <p className="text-gray-400 mt-2">
          Choose a vehicle type for this demo.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          {vehicles.map((vehicle) => {
            const Icon = vehicle.icon;
            const active = selected === vehicle.id;

            return (
              <button key={vehicle.id}
                onClick={() => setSelected(vehicle.id)}
                className={`text-left p-5 rounded-2xl border transition ${
                  active
                    ? "border-cyan-400 bg-cyan-400/10"
                    : "border-white/10 bg-white/[0.04] hover:border-white/30"
                }`}>
                <Icon size={32} className="text-cyan-400 mb-5" />
                <h2 className="font-bold text-lg">{vehicle.name}</h2>
                <p className="text-gray-400 text-xs mt-1">{vehicle.description}</p>
                {active && <CheckCircle className="text-cyan-400 mt-4" />}
              </button>
            );
          })}
        </div>

        <div className="mt-8 p-4 rounded-xl border border-cyan-400/20 bg-cyan-400/5 text-sm text-gray-300">
          Demo selection only. No vehicle registration details are collected.
        </div>

        <button onClick={handleContinue} disabled={!selected}
          className="w-full mt-6 py-4 rounded-xl bg-cyan-400 text-[#07111E] font-bold flex justify-center items-center gap-2 disabled:opacity-40">
          Continue to Demo Verification <ArrowRight size={19} />
        </button>
      </div>
    </main>
  );
}


"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  UserRound,
  Mail,
  Phone,
  CarFront,
  ArrowLeft,
  Save,
  Pencil,
  X,
} from "lucide-react";

export default function CaptainProfile() {
  const router = useRouter();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [vehicle, setVehicle] = useState("Not selected");
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const savedProfile = sessionStorage.getItem(
        "snabb_demo_captain"
      );

      const savedVehicle = sessionStorage.getItem(
        "snabb_demo_vehicle"
      );

      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }

      if (savedVehicle) {
        setVehicle(savedVehicle);
      }
    } catch {
      setMessage("Unable to load demo profile.");
    }
  }, []);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = () => {
    if (
      !profile.name.trim() ||
      !profile.email.trim() ||
      !profile.phone.trim()
    ) {
      setMessage("Please fill all fields.");
      return;
    }

    try {
      sessionStorage.setItem(
        "snabb_demo_captain",
        JSON.stringify(profile)
      );

      setEditing(false);
      setMessage("Demo profile updated successfully!");
    } catch {
      setMessage("Unable to save profile.");
    }
  };

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-4 py-28">
      <div className="max-w-3xl mx-auto">

        <button
          onClick={() => router.push("/captain/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-300 mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="bg-white/[0.04] border border-white/10 rounded-3xl p-6 sm:p-8">

          <div className="flex justify-between items-center mb-8">
            <div>
              <p className="text-cyan-400 text-sm font-bold uppercase">
                Snabb Captain
              </p>
              <h1 className="text-3xl font-bold mt-2">
                My Profile
              </h1>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-cyan-400/10 flex items-center justify-center">
              <UserRound size={28} className="text-cyan-400" />
            </div>
          </div>

          <div className="space-y-6">

            <div>
              <label className="text-gray-400 text-sm block mb-2">
                Full Name
              </label>
              <div className="relative">
                <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Demo name"
                  className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 disabled:opacity-70 outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="text-gray-400 text-sm block mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  name="email"
                  type="email"
                  value={profile.email}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Demo email"
                  className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 disabled:opacity-70 outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="text-gray-400 text-sm block mb-2">
                Mobile Number
              </label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Demo phone number"
                  className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 disabled:opacity-70 outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="text-gray-400 text-sm block mb-2">
                Selected Demo Vehicle
              </label>
              <div className="flex items-center gap-3 bg-[#0B1220] border border-white/10 rounded-xl p-4">
                <CarFront className="text-cyan-400" size={22} />
                <span className="capitalize">{vehicle}</span>
              </div>
            </div>

          </div>

          {message && (
            <p className="text-cyan-400 text-sm mt-5">
              {message}
            </p>
          )}

          <div className="flex gap-3 mt-8">

            {!editing ? (
              <button
                onClick={() => {
                  setMessage("");
                  setEditing(true);
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-cyan-400 hover:bg-cyan-300 text-[#07111E] font-bold py-3.5 rounded-xl"
              >
                <Pencil size={18} />
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    const saved = sessionStorage.getItem(
                      "snabb_demo_captain"
                    );
                    if (saved) setProfile(JSON.parse(saved));
                    setEditing(false);
                    setMessage("");
                  }}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 py-3.5 rounded-xl"
                >
                  <X size={18} />
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  className="flex-1 flex items-center justify-center gap-2 bg-cyan-400 hover:bg-cyan-300 text-[#07111E] font-bold py-3.5 rounded-xl"
                >
                  <Save size={18} />
                  Save Changes
                </button>
              </>
            )}

          </div>

          <p className="text-gray-500 text-xs mt-6 text-center">
            Snabb Captain • Demo Profile Only
          </p>

        </div>
      </div>
    </main>
  );
}

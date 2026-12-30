
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CarFront,
  ShieldCheck,
  UserRound,
  Mail,
  Phone,
  Lock,
} from "lucide-react";

export default function CaptainRegister() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Demo onboarding only: no Supabase account is created, so email confirmation
  // settings cannot block the flow. Details stay in the browser session.
  const handleContinue = (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.password.trim()
    ) {
      setError("Please fill all demo fields.");
      return;
    }

    setError("");
    try {
      sessionStorage.setItem(
        "snabb_demo_captain",
        JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
        })
      );
    } catch {
      // sessionStorage is optional for the demo
    }

    router.push("/captain/vehicles");
  };

  return (
    <main className="min-h-screen bg-[#070B14] text-white flex items-center justify-center px-4 py-12">

      <div className="w-full max-w-lg">

        {/* Back Button */}
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-300 mb-8 transition"
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        {/* Header */}
        <div className="text-center mb-8">

          <div className="mx-auto w-16 h-16 rounded-2xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center mb-5">
            <CarFront size={32} className="text-cyan-400" />
          </div>

          <p className="text-cyan-400 text-sm font-semibold tracking-widest uppercase mb-3">
            Snabb Captain
          </p>

          <h1 className="text-3xl sm:text-4xl font-bold mb-3">
            Create Your Profile
          </h1>

          <p className="text-gray-400 text-sm">
            Explore the Captain onboarding demo.
          </p>

        </div>

        {/* Registration Card */}
        <div className="bg-white/[0.04] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">

          {/* Progress */}
          <div className="flex items-center gap-2 mb-8">

            <div className="h-1.5 flex-1 rounded-full bg-cyan-400" />
            <div className="h-1.5 flex-1 rounded-full bg-white/10" />
            <div className="h-1.5 flex-1 rounded-full bg-white/10" />
            <div className="h-1.5 flex-1 rounded-full bg-white/10" />

          </div>

          <div className="flex items-center justify-between mb-6">

            <div>
              <h2 className="text-lg font-semibold">
                Basic Information
              </h2>
              <p className="text-gray-500 text-xs mt-1">
                Demo step 1 of 4
              </p>
            </div>

            <UserRound className="text-cyan-400" size={22} />

          </div>

          <form onSubmit={handleContinue} className="space-y-5">

            {/* Name */}
            <div>
              <label className="text-sm text-gray-300 block mb-2">
                Full Name
              </label>

              <div className="relative">
                <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter demo name"
                  className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-cyan-400 transition"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-sm text-gray-300 block mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="demo@example.com"
                  className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-cyan-400 transition"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="text-sm text-gray-300 block mb-2">
                Mobile Number (Demo)
              </label>

              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Demo number only"
                  className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-cyan-400 transition"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-sm text-gray-300 block mb-2">
                Demo Password
              </label>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter any demo text"
                  className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-cyan-400 transition"
                />
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-sm">{error}</p>
            )}

            {/* Demo Notice */}
            <div className="flex gap-3 p-4 rounded-xl bg-cyan-400/5 border border-cyan-400/10">
              <ShieldCheck className="text-cyan-400 shrink-0" size={20} />

              <p className="text-xs text-gray-400 leading-relaxed">
                Demo only. Do not enter real personal information.
                This form does not create or activate a Captain account.
              </p>
            </div>

            {/* Continue */}
            <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-cyan-400 hover:bg-cyan-300 text-[#07111E] font-bold py-4 rounded-xl transition-all shadow-lg shadow-cyan-400/10"
            >
                Continue to Vehicle Details
                <ArrowRight size={19} />
            </button>

          </form>

        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          SNABB • CAPTAIN ONBOARDING DEMO
        </p>

      </div>
    </main>
  );
}

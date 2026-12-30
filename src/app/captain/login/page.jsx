"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { CarFront, Mail, Lock, ArrowRight } from "lucide-react";

export default function CaptainLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      const { data: profile, error: profileError } =
        await supabase
          .from("captain_profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        await supabase.auth.signOut();
        throw new Error("No Captain demo profile found.");
      }

      router.push("/captain/dashboard");
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#070B14] text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white/[0.04] border border-white/10 rounded-3xl p-8">

        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-cyan-400/10 flex items-center justify-center mb-4">
            <CarFront size={32} className="text-cyan-400" />
          </div>

          <p className="text-cyan-400 text-sm font-semibold tracking-widest">
            SNABB CAPTAIN
          </p>

          <h1 className="text-3xl font-bold mt-3">
            Welcome Back
          </h1>

          <p className="text-gray-400 text-sm mt-2">
            Login to your Captain demo profile.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="text-sm text-gray-300 block mb-2">
              Email Address
            </label>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-300 block mb-2">
              Password
            </label>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {error && (
            <p className="text-red-400 text-sm">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-[#07111E] font-bold py-4 rounded-xl transition"
          >
            {loading ? "Logging in..." : "Login as Captain"}
            <ArrowRight size={19} />
          </button>

        </form>

        <p className="text-center text-gray-400 text-sm mt-6">
          Demo profile only.
        </p>

      </div>
    </main>
  );
}
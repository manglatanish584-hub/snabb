
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bike,
  CarFront,
  Truck,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";

const vehicles = [
  {
    id: "bike",
    name: "Bike",
    description: "Two-wheeler demo",
    icon: Bike,
  },
  {
    id: "auto",
    name: "Auto",
    description: "Three-wheeler demo",
    icon: Truck,
  },
  {
    id: "car",
    name: "Car",
    description: "Four-wheeler demo",
    icon: CarFront,
  },
];

export default function CaptainVehicles() {
  const router = useRouter();

  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");

  // Load authenticated Captain profile
  useEffect(() => {
    let isMounted = true;

    const loadCaptain = async () => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          router.replace("/captain/login");
          return;
        }

        if (user.user_metadata?.role !== "captain") {
          await supabase.auth.signOut();
          router.replace("/captain/login");
          return;
        }

        const { data: profile, error: profileError } =
          await supabase
            .from("captain_profiles")
            .select("id, vehicle_type")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) throw profileError;

        if (!profile) {
          throw new Error("Captain profile not found.");
        }

        if (!isMounted) return;

        const savedVehicle = vehicles.find(
          (vehicle) => vehicle.id === profile.vehicle_type
        );

        setSelected(savedVehicle ? savedVehicle.id : "");
      } catch (err) {
        console.error("Captain profile loading failed:", err);

        if (isMounted) {
          setError(
            err.message || "Unable to load Captain profile."
          );
        }
      } finally {
        if (isMounted) {
          setInitialLoading(false);
        }
      }
    };

    loadCaptain();

    return () => {
      isMounted = false;
    };
  }, [router]);

  // Save and verify selected vehicle
  const handleContinue = async () => {
    if (!selected || loading) return;

    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        router.replace("/captain/login");
        return;
      }

      if (user.user_metadata?.role !== "captain") {
        throw new Error("Captain account verification failed.");
      }

      const { data: profile, error: profileError } =
        await supabase
          .from("captain_profiles")
          .select("id")
          .eq("id", user.id)
          .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        throw new Error("Captain profile not found.");
      }

      // Update selected vehicle in Supabase
      const { data: updatedProfile, error: updateError } =
        await supabase
          .from("captain_profiles")
          .update({
            vehicle_type: selected,
          })
          .eq("id", user.id)
          .select("id, vehicle_type")
          .maybeSingle();

      if (updateError) throw updateError;

      if (!updatedProfile) {
        throw new Error(
          "Vehicle was not saved. Check the Captain UPDATE RLS policy."
        );
      }

      // Verify the saved value
      if (updatedProfile.vehicle_type !== selected) {
        throw new Error(
          "Vehicle save verification failed. Please try again."
        );
      }

      console.log(
        "Captain vehicle saved successfully:",
        updatedProfile.vehicle_type
      );

      router.push("/captain/verification");
    } catch (err) {
      console.error("Vehicle selection failed:", err);

      setError(
        err.message || "Unable to save vehicle selection."
      );
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <main className="min-h-screen bg-[#070B14] flex items-center justify-center text-white">
        <p className="text-gray-400 animate-pulse">
          Loading Captain profile...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-4 py-16">
      <div className="max-w-2xl mx-auto">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => router.push("/captain/register")}
          disabled={loading}
          className="flex items-center gap-2 text-gray-400 mb-8 hover:text-cyan-400 transition"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {/* Header */}
        <p className="text-cyan-400 text-sm font-bold uppercase tracking-widest">
          Captain Onboarding
        </p>

        <h1 className="text-3xl sm:text-4xl font-bold mt-3">
          Select Your Vehicle
        </h1>

        <p className="text-gray-400 mt-2">
          Choose a vehicle type for this demo.
        </p>

        {/* Vehicle Options */}
        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          {vehicles.map((vehicle) => {
            const Icon = vehicle.icon;
            const active = selected === vehicle.id;

            return (
              <button
                key={vehicle.id}
                type="button"
                onClick={() => {
                  setSelected(vehicle.id);
                  setError("");
                }}
                disabled={loading}
                aria-pressed={active}
                className={`text-left p-5 rounded-2xl border transition ${
                  active
                    ? "border-cyan-400 bg-cyan-400/10"
                    : "border-white/10 bg-white/[0.04] hover:border-white/30"
                } disabled:opacity-50`}
              >
                <Icon
                  size={32}
                  className="text-cyan-400 mb-5"
                />

                <h2 className="font-bold text-lg">
                  {vehicle.name}
                </h2>

                <p className="text-gray-400 text-xs mt-1">
                  {vehicle.description}
                </p>

                {active && (
                  <CheckCircle
                    className="text-cyan-400 mt-4"
                    size={20}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Demo Notice */}
        <div className="mt-8 p-4 rounded-xl border border-cyan-400/20 bg-cyan-400/5 text-sm text-gray-300">
          Demo selection only. No vehicle registration details
          are collected.
        </div>

        {/* Error */}
        {error && (
          <p
            role="alert"
            className="mt-4 text-sm text-red-400"
          >
            {error}
          </p>
        )}

        {/* Continue */}
        <button
          type="button"
          onClick={handleContinue}
          disabled={!selected || loading}
          className="w-full mt-6 py-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-[#07111E] font-bold flex justify-center items-center gap-2 disabled:opacity-40 transition"
        >
          {loading
            ? "Saving..."
            : "Continue to Demo Verification"}

          {!loading && <ArrowRight size={19} />}
        </button>

      </div>
    </main>
  );
}

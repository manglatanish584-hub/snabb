
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";

const checks = [
  "Profile information reviewed",
  "Demo vehicle selection completed",
  "Safety guidelines reviewed",
];

export default function CaptainVerification() {
  const router = useRouter();

  const [completed, setCompleted] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");

  // Verify Captain and load onboarding status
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
            .select(
              "id, vehicle_type, onboarding_status"
            )
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) throw profileError;

        if (!profile) {
          throw new Error("Captain profile not found.");
        }

        if (!profile.vehicle_type) {
          router.replace("/captain/vehicles");
          return;
        }

        if (!isMounted) return;

        // Already completed demo onboarding
        if (
          profile.onboarding_status === "demo_completed"
        ) {
          router.replace("/captain/dashboard");
          return;
        }

        // Restore checklist from current browser session
        try {
          const saved = sessionStorage.getItem(
            "snabb_demo_verification"
          );

          if (saved) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
              setCompleted(
                parsed.filter((item) => checks.includes(item))
              );
            }
          }
        } catch {
          // Session storage is optional.
        }
      } catch (err) {
        console.error("Captain verification loading failed:", err);

        if (isMounted) {
          setError(
            err.message || "Unable to load verification page."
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

  const toggleCheck = (item) => {
    setCompleted((old) => {
      const updated = old.includes(item)
        ? old.filter((x) => x !== item)
        : [...old, item];

      try {
        sessionStorage.setItem(
          "snabb_demo_verification",
          JSON.stringify(updated)
        );
      } catch {
        // Session storage is optional.
      }

      return updated;
    });

    setError("");
  };

  const finish = async () => {
    if (completed.length !== checks.length || loading) {
      return;
    }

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
          .select("id, vehicle_type")
          .eq("id", user.id)
          .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        throw new Error("Captain profile not found.");
      }

      if (!profile.vehicle_type) {
        throw new Error(
          "Please select a demo vehicle first."
        );
      }

      const { data: updatedProfile, error: updateError } =
        await supabase
          .from("captain_profiles")
          .update({
            onboarding_status: "demo_completed",
          })
          .eq("id", user.id)
          .select("id")
          .maybeSingle();

      if (updateError) throw updateError;

      if (!updatedProfile) {
        throw new Error(
          "Unable to save status. Please check your Supabase UPDATE policy."
        );
      }

      try {
        sessionStorage.removeItem(
          "snabb_demo_verification"
        );
      } catch {
        // Session storage is optional.
      }

      router.replace("/captain/dashboard");
    } catch (err) {
      console.error("Demo verification failed:", err);

      setError(
        err.message || "Unable to complete demo verification."
      );
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <main className="min-h-screen bg-[#070B14] flex items-center justify-center text-white">
        <p className="text-gray-400 animate-pulse">
          Loading verification...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-4 py-16">
      <div className="max-w-xl mx-auto">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => router.push("/captain/vehicles")}
          disabled={loading}
          className="flex items-center gap-2 text-gray-400 mb-8 hover:text-cyan-400 transition"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {/* Header */}
        <div className="w-16 h-16 rounded-2xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center">
          <ShieldCheck size={32} className="text-cyan-400" />
        </div>

        <p className="text-cyan-400 uppercase tracking-widest text-sm font-bold mt-7">
          Step 3 of 4
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Demo Verification
        </h1>

        <p className="text-gray-400 mt-3">
          Complete these sample checklist items to preview the next screen.
        </p>

        {/* Progress */}
        <div className="mt-6">
          <div className="flex justify-between text-xs text-gray-400 mb-2">
            <span>Checklist progress</span>
            <span>
              {completed.length}/{checks.length} completed
            </span>
          </div>

          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-cyan-400 rounded-full transition-all duration-300"
              style={{
                width: `${
                  (completed.length / checks.length) * 100
                }%`,
              }}
            />
          </div>
        </div>

        {/* Checklist */}
        <div className="mt-8 space-y-3">
          {checks.map((item) => {
            const active = completed.includes(item);

            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleCheck(item)}
                disabled={loading}
                aria-pressed={active}
                className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left transition ${
                  active
                    ? "border-cyan-400/40 bg-cyan-400/10"
                    : "border-white/10 bg-white/[0.04] hover:border-white/20"
                } disabled:opacity-50`}
              >
                <CheckCircle
                  size={20}
                  className={
                    active ? "text-cyan-400" : "text-gray-500"
                  }
                />

                <span className="text-sm">{item}</span>
              </button>
            );
          })}
        </div>

        {/* Demo Notice */}
        <div className="mt-6 p-4 rounded-xl bg-amber-400/5 border border-amber-400/20 text-sm text-amber-200">
          This is a simulated checklist, not official identity,
          licence or vehicle verification.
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
          onClick={finish}
          disabled={
            completed.length !== checks.length || loading
          }
          className="w-full mt-6 py-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-[#07111E] font-bold flex justify-center items-center gap-2 disabled:opacity-40 transition"
        >
          {loading
            ? "Saving..."
            : "Open Demo Dashboard"}

          {!loading && <ArrowRight size={19} />}
        </button>

      </div>
    </main>
  );
}

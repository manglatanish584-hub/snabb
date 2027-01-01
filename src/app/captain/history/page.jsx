
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import {
  ArrowLeft,
  CarFront,
  MapPin,
  CalendarDays,
  IndianRupee,
  Clock,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

export default function CaptainHistory() {
  const router = useRouter();

  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rides, setRides] = useState([]);

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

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
        router.replace("/captain/login");
        return;
      }

      // Captain-specific ride relationship is not yet confirmed.
      // Do not use rider_id to fetch Captain ride history.
      setRides([]);
    } catch (err) {
      console.error("Captain history loading failed:", err);
      setError(err.message || "Unable to load ride history.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filteredRides = useMemo(() => {
    if (filter === "All") return rides;

    return rides.filter(
      (ride) => ride.status?.toLowerCase() === filter.toLowerCase()
    );
  }, [filter, rides]);

  const totalRides = rides.length;

  const completedRides = rides.filter(
    (ride) => ride.status?.toLowerCase() === "completed"
  );

  const cancelledRides = rides.filter(
    (ride) => ride.status?.toLowerCase() === "cancelled"
  ).length;

  const totalEarnings = completedRides.reduce(
    (total, ride) => total + Number(ride.fare || 0),
    0
  );

  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    return new Date(dateValue).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (dateValue) => {
    if (!dateValue) return "Time unavailable";

    return new Date(dateValue).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#070B14] flex items-center justify-center text-white">
        <div className="text-center">
          <CarFront
            size={40}
            className="text-cyan-400 mx-auto animate-pulse"
          />
          <p className="text-gray-400 mt-4">
            Loading Captain history...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#070B14] flex items-center justify-center text-white px-5">
        <div className="w-full max-w-md bg-[#111B2B] border border-red-400/20 rounded-2xl p-7 text-center">
          <ShieldCheck
            size={40}
            className="text-red-400 mx-auto mb-4"
          />

          <h2 className="text-xl font-bold">
            History could not load
          </h2>

          <p className="text-sm text-red-300 mt-3">
            {error}
          </p>

          <button
            onClick={loadHistory}
            className="mt-6 w-full flex items-center justify-center gap-2 bg-cyan-400 text-[#07111E] font-bold px-5 py-3 rounded-xl"
          >
            <RefreshCw size={17} />
            Try Again
          </button>

          <button
            onClick={() => router.push("/captain/dashboard")}
            className="mt-3 w-full border border-white/10 text-gray-300 px-5 py-3 rounded-xl"
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-5 py-8 md:px-10">
      <div className="max-w-5xl mx-auto">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => router.push("/captain/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 mb-8 transition"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-cyan-400 text-xs font-bold uppercase tracking-widest">
              Captain Activity
            </p>

            <h1 className="text-3xl md:text-4xl font-bold mt-2">
              Ride History
            </h1>

            <p className="text-gray-400 mt-2">
              View ride records associated with your Captain account.
            </p>
          </div>

          <span className="w-fit px-3 py-1.5 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-300 text-xs font-bold">
            DATABASE CONNECTION PENDING
          </span>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">
                Total Rides
              </p>

              <CarFront size={21} className="text-cyan-400" />
            </div>

            <h2 className="text-2xl font-bold mt-3">
              Not available
            </h2>

            <p className="text-xs text-gray-500 mt-2">
              Captain-linked records not connected
            </p>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">
                Earnings
              </p>

              <IndianRupee size={21} className="text-cyan-400" />
            </div>

            <h2 className="text-2xl font-bold mt-3 text-cyan-400">
              Not available
            </h2>

            <p className="text-xs text-gray-500 mt-2">
              No verified Captain earnings records
            </p>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <p className="text-gray-400 text-sm">
                Cancelled Rides
              </p>

              <Clock size={21} className="text-red-400" />
            </div>

            <h2 className="text-2xl font-bold mt-3">
              Not available
            </h2>

            <p className="text-xs text-gray-500 mt-2">
              Captain ride records not connected
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <h2 className="font-bold text-lg mb-4">
            Your Trips
          </h2>

          <div className="flex gap-3 flex-wrap">
            {["All", "Completed", "Cancelled"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                aria-pressed={filter === item}
                className={`px-5 py-2 rounded-xl text-sm font-semibold transition ${
                  filter === item
                    ? "bg-cyan-400 text-[#07111E]"
                    : "bg-[#111B2B] text-gray-400 border border-white/10 hover:border-cyan-400/30"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Ride List */}
        {filteredRides.length > 0 ? (
          <div className="space-y-4">
            {filteredRides.map((ride) => (
              <div
                key={ride.id}
                className="bg-[#111B2B] border border-white/10 rounded-2xl p-5 md:p-6 hover:border-cyan-400/20 transition"
              >
                <div className="flex justify-between gap-3 flex-wrap mb-5">
                  <div className="flex items-center gap-3">
                    <div className="bg-cyan-400/10 text-cyan-400 p-3 rounded-xl">
                      <CarFront size={23} />
                    </div>

                    <div>
                      <h3 className="font-bold">
                        {ride.id}
                      </h3>

                      <p className="text-gray-400 text-sm">
                        {ride.ride_type || "Ride"}
                      </p>
                    </div>
                  </div>

                  <span className="h-fit px-3 py-1 rounded-full text-xs font-semibold bg-green-400/10 text-green-400">
                    {ride.status}
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-3">
                    <MapPin
                      className="text-green-400 shrink-0"
                      size={18}
                    />

                    <div>
                      <p className="text-gray-500 text-xs mb-1">
                        PICKUP
                      </p>

                      <p className="text-gray-300 text-sm">
                        {ride.pickup || "Not available"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <MapPin
                      className="text-red-400 shrink-0"
                      size={18}
                    />

                    <div>
                      <p className="text-gray-500 text-xs mb-1">
                        DROP
                      </p>

                      <p className="text-gray-300 text-sm">
                        {ride.drop || "Not available"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/10 mt-5 pt-4 flex justify-between gap-3 flex-wrap">
                  <div className="flex gap-4 text-gray-400 text-xs flex-wrap">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={14} />
                      {formatDate(ride.created_at)}
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {formatTime(ride.created_at)}
                    </span>
                  </div>

                  <p className="text-cyan-400 font-bold flex items-center">
                    <IndianRupee size={16} />
                    {Number(ride.fare || 0).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-14 px-5 bg-[#111B2B] border border-white/10 rounded-2xl">
            <CarFront
              size={38}
              className="text-gray-500 mx-auto mb-4"
            />

            <p className="text-gray-300 font-semibold">
              Captain ride records are not connected
            </p>

            <p className="text-gray-500 text-sm mt-2 max-w-lg mx-auto leading-relaxed">
              Your Captain account is verified, but the database
              does not yet have a confirmed relationship between
              Captain accounts and ride records. No sample rides
              are being displayed.
            </p>
          </div>
        )}

        {/* Information Notice */}
        <div className="mt-8 p-5 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={20}
              className="text-cyan-400 shrink-0 mt-0.5"
            />

            <div>
              <p className="text-sm text-gray-300 font-semibold">
                Database information
              </p>

              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                This page does not use rider records as Captain
                rides. Captain-specific history and earnings will
                only be displayed after a verified database
                relationship is available.
              </p>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}

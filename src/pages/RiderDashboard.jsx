
"use client";

import React, { useEffect, useState } from "react";
import {
  Navigation,
  CarFront,
  History,
  CreditCard,
  User,
  ArrowRight,
  ShieldCheck,
  LogOut,
  Clock,
  MapPin,
  Settings,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function RiderDashboard() {
  const navigate = useNavigate();
  const [rider, setRider] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [recentRides, setRecentRides] = useState([]);
  const [rideStats, setRideStats] = useState({
    total: 0,
    completed: 0,
    cancelled: 0,
  });
  const [ridesLoading, setRidesLoading] = useState(true);
  const [ridesError, setRidesError] = useState("");

  // Fetch real rider data from Supabase
  
  useEffect(() => {
    let isMounted = true;

    const fetchRiderData = async () => {
      setRidesLoading(true);
      setRidesError("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user) {
          if (!isMounted) return;

          setRider({ name: "", email: "", phone: "" });
          setRecentRides([]);
          setRideStats({ total: 0, completed: 0, cancelled: 0 });
          return;
        }

        // Fetch profile
        const { data: profileData, error: profileError } =
          await supabase
            .from("profiles")
            .select("name, phone")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) throw profileError;

        // Fetch latest rides and all-time statistics
        const [
          recentResult,
          totalResult,
          completedResult,
          cancelledResult,
        ] = await Promise.all([
          supabase
            .from("rides")
            .select("id, pickup, drop, ride_type, fare, status, created_at")
            .eq("rider_id", user.id)
            .order("created_at", { ascending: false })
            .limit(3),

          supabase
            .from("rides")
            .select("id", { count: "exact", head: true })
            .eq("rider_id", user.id),

          supabase
            .from("rides")
            .select("id", { count: "exact", head: true })
            .eq("rider_id", user.id)
            .eq("status", "completed"),

          supabase
            .from("rides")
            .select("id", { count: "exact", head: true })
            .eq("rider_id", user.id)
            .eq("status", "cancelled"),
        ]);

        if (recentResult.error) throw recentResult.error;
        if (totalResult.error) throw totalResult.error;
        if (completedResult.error) throw completedResult.error;
        if (cancelledResult.error) throw cancelledResult.error;

        if (!isMounted) return;

        setRider({
          name:
            profileData?.name ||
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            "Rider",
          email: user.email || "",
          phone: profileData?.phone || "",
        });

        setRecentRides(recentResult.data || []);

        setRideStats({
          total: totalResult.count || 0,
          completed: completedResult.count || 0,
          cancelled: cancelledResult.count || 0,
        });

      } catch (error) {
        console.error("Rider Dashboard Error:", error);

        if (isMounted) {
          setRidesError(error.message || "Unable to load rider data.");
        }
      } finally {
        if (isMounted) {
          setRidesLoading(false);
        }
      }
    };

    fetchRiderData();

    return () => {
      isMounted = false;
    };
  }, []);

     
  

  // Logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    navigate("/login", { replace: true });
  };

  const completedFields = [
    rider.name,
    rider.email,
    rider.phone,
  ].filter((field) => field && field.trim()).length;

  const profileCompletion = Math.round(
    (completedFields / 3) * 100
  );

  // Dashboard quick actions
  const quickActions = [
    {
      title: "Book a Ride",
      description: "Get where you need to go",
      icon: CarFront,
      action: () => navigate("/book"),
    },
    {
      title: "My Rides",
      description: "View your ride history",
      icon: History,
      action: () => navigate("/my-rides"),
    },
    {
      title: "My Profile",
      description: "Manage your account",
      icon: User,
      action: () => navigate("/rider/profile"),
    },
    {
      title: "Payments",
      description: "Payment options",
      icon: CreditCard,
      action: () => navigate("/book"),
    },
    {
      title: "Account Settings",
      description: "Manage your account preferences",
      icon: Settings,
      action: () => navigate("/rider/settings"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#050a14] px-5 py-10 text-white md:px-10">
      <div className="mx-auto max-w-6xl">

        {/* Welcome Section */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold tracking-wider text-cyan-400">
              RIDER DASHBOARD
            </p>

            <h1 className="text-3xl font-bold md:text-4xl">
              Welcome,{" "}
              <span className="text-cyan-400">
                {rider.name || "Rider"}
              </span>
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              {rider.email}
            </p>

            <p className="mt-3 text-gray-400">
              Manage your rides and explore your journey.
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-fit items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-red-400 transition hover:bg-red-500/20"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {/* Profile Completion */}
        <div className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6">

          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Profile Completion</h2>
              <p className="mt-1 text-sm text-gray-400">
                Complete your rider information.
              </p>
            </div>

            <span className="text-lg font-bold text-cyan-400">
              {profileCompletion}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all duration-500"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>

          {profileCompletion < 100 && (
            <button
              onClick={() => navigate("/rider/profile")}
              className="mt-4 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
            >
              Complete Your Profile →
            </button>
          )}

          {profileCompletion === 100 && (
            <p className="mt-3 text-sm text-green-400">
              Your profile information is complete!
            </p>
          )}

        </div>

        {/* Ride Statistics */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-gray-400 text-sm">Total Rides</p>
            <h3 className="text-3xl font-bold text-white mt-2">
              {rideStats.total}
            </h3>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-gray-400 text-sm">Completed</p>
            <h3 className="text-3xl font-bold text-green-400 mt-2">
              {rideStats.completed}
            </h3>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <p className="text-gray-400 text-sm">Cancelled</p>
            <h3 className="text-3xl font-bold text-red-400 mt-2">
              {rideStats.cancelled}
            </h3>
          </div>

        </section>

        {/* Main Booking Card */}
        <div className="mb-8 overflow-hidden rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 to-blue-600/5 p-7 md:p-10">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <div className="mb-4 flex items-center gap-2 text-cyan-400">
                <Navigation size={20} />
                <span className="text-sm font-semibold">
                  YOUR NEXT JOURNEY
                </span>
              </div>

              <h2 className="text-2xl font-bold md:text-3xl">
                Where would you like to go?
              </h2>

              <p className="mt-3 text-gray-400">
                Book a ride and reach your destination.
              </p>

              <button
                onClick={() => navigate("/book")}
                className="mt-6 flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-bold text-black transition hover:bg-cyan-300"
              >
                Book a Ride
                <ArrowRight size={18} />
              </button>
            </div>

            <div className="hidden h-36 w-36 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-400/10 md:flex">
              <CarFront size={65} className="text-cyan-400" />
            </div>
          </div>
        </div>

        {/* Recent Rides */}
        <section className="mb-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              Recent Rides
            </h2>

            <button
              onClick={() => navigate("/my-rides")}
              className="text-sm text-cyan-400 transition hover:text-cyan-300"
            >
              View All →
            </button>
          </div>

          {ridesLoading ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <p className="text-gray-400">
                Loading rides...
              </p>
            </div>
          ) : ridesError ? (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
              <p className="text-red-400">
                {ridesError}
              </p>
            </div>
          ) : recentRides.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="mb-3 flex items-center gap-2 text-cyan-400">
                <CarFront size={22} />
                <span className="font-semibold">
                  No rides yet
                </span>
              </div>

              <p className="text-sm text-gray-400">
                Your recent rides will appear here when available.
              </p>

              <button
                onClick={() => navigate("/book")}
                className="mt-4 flex items-center gap-2 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Explore booking demo
                <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recentRides.map((ride) => (
                <div
                  key={ride.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-cyan-400/30"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CarFront className="text-cyan-400" size={21} />
                      <span className="font-semibold">
                        {ride.ride_type || "Ride"}
                      </span>
                    </div>

                    <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs text-cyan-400">
                      {ride.status || "Unknown"}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <MapPin
                        size={17}
                        className="mt-1 shrink-0 text-green-400"
                      />
                      <p className="text-sm text-gray-300">
                        {ride.pickup || "Pickup unavailable"}
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <Navigation
                        size={17}
                        className="mt-1 shrink-0 text-red-400"
                      />
                      <p className="text-sm text-gray-300">
                        {ride.drop || "Drop unavailable"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock size={14} />
                      {ride.created_at
                        ? new Date(
                            ride.created_at
                          ).toLocaleDateString()
                        : "Date unavailable"}
                    </div>

                    <span className="font-bold text-white">
                      ₹{ride.fare ?? "—"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <section className="mb-10">
          <h2 className="mb-5 text-xl font-bold">
            Quick Actions
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.title}
                  onClick={item.action}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-left transition hover:border-cyan-400/40 hover:bg-cyan-400/5"
                >
                  <Icon
                    size={27}
                    className="mb-5 text-cyan-400"
                  />

                  <h3 className="font-semibold">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-400">
                    {item.description}
                  </p>

                  <ArrowRight
                    size={18}
                    className="mt-5 text-cyan-400"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Safety Section */}
        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <ShieldCheck
            className="shrink-0 text-cyan-400"
            size={28}
          />

          <div>
            <h3 className="font-semibold">
              Your Safety Matters
            </h3>

            <p className="mt-1 text-sm text-gray-400">
              Explore Snabb's safety information and ride guidelines.
            </p>
          </div>
        </div>

        {/* Demo Notice */}
        <p className="mt-6 text-center text-xs text-gray-500">
          Snabb is currently a software demonstration.
          Ride records and features depend on configured demo data.
        </p>

      </div>
    </div>
  );
}


"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import CaptainNavbar from "../CaptainNavbar";

import {
  Power,
  Wallet,
  CarFront,
  Clock,
  Star,
  MapPin,
  Bell,
  LogOut,
  UserRound,
  TrendingUp,
  Headphones,
  ChevronRight,
  ShieldCheck,
  Settings,
  Activity,
  Bike,
  Menu,
  X,
  RefreshCw,
} from "lucide-react";

const navigationItems = [
  {
    title: "Ride History",
    description: "View your ride history",
    icon: Clock,
    path: "/captain/history",
  },
  {
    title: "Earnings",
    description: "View available earnings information",
    icon: Wallet,
    path: "/captain/earnings",
  },
  {
    title: "Notifications",
    description: "View your notifications",
    icon: Bell,
    path: "/captain/notifications",
  },
  {
    title: "Performance Analytics",
    description: "View performance information",
    icon: TrendingUp,
    path: "/captain/analytics",
  },
  {
    title: "Support & Help",
    description: "Find help and FAQs",
    icon: Headphones,
    path: "/captain/support",
  },
  {
    title: "My Profile",
    description: "View your Captain profile",
    icon: UserRound,
    path: "/captain/profile",
  },
  {
    title: "Settings",
    description: "Manage preferences",
    icon: Settings,
    path: "/captain/settings",
  },
];

const stats = [
  {
    label: "Earnings",
    value: "Not available",
    icon: Wallet,
    note: "No captain-linked earnings data",
  },
  {
    label: "Completed Rides",
    value: "Not available",
    icon: CarFront,
    note: "Captain ride records not connected",
  },
  {
    label: "Online Hours",
    value: "Not available",
    icon: Clock,
    note: "No online-time records available",
  },
  {
    label: "Captain Rating",
    value: "Not available",
    icon: Star,
    note: "No rating records available",
  },
];

export default function CaptainDashboard() {
  const router = useRouter();

  const [vehicle, setVehicle] = useState("Not selected");
  const [captainName, setCaptainName] = useState("Captain");
  const [onboardingStatus, setOnboardingStatus] = useState("draft");
  const [menuOpen, setMenuOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const verifyCaptain = useCallback(async () => {
    try {
      setAuthLoading(true);
      setProfileError("");

      // Check existing session first
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session?.user) {
        router.replace("/captain/login");
        return;
      }

      const user = session.user;

      // Verify Captain role
      if (user.user_metadata?.role !== "captain") {
        router.replace("/captain/login");
        return;
      }

      // Verify Captain profile
      const { data: profile, error: fetchError } = await supabase
        .from("captain_profiles")
        .select("id, full_name, vehicle_type, onboarding_status")
        .eq("id", user.id)
        .maybeSingle();

      if (fetchError) throw fetchError;

      if (!profile) {
        throw new Error(
          "Captain profile was not found. Please complete registration or contact support."
        );
      }

      setCaptainName(
        profile.full_name ||
          user.user_metadata?.full_name ||
          "Captain"
      );

      setVehicle(profile.vehicle_type || "Not selected");
      setOnboardingStatus(profile.onboarding_status || "draft");
    } catch (error) {
      console.error("Captain verification failed:", error);

      setProfileError(
        error.message || "Unable to load Captain profile."
      );
    } finally {
      setAuthLoading(false);
    }
  }, [router]);

  useEffect(() => {
    verifyCaptain();
  }, [verifyCaptain]);

  const handleNavigation = (path) => {
    setMenuOpen(false);
    router.push(path);
  };

  const handleExit = async () => {
    try {
      setProfileError("");

      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      router.replace("/captain/login");
    } catch (error) {
      console.error("Logout failed:", error);
      setProfileError("Unable to logout. Please try again.");
    }
  };

  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#070B14] flex items-center justify-center text-white">
        <div className="text-center">
          <CarFront
            size={42}
            className="text-cyan-400 mx-auto animate-pulse"
          />
          <p className="text-gray-400 mt-4">
            Verifying Captain account...
          </p>
        </div>
      </main>
    );
  }

  if (profileError) {
    return (
      <>
        <CaptainNavbar />

        <main className="min-h-screen bg-[#070B14] flex flex-col items-center justify-center text-white px-4 pt-28">
          <div className="w-full max-w-md rounded-3xl border border-red-400/20 bg-[#101a2a] p-8 text-center">
            <ShieldCheck
              size={42}
              className="text-red-400 mx-auto mb-4"
            />

            <h2 className="text-xl font-bold mb-3">
              Dashboard could not load
            </h2>

            <p className="text-red-300 text-sm leading-relaxed">
              {profileError}
            </p>

            <button
              onClick={verifyCaptain}
              className="mt-6 w-full flex items-center justify-center gap-2 bg-cyan-400 text-[#07111E] font-bold px-6 py-3 rounded-xl"
            >
              <RefreshCw size={17} />
              Try Again
            </button>

            <button
              onClick={() => router.replace("/captain/login")}
              className="mt-3 w-full border border-white/10 text-gray-300 font-semibold px-6 py-3 rounded-xl"
            >
              Back to Login
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      {/* Complete Snabb Navbar */}
      <CaptainNavbar />

      <main className="min-h-screen bg-[#070B14] text-white px-4 sm:px-6 lg:px-8 pt-28 pb-12">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <header className="flex items-center justify-between gap-4 mb-9">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center">
                <CarFront size={27} className="text-cyan-400" />
              </div>

              <div>
                <p className="text-xl font-black tracking-wide">
                  SNABB<span className="text-cyan-400">.</span>
                </p>
                <p className="text-xs text-gray-500 tracking-widest uppercase">
                  Captain Panel
                </p>
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/[0.04]">
                <span className="w-2 h-2 rounded-full bg-gray-500" />
                <span className="text-sm text-gray-300">
                  Demo Offline
                </span>
              </div>

              <button
                onClick={() => router.push("/captain/profile")}
                aria-label="Open profile"
                className="w-11 h-11 rounded-full bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center hover:bg-cyan-400/20 transition"
              >
                <UserRound size={20} className="text-cyan-400" />
              </button>
            </div>

            <button
              onClick={() => setMenuOpen((previous) => !previous)}
              className="sm:hidden w-11 h-11 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </header>

          {/* Dashboard Mobile Menu */}
          {menuOpen && (
            <div className="sm:hidden mb-6 rounded-2xl border border-white/10 bg-[#101a2a] p-3">
              {navigationItems.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.title}
                    onClick={() => handleNavigation(item.path)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl text-left hover:bg-white/5"
                  >
                    <Icon size={19} className="text-cyan-400" />
                    <span>{item.title}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Welcome Section */}
          <section className="relative overflow-hidden rounded-[28px] border border-cyan-400/20 bg-gradient-to-br from-[#10283A] via-[#0D1929] to-[#101426] p-6 sm:p-9 lg:p-11 mb-8">
            <div className="absolute -right-20 -top-28 w-80 h-80 rounded-full bg-cyan-400/10 blur-3xl pointer-events-none" />

            <div className="absolute right-20 bottom-0 w-48 h-48 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-cyan-400/10 border border-cyan-400/20 px-3 py-1.5 mb-5">
                  <Activity size={14} className="text-cyan-400" />
                  <span className="text-xs font-bold tracking-wider text-cyan-300 uppercase">
                    Captain Dashboard
                  </span>
                </div>

                <div className="mb-4 text-xs text-gray-400">
                  Onboarding Status:{" "}
                  <span className="text-cyan-300 font-semibold capitalize">
                    {onboardingStatus.replaceAll("_", " ")}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
                  Welcome back,
                  <br />
                  <span className="text-cyan-400">
                    {captainName}!
                  </span>
                </h1>

                <p className="text-gray-400 mt-4 max-w-lg leading-relaxed">
                  Your Snabb Captain workspace. Your profile and
                  selected vehicle information are loaded from
                  your account.
                </p>

                <div className="flex flex-wrap items-center gap-3 mt-7">
                  <button
                    onClick={() => router.push("/captain/profile")}
                    className="flex items-center gap-2 bg-cyan-400 hover:bg-cyan-300 text-[#07111E] font-bold px-5 py-3 rounded-xl transition"
                  >
                    <UserRound size={18} />
                    View Profile
                  </button>

                  <button
                    onClick={() => router.push("/captain/history")}
                    className="flex items-center gap-2 border border-white/15 bg-white/5 hover:bg-white/10 px-5 py-3 rounded-xl font-semibold transition"
                  >
                    <Clock size={18} />
                    Ride History
                  </button>
                </div>
              </div>

              <div className="hidden lg:flex items-center justify-center w-48 h-48 rounded-full border border-cyan-400/20 bg-cyan-400/5">
                <CarFront size={100} className="text-cyan-400/80" />
              </div>
            </div>
          </section>

          {/* Demo Status */}
          <section className="grid lg:grid-cols-[1fr_auto] gap-5 mb-9">
            <div className="rounded-2xl border border-white/10 bg-[#101a2a] p-5 sm:p-6 flex items-center gap-4">
              <div className="w-12 h-12 shrink-0 rounded-xl flex items-center justify-center bg-gray-400/10">
                <Power size={24} className="text-gray-400" />
              </div>

              <div>
                <h2 className="font-bold text-lg">
                  Demo Mode Only
                </h2>

                <p className="text-sm text-gray-400 mt-1">
                  This prototype does not receive or dispatch
                  real ride requests.
                </p>
              </div>
            </div>

            <div className="min-h-[76px] px-7 rounded-2xl font-black flex items-center justify-center gap-3 bg-gray-700/40 text-gray-400 border border-white/10">
              <Power size={21} />
              OFFLINE
            </div>
          </section>

          {/* Statistics */}
          <section className="mb-10">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold">
                  Dashboard Overview
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  Verified data availability
                </p>
              </div>

              <span className="text-xs text-cyan-400 border border-cyan-400/20 bg-cyan-400/5 rounded-full px-3 py-1.5">
                DATA STATUS
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {stats.map(({ label, value, icon: Icon, note }) => (
                <div
                  key={label}
                  className="group rounded-2xl border border-white/10 bg-[#101a2a] p-5 sm:p-6 hover:border-cyan-400/30 hover:-translate-y-1 transition duration-300"
                >
                  <div className="flex justify-between items-start">
                    <div className="w-12 h-12 rounded-xl bg-cyan-400/10 flex items-center justify-center">
                      <Icon size={23} className="text-cyan-400" />
                    </div>

                    <span className="text-[10px] tracking-wider text-gray-500 border border-white/10 rounded-full px-2 py-1">
                      UNAVAILABLE
                    </span>
                  </div>

                  <p className="text-gray-400 text-sm mt-6">{label}</p>
                  <h3 className="text-xl font-black mt-2">{value}</h3>
                  <p className="text-xs text-gray-500 mt-2">{note}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Main Content */}
          <div className="grid lg:grid-cols-[1.15fr_0.85fr] gap-6 mb-10">
            <section>
              <div className="mb-5">
                <h2 className="text-xl sm:text-2xl font-bold">
                  Quick Access
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  Navigate through your Captain workspace
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {navigationItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.title}
                      onClick={() => handleNavigation(item.path)}
                      className="group text-left rounded-2xl border border-white/10 bg-[#101a2a] p-5 hover:bg-[#142338] hover:border-cyan-400/30 transition duration-300"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-xl bg-cyan-400/10 flex items-center justify-center">
                          <Icon size={21} className="text-cyan-400" />
                        </div>

                        <ChevronRight
                          size={19}
                          className="text-gray-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition"
                        />
                      </div>

                      <h3 className="font-bold mt-5">{item.title}</h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Vehicle and Requests */}
            <div className="space-y-5">
              <section className="rounded-2xl border border-white/10 bg-[#101a2a] p-6">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-cyan-400/10 flex items-center justify-center">
                    <Bike size={24} className="text-cyan-400" />
                  </div>

                  <span className="text-xs text-gray-500 border border-white/10 rounded-full px-3 py-1">
                    ACCOUNT DATA
                  </span>
                </div>

                <h2 className="text-xl font-bold mt-5">
                  Vehicle Overview
                </h2>

                <p className="text-gray-400 text-sm mt-2">
                  Vehicle saved in your Captain profile
                </p>

                <div className="mt-5 rounded-xl bg-white/[0.04] border border-white/5 p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wider">
                    Selected Vehicle
                  </p>

                  <p className="text-lg font-bold text-cyan-300 capitalize mt-1">
                    {vehicle}
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-5 text-xs text-gray-500">
                  <MapPin size={15} />
                  Live GPS is not connected in this prototype.
                </div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#101a2a] p-6">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-blue-400/10 flex items-center justify-center">
                    <Bell size={23} className="text-blue-400" />
                  </div>

                  <span className="text-xs text-gray-500">
                    NOT CONNECTED
                  </span>
                </div>

                <h2 className="text-xl font-bold mt-5">
                  Ride Requests
                </h2>

                <p className="text-gray-400 text-sm mt-2">
                  No captain-specific ride request data is
                  currently connected.
                </p>

                <div className="mt-5 rounded-xl border border-white/5 bg-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-gray-400 text-sm">
                    <ShieldCheck size={17} className="text-cyan-400" />
                    Data information
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed mt-2">
                    The current rides table does not have a
                    confirmed captain relationship. Captain
                    ride statistics cannot be calculated from
                    rider records.
                  </p>
                </div>
              </section>
            </div>
          </div>

          {/* Safety Notice */}
          <section className="rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.04] p-5 sm:p-6 flex items-start gap-4">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-cyan-400/10 flex items-center justify-center">
              <ShieldCheck size={23} className="text-cyan-400" />
            </div>

            <div>
              <h3 className="font-bold">Snabb Prototype Environment</h3>

              <p className="text-sm text-gray-400 mt-1 leading-relaxed">
                Captain profile and vehicle information are
                loaded from Supabase. Earnings, ratings, online
                hours and captain ride statistics are not yet
                connected to verified captain-specific records.
                No real ride dispatch, payment processing or
                GPS tracking is active.
              </p>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-9 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-gray-500">
              © 2027 Snabb. Captain Dashboard.
            </p>

            <button
              onClick={handleExit}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition"
            >
              <LogOut size={17} />
              Logout
            </button>
          </footer>
        </div>
      </main>
    </>
  );
}

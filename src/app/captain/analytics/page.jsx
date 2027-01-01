
"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  TrendingUp,
  CarFront,
  CheckCircle,
  XCircle,
  Star,
  CalendarDays,
  Info,
} from "lucide-react";

export default function CaptainAnalytics() {
  const router = useRouter();

  const stats = [
    {
      title: "Total Rides",
      value: "—",
      icon: CarFront,
      color: "text-cyan-400",
    },
    {
      title: "Completed",
      value: "—",
      icon: CheckCircle,
      color: "text-green-400",
    },
    {
      title: "Cancelled",
      value: "—",
      icon: XCircle,
      color: "text-red-400",
    },
    {
      title: "Average Rating",
      value: "—",
      icon: Star,
      color: "text-yellow-400",
    },
  ];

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
              Captain Insights
            </p>

            <h1 className="text-3xl md:text-4xl font-bold mt-2">
              Performance Analytics
            </h1>

            <p className="text-gray-400 mt-2">
              Your verified performance overview.
            </p>
          </div>

          <span className="w-fit px-3 py-1.5 rounded-full bg-yellow-400/10 border border-yellow-400/20 text-yellow-300 text-xs font-bold">
            DATA NOT AVAILABLE
          </span>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="bg-[#111B2B] border border-white/10 rounded-2xl p-5"
              >
                <Icon
                  className={`${item.color} mb-4`}
                  size={25}
                />

                <p className="text-gray-400 text-sm">
                  {item.title}
                </p>

                <h2 className="text-3xl font-bold mt-2">
                  {item.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Completion Rate */}
        <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex justify-between items-center gap-3 mb-6">
            <div>
              <h2 className="text-xl font-bold">
                Ride Completion Rate
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Based on verified ride records
              </p>
            </div>

            <TrendingUp
              className="text-cyan-400"
              size={25}
            />
          </div>

          <h3 className="text-4xl font-bold text-cyan-400 mb-4">
            —
          </h3>

          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full w-0 bg-cyan-400 rounded-full" />
          </div>

          <p className="text-gray-400 text-xs mt-3">
            Verified completed ride information is not available yet.
          </p>
        </div>

        {/* Cancellation Rate */}
        <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex justify-between items-center gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold">
                Cancellation Rate
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                Based on verified ride records
              </p>
            </div>

            <XCircle
              className="text-red-400"
              size={25}
            />
          </div>

          <h3 className="text-3xl font-bold text-red-400 mb-4">
            —
          </h3>

          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full w-0 bg-red-400 rounded-full" />
          </div>

          <p className="text-gray-400 text-xs mt-3">
            Verified cancellation information is not available yet.
          </p>
        </div>

        {/* Weekly Activity */}
        <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-7">
            <CalendarDays
              className="text-cyan-400"
              size={22}
            />

            <div>
              <h2 className="text-xl font-bold">
                Weekly Ride Activity
              </h2>

              <p className="text-gray-500 text-xs mt-1">
                Verified weekly ride records
              </p>
            </div>
          </div>

          <div className="py-12 text-center">
            <Info
              size={32}
              className="text-gray-500 mx-auto mb-4"
            />

            <p className="text-gray-300 font-medium">
              No verified activity available
            </p>

            <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">
              Weekly analytics will appear when verified captain
              ride records become available.
            </p>
          </div>

          {/* Weekly Summary */}
          <div className="border-t border-white/10 mt-5 pt-5 grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-500 text-xs">
                Weekly Rides
              </p>

              <h3 className="text-2xl font-bold mt-1">
                —
              </h3>
            </div>

            <div>
              <p className="text-gray-500 text-xs">
                Highest Activity
              </p>

              <h3 className="text-2xl font-bold mt-1 text-cyan-400">
                —
              </h3>

              <p className="text-gray-500 text-xs mt-1">
                Not available
              </p>
            </div>
          </div>
        </div>

        {/* Information Notice */}
        <div className="mt-8 p-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <p className="text-xs text-gray-400 text-center">
            Prototype analytics — no real ride operations,
            ratings, or performance records are processed here.
          </p>
        </div>

      </div>
    </main>
  );
}

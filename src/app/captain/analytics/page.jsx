
"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  TrendingUp,
  CarFront,
  CheckCircle,
  XCircle,
  Star,
  CalendarDays,
  Award,
} from "lucide-react";

const weeklyData = [
  { day: "Mon", rides: 4 },
  { day: "Tue", rides: 6 },
  { day: "Wed", rides: 3 },
  { day: "Thu", rides: 8 },
  { day: "Fri", rides: 5 },
  { day: "Sat", rides: 9 },
  { day: "Sun", rides: 7 },
];

// Illustrative demo values
const demoData = {
  completed: 36,
  cancelled: 6,
  averageRating: 4.8,
};

export default function CaptainAnalytics() {
  const router = useRouter();

  const analytics = useMemo(() => {
    const totalRides =
      demoData.completed + demoData.cancelled;

    const completionRate =
      totalRides > 0
        ? Math.round((demoData.completed / totalRides) * 100)
        : 0;

    const cancellationRate =
      totalRides > 0
        ? Math.round((demoData.cancelled / totalRides) * 100)
        : 0;

    const weeklyTotal = weeklyData.reduce(
      (sum, item) => sum + item.rides,
      0
    );

    const highestDay = weeklyData.reduce(
      (highest, item) =>
        item.rides > highest.rides ? item : highest,
      weeklyData[0]
    );

    return {
      totalRides,
      completionRate,
      cancellationRate,
      weeklyTotal,
      highestDay,
    };
  }, []);

  const stats = [
    {
      title: "Total Demo Rides",
      value: analytics.totalRides,
      icon: CarFront,
      color: "text-cyan-400",
    },
    {
      title: "Completed",
      value: demoData.completed,
      icon: CheckCircle,
      color: "text-green-400",
    },
    {
      title: "Cancelled",
      value: demoData.cancelled,
      icon: XCircle,
      color: "text-red-400",
    },
    {
      title: "Demo Average Rating",
      value: demoData.averageRating.toFixed(1),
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
              Your demo performance overview.
            </p>
          </div>

          <span className="w-fit px-3 py-1.5 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-300 text-xs font-bold">
            SAMPLE DATA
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
                Completed sample rides
              </p>
            </div>

            <TrendingUp
              className="text-cyan-400"
              size={25}
            />
          </div>

          <h3 className="text-4xl font-bold text-cyan-400 mb-4">
            {analytics.completionRate}%
          </h3>

          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-400 rounded-full transition-all duration-500"
              style={{
                width: `${analytics.completionRate}%`,
              }}
            />
          </div>

          <p className="text-gray-400 text-xs mt-3">
            {demoData.completed} completed out of{" "}
            {analytics.totalRides} sample rides.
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
                Cancelled sample rides
              </p>
            </div>

            <XCircle
              className="text-red-400"
              size={25}
            />
          </div>

          <h3 className="text-3xl font-bold text-red-400 mb-4">
            {analytics.cancellationRate}%
          </h3>

          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-red-400 rounded-full transition-all duration-500"
              style={{
                width: `${analytics.cancellationRate}%`,
              }}
            />
          </div>

          <p className="text-gray-400 text-xs mt-3">
            {demoData.cancelled} cancelled out of{" "}
            {analytics.totalRides} sample rides.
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
                Illustrative weekly ride distribution
              </p>
            </div>
          </div>

          <div className="flex items-end justify-between gap-3 h-52">
            {weeklyData.map((item) => (
              <div
                key={item.day}
                className="flex-1 flex flex-col items-center gap-3 h-full justify-end"
              >
                <span className="text-xs text-gray-400">
                  {item.rides}
                </span>

                <div
                  className="w-full max-w-12 bg-cyan-400/80 rounded-t-lg transition-all duration-500"
                  style={{
                    height: `${
                      (item.rides /
                        Math.max(
                          ...weeklyData.map((day) => day.rides),
                          1
                        )) *
                      75
                    }%`,
                  }}
                />

                <span className="text-xs text-gray-400">
                  {item.day}
                </span>
              </div>
            ))}
          </div>

          {/* Weekly Summary */}
          <div className="border-t border-white/10 mt-7 pt-5 grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-500 text-xs">
                Weekly Demo Rides
              </p>

              <h3 className="text-2xl font-bold mt-1">
                {analytics.weeklyTotal}
              </h3>
            </div>

            <div>
              <p className="text-gray-500 text-xs">
                Highest Activity
              </p>

              <h3 className="text-2xl font-bold mt-1 text-cyan-400">
                {analytics.highestDay.day}
              </h3>

              <p className="text-gray-500 text-xs mt-1">
                {analytics.highestDay.rides} sample rides
              </p>
            </div>
          </div>
        </div>

        {/* Demo Notice */}
        <div className="mt-8 p-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <p className="text-xs text-gray-400 text-center">
            Demo only — all performance numbers, ride counts
            and ratings are illustrative sample data, not
            actual captain performance.
          </p>
        </div>

      </div>
    </main>
  );
}

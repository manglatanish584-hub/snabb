
"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Wallet,
  TrendingUp,
  CarFront,
  CalendarDays,
  IndianRupee,
  Award,
} from "lucide-react";

const earnings = [
  { day: "Monday", amount: 450 },
  { day: "Tuesday", amount: 620 },
  { day: "Wednesday", amount: 380 },
  { day: "Thursday", amount: 750 },
  { day: "Friday", amount: 520 },
  { day: "Saturday", amount: 890 },
  { day: "Sunday", amount: 640 },
];

const demoCompletedRides = 12;

const formatAmount = (amount) =>
  amount.toLocaleString("en-IN");

export default function CaptainEarnings() {
  const router = useRouter();

  const stats = useMemo(() => {
    const total = earnings.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    const average = Math.round(total / earnings.length);

    const highest = earnings.reduce(
      (best, item) =>
        item.amount > best.amount ? item : best,
      earnings[0]
    );

    return {
      total,
      average,
      highest,
    };
  }, []);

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
              Captain Finance
            </p>

            <h1 className="text-3xl md:text-4xl font-bold mt-2">
              Earnings & Payouts
            </h1>

            <p className="text-gray-400 mt-2">
              Your weekly demo earnings overview.
            </p>
          </div>

          <span className="w-fit px-3 py-1.5 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-cyan-300 text-xs font-bold">
            SAMPLE DATA
          </span>
        </div>

        {/* Total Earnings */}
        <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/10 border border-cyan-400/20 rounded-3xl p-7 mb-6">
          <div className="flex items-center gap-3 text-cyan-400">
            <Wallet size={24} />

            <span className="font-semibold">
              Total Demo Earnings
            </span>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold mt-5">
            ₹{formatAmount(stats.total)}
          </h2>

          <p className="text-gray-400 text-sm mt-3">
            Sample amount only — no real payout.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <TrendingUp
              className="text-green-400 mb-3"
              size={24}
            />

            <p className="text-gray-400 text-sm">
              Average Daily Demo Earnings
            </p>

            <h3 className="text-2xl font-bold mt-2">
              ₹{formatAmount(stats.average)}
            </h3>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <CarFront
              className="text-cyan-400 mb-3"
              size={24}
            />

            <p className="text-gray-400 text-sm">
              Demo Completed Rides
            </p>

            <h3 className="text-2xl font-bold mt-2">
              {demoCompletedRides}
            </h3>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <Award
              className="text-yellow-400 mb-3"
              size={24}
            />

            <p className="text-gray-400 text-sm">
              Highest Demo Earnings
            </p>

            <h3 className="text-2xl font-bold mt-2">
              ₹{formatAmount(stats.highest.amount)}
            </h3>

            <p className="text-xs text-gray-500 mt-1">
              {stats.highest.day}
            </p>
          </div>
        </div>

        {/* Weekly Breakdown */}
        <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <CalendarDays
              className="text-cyan-400"
              size={22}
            />

            <div>
              <h2 className="text-xl font-bold">
                Weekly Breakdown
              </h2>

              <p className="text-gray-500 text-xs mt-1">
                Illustrative daily amounts
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {earnings.map((item) => (
              <div key={item.day}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">
                    {item.day}
                  </span>

                  <span className="font-semibold flex items-center">
                    <IndianRupee size={14} />
                    {formatAmount(item.amount)}
                  </span>
                </div>

                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 rounded-full transition-all duration-500"
                    style={{
                      width: `${
                        (item.amount / stats.highest.amount) * 100
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Weekly Total */}
          <div className="border-t border-white/10 mt-7 pt-5 flex justify-between items-center">
            <span className="text-gray-400 font-medium">
              Weekly Demo Total
            </span>

            <span className="text-cyan-400 font-bold text-xl flex items-center">
              <IndianRupee size={18} />
              {formatAmount(stats.total)}
            </span>
          </div>
        </div>

        {/* Demo Notice */}
        <div className="mt-8 p-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <p className="text-xs text-gray-400 text-center">
            Demo only — all earnings and ride counts are
            illustrative sample data, not actual transactions,
            balances, or payouts.
          </p>
        </div>

      </div>
    </main>
  );
}

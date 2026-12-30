
"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Wallet,
  TrendingUp,
  CarFront,
  CalendarDays,
  IndianRupee,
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

const total = earnings.reduce((sum, item) => sum + item.amount, 0);

export default function CaptainEarnings() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-5 py-8 md:px-10">
      <div className="max-w-5xl mx-auto">

        <button
          onClick={() => router.push("/captain/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-400 mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <h1 className="text-3xl md:text-4xl font-bold">
          Earnings & Payouts
        </h1>
        <p className="text-gray-400 mt-2 mb-8">
          Your demo earnings overview.
        </p>

        <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/10 border border-cyan-400/20 rounded-3xl p-7 mb-6">
          <div className="flex items-center gap-3 text-cyan-400">
            <Wallet size={24} />
            <span className="font-semibold">Total Demo Earnings</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold mt-5">
            ₹{total.toLocaleString("en-IN")}
          </h2>

          <p className="text-gray-400 text-sm mt-3">
            Sample amount only — no real payout.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <TrendingUp className="text-green-400 mb-3" size={24} />
            <p className="text-gray-400 text-sm">Average Daily Earnings</p>
            <h3 className="text-2xl font-bold mt-2">
              ₹{Math.round(total / 7).toLocaleString("en-IN")}
            </h3>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <CarFront className="text-cyan-400 mb-3" size={24} />
            <p className="text-gray-400 text-sm">Demo Completed Rides</p>
            <h3 className="text-2xl font-bold mt-2">12</h3>
          </div>
        </div>

        <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <CalendarDays className="text-cyan-400" size={22} />
            <h2 className="text-xl font-bold">Weekly Breakdown</h2>
          </div>

          <div className="space-y-5">
            {earnings.map((item) => (
              <div key={item.day}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">{item.day}</span>
                  <span className="font-semibold flex items-center">
                    <IndianRupee size={14} />
                    {item.amount}
                  </span>
                </div>

                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 rounded-full"
                    style={{ width: `${(item.amount / 890) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-gray-500 text-center mt-8">
          Demo only — earnings are sample data, not actual transactions.
        </p>
      </div>
    </main>
  );
}

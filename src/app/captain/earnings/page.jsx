"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Wallet,
  TrendingUp,
  CarFront,
  CalendarDays,
  IndianRupee,
  Award,
  Info,
} from "lucide-react";

export default function CaptainEarnings() {
  const router = useRouter();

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
              Earnings information from verified ride records.
            </p>
          </div>

          <span className="w-fit px-3 py-1.5 rounded-full bg-yellow-400/10 border border-yellow-400/20 text-yellow-300 text-xs font-bold">
            DATA NOT AVAILABLE
          </span>
        </div>

        {/* Total Earnings */}
        <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/10 border border-cyan-400/20 rounded-3xl p-7 mb-6">
          <div className="flex items-center gap-3 text-cyan-400">
            <Wallet size={24} />

            <span className="font-semibold">
              Verified Earnings
            </span>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold mt-5">
            —
          </h2>

          <p className="text-gray-400 text-sm mt-3">
            No verified captain earnings records are available.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <TrendingUp className="text-green-400 mb-3" size={24} />

            <p className="text-gray-400 text-sm">
              Average Daily Earnings
            </p>

            <h3 className="text-2xl font-bold mt-2">—</h3>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <CarFront className="text-cyan-400 mb-3" size={24} />

            <p className="text-gray-400 text-sm">
              Completed Rides
            </p>

            <h3 className="text-2xl font-bold mt-2">—</h3>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <Award className="text-yellow-400 mb-3" size={24} />

            <p className="text-gray-400 text-sm">
              Highest Daily Earnings
            </p>

            <h3 className="text-2xl font-bold mt-2">—</h3>

            <p className="text-xs text-gray-500 mt-1">
              Not available
            </p>
          </div>
        </div>

        {/* Weekly Breakdown */}
        <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-6">
            <CalendarDays className="text-cyan-400" size={22} />

            <div>
              <h2 className="text-xl font-bold">
                Weekly Breakdown
              </h2>

              <p className="text-gray-500 text-xs mt-1">
                Verified daily earnings will appear here.
              </p>
            </div>
          </div>

          <div className="py-12 text-center">
            <Info
              size={32}
              className="text-gray-500 mx-auto mb-4"
            />

            <p className="text-gray-300 font-medium">
              No verified earnings data available
            </p>

            <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">
              Earnings can only be calculated after a verified
              captain-to-ride relationship and completed ride
              records are available.
            </p>
          </div>

          <div className="border-t border-white/10 mt-5 pt-5 flex justify-between items-center">
            <span className="text-gray-400 font-medium">
              Weekly Total
            </span>

            <span className="text-cyan-400 font-bold text-xl flex items-center">
              <IndianRupee size={18} />
              —
            </span>
          </div>
        </div>

        {/* Information Notice */}
        <div className="mt-8 p-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <p className="text-xs text-gray-400 text-center">
            This is a prototype earnings screen. No real
            transactions, balances, or payouts are processed.
          </p>
        </div>

      </div>
    </main>
  );
}
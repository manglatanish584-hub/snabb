
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  BellRing,
  CheckCheck,
  Info,
} from "lucide-react";

export default function CaptainNotifications() {
  const router = useRouter();

  const [filter, setFilter] = useState("All");

  // No verified notification records are connected yet.
  const notifications = [];

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const readCount = notifications.filter(
    (item) => item.read
  ).length;

  const filteredNotifications =
    filter === "All"
      ? notifications
      : filter === "Unread"
      ? notifications.filter((item) => !item.read)
      : notifications.filter((item) => item.read);

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-5 py-8 md:px-10">
      <div className="max-w-4xl mx-auto">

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
        <div className="flex justify-between items-center gap-4 flex-wrap mb-8">
          <div>
            <p className="text-cyan-400 text-xs font-bold uppercase tracking-widest">
              Captain Activity
            </p>

            <h1 className="text-3xl md:text-4xl font-bold mt-2">
              Notifications
            </h1>

            <p className="text-gray-400 mt-2">
              Stay updated with your account activity.
            </p>
          </div>

          <div className="bg-cyan-400/10 text-cyan-400 p-4 rounded-2xl">
            <Bell size={28} />
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-4 mb-6">

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <BellRing size={17} />
              Unread Notifications
            </div>

            <h2 className="text-3xl font-bold mt-3 text-cyan-400">
              {unreadCount}
            </h2>
          </div>

          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <CheckCheck size={17} />
              Read Notifications
            </div>

            <h2 className="text-3xl font-bold mt-3">
              {readCount}
            </h2>
          </div>
        </div>

        {/* Notification Information */}
        <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5 mb-6">
          <div>
            <p className="font-semibold">
              Manage Notifications
            </p>

            <p className="text-gray-500 text-xs mt-1">
              {notifications.length} verified notifications
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6 flex-wrap">
          {["All", "Unread", "Read"].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition ${
                filter === item
                  ? "bg-cyan-400 text-[#07111E]"
                  : "bg-[#111B2B] text-gray-400 border border-white/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.map((item) => (
            <div
              key={item.id}
              className="bg-[#111B2B] border border-white/10 rounded-2xl p-5"
            >
              <div className="flex gap-4">
                <div className="bg-cyan-400/10 text-cyan-400 p-3 rounded-xl h-fit">
                  <Info size={22} />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold">
                    {item.title}
                  </h3>

                  <p className="text-gray-400 text-sm mt-2">
                    {item.message}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredNotifications.length === 0 && (
          <div className="text-center py-14 bg-[#111B2B] border border-white/10 rounded-2xl">
            <Bell
              size={38}
              className="mx-auto mb-3 text-gray-500"
            />

            <p className="text-gray-300 font-semibold">
              No notifications available
            </p>

            <p className="text-gray-500 text-sm mt-2">
              Verified notifications will appear here when
              a notification system is connected.
            </p>
          </div>
        )}

        {/* Information Notice */}
        <div className="mt-8 p-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <p className="text-xs text-gray-400 text-center">
            Prototype notifications — live alerts and push
            notifications are not currently connected.
          </p>
        </div>

      </div>
    </main>
  );
}

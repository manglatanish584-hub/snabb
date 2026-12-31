
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  CarFront,
  Wallet,
  UserRound,
  Info,
  CheckCheck,
  Trash2,
  BellRing,
} from "lucide-react";

const initialNotifications = [
  {
    id: 1,
    title: "New Demo Ride Request",
    message: "A sample ride request is available in your dashboard.",
    time: "10 minutes ago",
    type: "ride",
    read: false,
  },
  {
    id: 2,
    title: "Earnings Update",
    message: "Your sample weekly earnings have been updated.",
    time: "2 hours ago",
    type: "earning",
    read: false,
  },
  {
    id: 3,
    title: "Profile Reminder",
    message: "You can review your demo Captain profile.",
    time: "Yesterday",
    type: "profile",
    read: true,
  },
  {
    id: 4,
    title: "Welcome to Snabb",
    message: "Your demo Captain dashboard is ready to explore.",
    time: "2 days ago",
    type: "info",
    read: true,
  },
];

const icons = {
  ride: CarFront,
  earning: Wallet,
  profile: UserRound,
  info: Info,
};

const STORAGE_KEY = "snabb_demo_notifications";

export default function CaptainNotifications() {
  const router = useRouter();

  const [notifications, setNotifications] = useState(
    initialNotifications
  );

  const [filter, setFilter] = useState("All");
  const [isLoaded, setIsLoaded] = useState(false);

  // Load demo notifications from sessionStorage
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setNotifications(parsed);
        }
      }
    } catch {
      console.error("Unable to load demo notifications.");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save demo notifications
  useEffect(() => {
    if (!isLoaded) return;

    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(notifications)
      );
    } catch {
      console.error("Unable to save demo notifications.");
    }
  }, [notifications, isLoaded]);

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

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({
        ...item,
        read: true,
      }))
    );
  };

  const markRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, read: true }
          : item
      )
    );
  };

  const deleteNotification = (id) => {
    setNotifications((prev) =>
      prev.filter((item) => item.id !== id)
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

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
              Stay updated with your demo activity.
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

        {/* Actions */}
        <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-5 mb-6 flex justify-between items-center gap-3 flex-wrap">
          <div>
            <p className="font-semibold">
              Manage Notifications
            </p>

            <p className="text-gray-500 text-xs mt-1">
              {notifications.length} demo notifications
            </p>
          </div>

          <div className="flex gap-4 flex-wrap">
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 disabled:opacity-40 text-sm font-semibold"
            >
              <CheckCheck size={18} />
              Mark all read
            </button>

            <button
              type="button"
              onClick={clearAll}
              disabled={notifications.length === 0}
              className="flex items-center gap-2 text-red-400 hover:text-red-300 disabled:opacity-40 text-sm font-semibold"
            >
              <Trash2 size={17} />
              Clear all
            </button>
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

              {item === "All" && ` (${notifications.length})`}
              {item === "Unread" && ` (${unreadCount})`}
              {item === "Read" && ` (${readCount})`}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {filteredNotifications.map((item) => {
            const Icon = icons[item.type] || Info;

            return (
              <div
                key={item.id}
                className={`bg-[#111B2B] border rounded-2xl p-5 transition ${
                  item.read
                    ? "border-white/10"
                    : "border-cyan-400/30"
                }`}
              >
                <div className="flex gap-4">
                  <div className="bg-cyan-400/10 text-cyan-400 p-3 rounded-xl h-fit">
                    <Icon size={22} />
                  </div>

                  <div className="flex-1 min-w-0">

                    <div className="flex justify-between gap-3 flex-wrap">
                      <h3 className="font-bold">
                        {item.title}
                      </h3>

                      {!item.read && (
                        <span className="text-xs text-cyan-400">
                          ● New
                        </span>
                      )}
                    </div>

                    <p className="text-gray-400 text-sm mt-2">
                      {item.message}
                    </p>

                    <p className="text-gray-500 text-xs mt-3">
                      {item.time}
                    </p>

                    <div className="flex gap-4 mt-4 flex-wrap">

                      {!item.read && (
                        <button
                          type="button"
                          onClick={() => markRead(item.id)}
                          className="text-cyan-400 hover:text-cyan-300 text-xs font-semibold"
                        >
                          Mark as read
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteNotification(item.id)}
                        className="text-red-400 hover:text-red-300 text-xs font-semibold flex items-center gap-1"
                      >
                        <Trash2 size={13} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredNotifications.length === 0 && (
          <div className="text-center py-14 bg-[#111B2B] border border-white/10 rounded-2xl">
            <Bell
              size={38}
              className="mx-auto mb-3 text-gray-500"
            />

            <p className="text-gray-300 font-semibold">
              No notifications found
            </p>

            <p className="text-gray-500 text-sm mt-2">
              There are no notifications in this category.
            </p>
          </div>
        )}

        {/* Demo Notice */}
        <div className="mt-8 p-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <p className="text-xs text-gray-400 text-center">
            Demo only — notifications are sample data.
            They are stored temporarily in this browser session
            and are not live alerts.
          </p>
        </div>

      </div>
    </main>
  );
}

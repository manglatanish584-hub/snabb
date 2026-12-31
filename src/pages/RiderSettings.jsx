
"use client";

import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Lock,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

export default function RiderSettings() {
  const navigate = useNavigate();

  const settings = [
    {
      title: "Edit Profile",
      description: "Update your name and phone number.",
      icon: User,
      action: () => navigate("/rider/profile"),
    },
    {
      title: "Password & Security",
      description: "Manage your account security.",
      icon: Lock,
      action: () => navigate("/rider/security"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#050a14] px-5 py-10 text-white">
      <div className="mx-auto max-w-3xl">

        <button
          onClick={() => navigate("/rider")}
          className="mb-8 flex items-center gap-2 text-cyan-400"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <h1 className="text-3xl font-bold">Account Settings</h1>
        <p className="mt-2 text-gray-400">
          Manage your Snabb account preferences.
        </p>

        <div className="mt-8 space-y-4">
          {settings.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                onClick={item.action}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left transition hover:border-cyan-400/40 hover:bg-cyan-400/5"
              >
                <div className="flex items-center gap-4">
                  <Icon className="text-cyan-400" size={24} />

                  <div>
                    <h2 className="font-semibold">{item.title}</h2>
                    <p className="mt-1 text-sm text-gray-400">
                      {item.description}
                    </p>
                  </div>
                </div>

                <ChevronRight className="text-gray-400" />
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <ShieldCheck className="shrink-0 text-cyan-400" />
          <p className="text-sm text-gray-400">
            Keep your account information secure and up to date.
          </p>
        </div>

      </div>
    </div>
  );
}

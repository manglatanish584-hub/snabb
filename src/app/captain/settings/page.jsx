
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Settings,
  Moon,
  Sun,
  Bell,
  Languages,
  UserRound,
  Save,
  CheckCircle,
} from "lucide-react";

const STORAGE_KEY = "snabb_demo_settings";

const defaultSettings = {
  theme: "dark",
  language: "English",
  rideAlerts: true,
  earningAlerts: true,
  profileAlerts: false,
};

export default function CaptainSettings() {
  const router = useRouter();

  const [theme, setTheme] = useState(defaultSettings.theme);
  const [language, setLanguage] = useState(defaultSettings.language);
  const [rideAlerts, setRideAlerts] = useState(defaultSettings.rideAlerts);
  const [earningAlerts, setEarningAlerts] = useState(
    defaultSettings.earningAlerts
  );
  const [profileAlerts, setProfileAlerts] = useState(
    defaultSettings.profileAlerts
  );

  const [saved, setSaved] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved demo settings
  useEffect(() => {
    try {
      const storedSettings = sessionStorage.getItem(STORAGE_KEY);

      if (storedSettings) {
        const parsed = JSON.parse(storedSettings);

        if (parsed && typeof parsed === "object") {
          setTheme(
            parsed.theme === "light" ? "light" : "dark"
          );

          setLanguage(
            parsed.language === "Hindi" ? "Hindi" : "English"
          );

          setRideAlerts(
            typeof parsed.rideAlerts === "boolean"
              ? parsed.rideAlerts
              : defaultSettings.rideAlerts
          );

          setEarningAlerts(
            typeof parsed.earningAlerts === "boolean"
              ? parsed.earningAlerts
              : defaultSettings.earningAlerts
          );

          setProfileAlerts(
            typeof parsed.profileAlerts === "boolean"
              ? parsed.profileAlerts
              : defaultSettings.profileAlerts
          );
        }
      }
    } catch {
      console.error("Unable to load demo settings.");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Reset saved message when preferences change
  const handlePreferenceChange = (setter, value) => {
    setter(value);
    setSaved(false);
  };

  // Save demo settings
  const handleSave = () => {
    const settings = {
      theme,
      language,
      rideAlerts,
      earningAlerts,
      profileAlerts,
    };

    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(settings)
      );

      setSaved(true);
    } catch {
      setSaved(false);
      console.error("Unable to save demo settings.");
    }
  };

  const notificationOptions = [
    {
      title: "Ride Alerts",
      description: "Demo ride activity notifications",
      value: rideAlerts,
      setter: setRideAlerts,
    },
    {
      title: "Earnings Alerts",
      description: "Demo earnings updates",
      value: earningAlerts,
      setter: setEarningAlerts,
    },
    {
      title: "Profile Alerts",
      description: "Demo profile reminders",
      value: profileAlerts,
      setter: setProfileAlerts,
    },
  ];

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
        <div className="flex items-center gap-3 mb-8">
          <Settings className="text-cyan-400" size={30} />

          <div>
            <p className="text-cyan-400 text-xs font-bold uppercase tracking-widest">
              Captain Preferences
            </p>

            <h1 className="text-3xl font-bold mt-1">
              Settings
            </h1>

            <p className="text-gray-400 text-sm mt-1">
              Manage your demo preferences.
            </p>
          </div>
        </div>

        {!isLoaded ? (
          <div className="bg-[#111B2B] border border-white/10 rounded-2xl p-8 text-center">
            <p className="text-gray-400">
              Loading settings...
            </p>
          </div>
        ) : (
          <>
            {/* Appearance */}
            <section className="bg-[#111B2B] border border-white/10 rounded-2xl p-6 mb-5">
              <div className="flex items-center gap-3 mb-5">
                <Moon className="text-cyan-400" size={22} />

                <h2 className="text-xl font-bold">
                  Appearance
                </h2>
              </div>

              <p className="text-gray-400 text-sm mb-4">
                Choose your preferred demo theme.
              </p>

              <div className="flex gap-3 flex-wrap">
                <button
                  type="button"
                  aria-pressed={theme === "dark"}
                  onClick={() =>
                    handlePreferenceChange(setTheme, "dark")
                  }
                  className={`flex items-center gap-2 px-5 py-3 rounded-xl border transition ${
                    theme === "dark"
                      ? "border-cyan-400 bg-cyan-400/10 text-cyan-400"
                      : "border-white/10 text-gray-400 hover:border-white/30"
                  }`}
                >
                  <Moon size={18} />
                  Dark
                </button>

                <button
                  type="button"
                  aria-pressed={theme === "light"}
                  onClick={() =>
                    handlePreferenceChange(setTheme, "light")
                  }
                  className={`flex items-center gap-2 px-5 py-3 rounded-xl border transition ${
                    theme === "light"
                      ? "border-cyan-400 bg-cyan-400/10 text-cyan-400"
                      : "border-white/10 text-gray-400 hover:border-white/30"
                  }`}
                >
                  <Sun size={18} />
                  Light
                </button>
              </div>

              <p className="text-gray-500 text-xs mt-3">
                Demo preference only. The application theme
                does not change yet.
              </p>
            </section>

            {/* Notifications */}
            <section className="bg-[#111B2B] border border-white/10 rounded-2xl p-6 mb-5">
              <div className="flex items-center gap-3 mb-5">
                <Bell className="text-cyan-400" size={22} />

                <h2 className="text-xl font-bold">
                  Notifications
                </h2>
              </div>

              {notificationOptions.map((item) => (
                <div
                  key={item.title}
                  className="flex justify-between items-center gap-4 py-4 border-b border-white/10 last:border-0"
                >
                  <div>
                    <p className="font-semibold">
                      {item.title}
                    </p>

                    <p className="text-gray-400 text-xs mt-1">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-label={item.title}
                    aria-checked={item.value}
                    onClick={() =>
                      handlePreferenceChange(
                        item.setter,
                        !item.value
                      )
                    }
                    className={`w-12 h-6 rounded-full relative shrink-0 transition ${
                      item.value
                        ? "bg-cyan-400"
                        : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-4 h-4 rounded-full bg-white transition ${
                        item.value ? "left-7" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              ))}

              <p className="text-gray-500 text-xs mt-4">
                These switches save demo preferences only.
                They do not control live alerts.
              </p>
            </section>

            {/* Language */}
            <section className="bg-[#111B2B] border border-white/10 rounded-2xl p-6 mb-5">
              <div className="flex items-center gap-3 mb-5">
                <Languages
                  className="text-cyan-400"
                  size={22}
                />

                <h2 className="text-xl font-bold">
                  Language
                </h2>
              </div>

              <select
                value={language}
                onChange={(e) =>
                  handlePreferenceChange(
                    setLanguage,
                    e.target.value
                  )
                }
                className="w-full bg-[#070B14] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-cyan-400"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </select>

              <p className="text-gray-500 text-xs mt-2">
                This saves a demo preference; it does not
                translate the application.
              </p>
            </section>

            {/* Account */}
            <section className="bg-[#111B2B] border border-white/10 rounded-2xl p-6 mb-6">
              <div className="flex items-center gap-3 mb-5">
                <UserRound
                  className="text-cyan-400"
                  size={22}
                />

                <h2 className="text-xl font-bold">
                  Account
                </h2>
              </div>

              <button
                type="button"
                onClick={() => router.push("/captain/profile")}
                className="text-cyan-400 hover:text-cyan-300 text-sm font-semibold transition"
              >
                Manage Captain Profile →
              </button>
            </section>

            {/* Save Button */}
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center justify-center gap-2 w-full bg-cyan-400 hover:bg-cyan-300 text-[#07111E] font-bold py-4 rounded-xl transition"
            >
              <Save size={19} />
              Save Settings
            </button>

            {/* Success Message */}
            {saved && (
              <div className="flex items-center justify-center gap-2 text-green-400 text-sm mt-4">
                <CheckCircle size={17} />
                Demo settings saved successfully!
              </div>
            )}
          </>
        )}

        {/* Demo Notice */}
        <div className="mt-7 p-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04]">
          <p className="text-xs text-gray-400 text-center">
            Demo only — preferences are stored temporarily
            in this browser session. They are not synced
            with Supabase.
          </p>
        </div>

      </div>
    </main>
  );
}

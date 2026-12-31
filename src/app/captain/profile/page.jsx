
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import {
  UserRound,
  Mail,
  Phone,
  CarFront,
  ArrowLeft,
  Save,
  Pencil,
  X,
} from "lucide-react";

export default function CaptainProfile() {
  const router = useRouter();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [originalProfile, setOriginalProfile] = useState(null);
  const [vehicle, setVehicle] = useState("Not selected");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  // Load Captain Profile
  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      try {
        setLoading(true);
        setMessage("");
        setError(false);

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          router.replace("/captain/login");
          return;
        }

        if (user.user_metadata?.role !== "captain") {
          await supabase.auth.signOut();
          router.replace("/captain/login");
          return;
        }

        const { data, error: profileError } =
          await supabase
            .from("captain_profiles")
            .select("id, full_name, vehicle_type")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) throw profileError;

        if (!data) {
          throw new Error("Captain profile not found.");
        }

        if (!mounted) return;

        const profileData = {
          name:
            data.full_name ||
            user.user_metadata?.full_name ||
            "",
          email: user.email || "",
          phone: user.user_metadata?.phone || "",
        };

        setProfile(profileData);
        setOriginalProfile(profileData);
        setVehicle(data.vehicle_type || "Not selected");
      } catch (err) {
        console.error("Profile loading failed:", err);

        if (mounted) {
          setError(true);
          setMessage(
            err.message || "Unable to load profile."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [router]);

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save Profile
  const handleSave = async () => {
    if (saving) return;

    setMessage("");
    setError(false);

    const cleanName = profile.name.trim();
    const cleanPhone = profile.phone.trim();

    if (!cleanName || !cleanPhone) {
      setError(true);
      setMessage("Please fill in your name and phone number.");
      return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(cleanPhone)) {
      setError(true);
      setMessage("Please enter a valid phone number format.");
      return;
    }

    try {
      setSaving(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        router.replace("/captain/login");
        return;
      }

      if (user.user_metadata?.role !== "captain") {
        throw new Error("Captain account verification failed.");
      }

      // Update Captain database profile
      const { data: updatedProfile, error: updateError } =
        await supabase
          .from("captain_profiles")
          .update({
            full_name: cleanName,
          })
          .eq("id", user.id)
          .select("id")
          .maybeSingle();

      if (updateError) throw updateError;

      if (!updatedProfile) {
        throw new Error(
          "Profile update was not saved. Check your Supabase UPDATE policy."
        );
      }

      // Update Auth metadata
      const { data: authData, error: metadataError } =
        await supabase.auth.updateUser({
          data: {
            full_name: cleanName,
            phone: cleanPhone,
          },
        });

      if (metadataError) {
        throw new Error(
          "Name was saved, but phone metadata could not be updated: " +
            metadataError.message
        );
      }

      const updatedData = {
        name: cleanName,
        email: authData.user?.email || user.email || "",
        phone: cleanPhone,
      };

      setProfile(updatedData);
      setOriginalProfile(updatedData);
      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      console.error("Profile update failed:", err);

      setError(true);
      setMessage(
        err.message || "Unable to save profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // Cancel Editing
  const handleCancel = () => {
    if (saving) return;

    if (originalProfile) {
      setProfile(originalProfile);
    }

    setEditing(false);
    setMessage("");
    setError(false);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#070B14] text-white flex items-center justify-center">
        <p className="text-cyan-400 animate-pulse">
          Loading Captain Profile...
        </p>
      </main>
    );
  }

  if (error && !profile.email) {
    return (
      <main className="min-h-screen bg-[#070B14] text-white flex flex-col items-center justify-center px-4">
        <p className="text-red-400 text-center">
          {message}
        </p>

        <button
          type="button"
          onClick={() => router.push("/captain/login")}
          className="mt-5 bg-cyan-400 text-[#07111E] font-bold px-6 py-3 rounded-xl"
        >
          Back to Login
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#070B14] text-white px-4 py-28">
      <div className="max-w-3xl mx-auto">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => router.push("/captain/dashboard")}
          className="flex items-center gap-2 text-gray-400 hover:text-cyan-300 mb-8 transition"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        {/* Profile Card */}
        <div className="bg-white/[0.04] border border-white/10 rounded-3xl p-6 sm:p-8">

          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <p className="text-cyan-400 text-sm font-bold uppercase">
                Snabb Captain
              </p>

              <h1 className="text-3xl font-bold mt-2">
                My Profile
              </h1>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-cyan-400/10 flex items-center justify-center">
              <UserRound
                size={28}
                className="text-cyan-400"
              />
            </div>
          </div>

          <div className="space-y-6">

            {/* Full Name */}
            <div>
              <label className="text-gray-400 text-sm block mb-2">
                Full Name
              </label>

              <div className="relative">
                <UserRound
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  size={18}
                />

                <input
                  name="name"
                  value={profile.name}
                  onChange={handleChange}
                  disabled={!editing || saving}
                  placeholder="Your full name"
                  maxLength={100}
                  className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 disabled:opacity-70 outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-gray-400 text-sm block mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  size={18}
                />

                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 opacity-70 outline-none"
                />
              </div>

              <p className="text-gray-500 text-xs mt-2">
                Email is managed by Supabase Authentication.
              </p>
            </div>

            {/* Phone */}
            <div>
              <label className="text-gray-400 text-sm block mb-2">
                Mobile Number
              </label>

              <div className="relative">
                <Phone
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  size={18}
                />

                <input
                  name="phone"
                  type="tel"
                  value={profile.phone}
                  onChange={handleChange}
                  disabled={!editing || saving}
                  placeholder="Your phone number"
                  maxLength={20}
                  className="w-full bg-[#0B1220] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 disabled:opacity-70 outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Vehicle */}
            <div>
              <label className="text-gray-400 text-sm block mb-2">
                Selected Demo Vehicle
              </label>

              <div className="flex items-center gap-3 bg-[#0B1220] border border-white/10 rounded-xl p-4">
                <CarFront
                  className="text-cyan-400"
                  size={22}
                />

                <span className="capitalize">
                  {vehicle}
                </span>
              </div>
            </div>
          </div>

          {/* Message */}
          {message && (
            <p
              role="status"
              className={`text-sm mt-5 ${
                error ? "text-red-400" : "text-cyan-400"
              }`}
            >
              {message}
            </p>
          )}

          {/* Buttons */}
          <div className="flex gap-3 mt-8">
            {!editing ? (
              <button
                type="button"
                onClick={() => {
                  setMessage("");
                  setError(false);
                  setEditing(true);
                }}
                className="flex-1 flex items-center justify-center gap-2 bg-cyan-400 hover:bg-cyan-300 text-[#07111E] font-bold py-3.5 rounded-xl transition"
              >
                <Pencil size={18} />
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 py-3.5 rounded-xl disabled:opacity-50 transition"
                >
                  <X size={18} />
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-cyan-400 hover:bg-cyan-300 text-[#07111E] font-bold py-3.5 rounded-xl disabled:opacity-50 transition"
                >
                  <Save size={18} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </>
            )}
          </div>

          <p className="text-gray-500 text-xs mt-6 text-center">
            Snabb Captain • Supabase Profile
          </p>
        </div>
      </div>
    </main>
  );
}

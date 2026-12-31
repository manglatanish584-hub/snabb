
"use client";

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  ShieldCheck,
  Mail,
  Phone,
  Pencil,
  Save,
  X,
  Loader2,
} from "lucide-react";
import { supabase } from "../lib/supabase";

export default function RiderProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchProfile = async () => {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          navigate("/login", { replace: true });
          return;
        }

        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("id, name, phone, role, created_at")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        const profileData = {
          id: user.id,
          name:
            data?.name ||
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            "Rider",
          phone: data?.phone || "",
          email: user.email || "",
          role: data?.role || "rider",
          createdAt: data?.created_at || user.created_at,
          exists: !!data,
        };

        if (!mounted) return;

        setProfile(profileData);
        setForm({
          name: profileData.name,
          phone: profileData.phone,
        });
      } catch (err) {
        console.error("Profile Error:", err);

        if (mounted) {
          setError(err.message || "Unable to load profile.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  

  const handleSave = async () => {
    setError("");
    setMessage("");

    const name = form.name.trim();
    const phone = form.phone.trim();

    if (!name) {
      setError("Full name is required.");
      return;
    }

    if (name.length > 100) {
      setError("Name must be under 100 characters.");
      return;
    }

    if (phone && !/^[0-9]{10}$/.test(phone)) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (saving) return;

    setSaving(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Please log in again.");

      const { data: existingProfile, error: fetchError } =
        await supabase
          .from("profiles")
          .select("id")
          .eq("id", user.id)
          .maybeSingle();

      if (fetchError) throw fetchError;

      const payload = {
        name,
        phone: phone || null,
      };

      let savedProfile;

      if (existingProfile) {
        const { data, error } = await supabase
          .from("profiles")
          .update(payload)
          .eq("id", user.id)
          .select("id, name, phone, role, created_at")
          .single();

        if (error) throw error;
        savedProfile = data;
      } else {
        const { data, error } = await supabase
          .from("profiles")
          .insert({
            id: user.id,
            ...payload,
            role: "rider",
          })
          .select("id, name, phone, role, created_at")
          .single();

        if (error) throw error;
        savedProfile = data;
      }

      setProfile({
        id: user.id,
        name: savedProfile.name,
        phone: savedProfile.phone || "",
        email: user.email || "",
        role: savedProfile.role || "rider",
        createdAt: savedProfile.created_at,
        exists: true,
      });

      setForm({
        name: savedProfile.name,
        phone: savedProfile.phone || "",
      });

      setEditing(false);
      setMessage("Profile updated successfully!");

    } catch (err) {
      console.error("Profile Update Error:", err);
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({
      name: profile.name,
      phone: profile.phone,
    });

    setEditing(false);
    setError("");
    setMessage("");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050a14] text-gray-400">
        <Loader2 className="mr-3 animate-spin" />
        Loading profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050a14] px-5 text-red-400">
        {error || "Unable to load profile."}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050a14] px-5 py-10 text-white">
      <div className="mx-auto max-w-3xl">

        <button
          onClick={() => navigate("/rider")}
          className="mb-8 flex items-center gap-2 text-cyan-400 hover:text-cyan-300"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-8">

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500/20">
                <User size={28} className="text-cyan-400" />
              </div>

              <div>
                <h1 className="text-2xl font-bold">Rider Profile</h1>
                <p className="text-sm text-gray-400">
                  Manage your Snabb account
                </p>
              </div>
            </div>

            {!editing && (
              <button
                onClick={() => {
                  setEditing(true);
                  setMessage("");
                  setError("");
                }}
                className="flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 font-semibold text-black hover:bg-cyan-300"
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {message && (
            <div className="mb-5 rounded-xl border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
              {message}
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="space-y-6 border-t border-white/10 pt-6">

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Full Name
              </label>

              {editing ? (
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-white outline-none focus:border-cyan-400"
                  placeholder="Enter your full name"
                />
              ) : (
                <div className="flex items-center gap-3 text-white">
                  <User size={18} className="text-cyan-400" />
                  {profile.name}
                </div>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Email Address
              </label>

              <div className="flex items-center gap-3 text-white">
                <Mail size={18} className="text-cyan-400" />
                <span className="break-all">{profile.email}</span>
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Email is managed by Supabase Authentication.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-400">
                Phone Number
              </label>

              {editing ? (
                <input
                  type="tel"
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      phone: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0b1220] px-4 py-3 text-white outline-none focus:border-cyan-400"
                  placeholder="Enter 10-digit phone number"
                />
              ) : (
                <div className="flex items-center gap-3 text-white">
                  <Phone size={18} className="text-cyan-400" />
                  {profile.phone || "Not added"}
                </div>
              )}
            </div>

            {!editing && (
              <div>
                <p className="text-sm text-gray-500">Account Role</p>
                <p className="mt-1 capitalize text-white">
                  {profile.role}
                </p>
              </div>
            )}

            {editing && (
              <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6">

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-black hover:bg-cyan-300 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-gray-300 hover:bg-white/5"
                >
                  <X size={17} />
                  Cancel
                </button>

              </div>
            )}

          </div>

          <div className="mt-8 flex items-start gap-3 border-t border-white/10 pt-6">
            <ShieldCheck className="shrink-0 text-cyan-400" size={22} />

            <div>
              <p className="font-semibold">Account Security</p>
              <p className="mt-1 text-sm text-gray-400">
                Your profile is protected by Supabase Row Level Security.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

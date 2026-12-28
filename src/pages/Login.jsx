"use client";

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2,
  ShieldCheck, Sparkles, CheckCircle2, KeyRound, Bike, CarFront
} from "lucide-react";

// Default Demo Credentials
const DEMO_EMAIL = "demo@snabb.in";
const DEMO_PASSWORD = "Snabb@1234";

const friendlyAuthError = (message = "") => {
  const text = message.toLowerCase();
  if (text.includes("invalid login credentials")) {
    return "Email ya password galat hai.";
  }
  if (text.includes("user already registered")) {
    return "Ye email pehle se registered hai. Sign In karo.";
  }
  if (text.includes("email not confirmed")) {
    return "Apna email verify karke Sign In karo.";
  }
  if (text.includes("password")) {
    return "Password kam se kam 6 characters ka hona chahiye.";
  }
  if (text.includes("rate limit") || text.includes("too many")) {
    return "Bahut attempts ho gaye. Thodi der baad try karo.";
  }
  if (text.includes("url and api key")) {
    return "Demo ID use karein ya .env.local me Supabase keys check karein.";
  }
  return message || "Kuch galat ho gaya. Dobara try karo.";
};

const ensureProfile = async (user, name, role = "rider") => {
  if (!user?.id) return;

  const { data: existing, error: selectError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (selectError) throw selectError;
  if (existing) return;

  const { error: insertError } = await supabase.from("profiles").insert({
    id: user.id,
    name: name || user.user_metadata?.full_name || user.user_metadata?.name || null,
    role,
  });

  if (insertError && insertError.code !== "23505") throw insertError;
};

const Login = () => {
  let navigate;
  try {
    navigate = useNavigate();
  } catch {
    navigate = (path) => {
      window.location.href = path;
    };
  }

  // Auth Mode: true = Sign In, false = Sign Up
  const [isLogin, setIsLogin] = useState(true);

  // Role Selection (Rider / Captain)
  const [role, setRole] = useState("rider");

  // Controlled Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  // UI States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0, scale: 0.96, y: 15 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.45, ease: "easeOut", staggerChildren: 0.08 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  };

  // Password Strength Calculator
  const getPasswordStrength = () => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 6) strength += 1;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) strength += 1;
    return strength;
  };

  const strength = getPasswordStrength();
  const strengthColors = ["bg-red-500", "bg-orange-500", "bg-yellow-400", "bg-emerald-400"];
  const strengthText = ["Weak", "Fair", "Good", "Strong"];

  // Auto-fill Demo Credentials
  const fillDemoCredentials = () => {
    setIsLogin(true);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError("");
    setSuccessMsg("Demo credentials fill ho gaye! Ab Sign In dabayein.");
    setTimeout(() => setSuccessMsg(""), 2500);
  };

  // 1-Click Demo Login
  const handleInstantDemoLogin = async () => {
    setError("");
    setIsLogin(true);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setIsLoading(true);

    setTimeout(() => {
      localStorage.setItem(
        "snabb_demo_user",
        JSON.stringify({
          email: DEMO_EMAIL,
          user_metadata: { full_name: "Demo Rider", role: "rider", name: "Demo Rider" },
        })
      );
      setIsLoading(false);
      setSuccessMsg("Demo account se login successful!");
      setTimeout(() => {
        navigate("/", { replace: true });
      }, 700);
    }, 900);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const cleanEmail = email.trim();
    const cleanName = name.trim();

    if (!cleanEmail || !password) {
      setError("Email aur password dono bharna zaroori hai.");
      return;
    }

    if (!isLogin) {
      if (!cleanName) {
        setError("Please apna Full Name enter karein.");
        return;
      }
      if (password.length < 6) {
        setError("Password kam se kam 6 characters ka hona chahiye.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Password aur Confirm Password match nahi kar rahe.");
        return;
      }
    }

    setIsLoading(true);

    try {
      // 1. Demo Account Shortcut (Even if Supabase env is not configured)
      if (cleanEmail.toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
        await new Promise((r) => setTimeout(r, 800));
        localStorage.setItem(
          "snabb_demo_user",
          JSON.stringify({
            email: DEMO_EMAIL,
            user_metadata: { full_name: "Demo Rider", role: "rider", name: "Demo Rider" },
          })
        );
        setSuccessMsg("Welcome back! Demo session active.");
        setTimeout(() => {
          navigate("/", { replace: true });
        }, 800);
        return;
      }

      // 2. Real Supabase Auth
      if (isLogin) {
        const { data, error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (authError) throw authError;
        if (!data.session || !data.user) {
          throw new Error("Login complete nahi hua. Dobara try karo.");
        }

        await ensureProfile(data.user, null, role);
      } else {
        const { data, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { name: cleanName, full_name: cleanName, role },
          },
        });
        if (authError) throw authError;

        if (data.user?.identities && data.user.identities.length === 0) {
          setError("Ye email pehle se registered hai. Sign In karo.");
          return;
        }

        if (data.session?.user) {
          await ensureProfile(data.session.user, cleanName, role);
        } else {
          setSuccessMsg(
            "Account ban gaya! Email verify karke Sign In karo."
          );
          return;
        }
      }

      setSuccessMsg(isLogin ? "Login successful! Redirecting..." : "Account created!");
      setTimeout(() => {
        navigate("/", { replace: true });
      }, 700);
    } catch (err) {
      setError(friendlyAuthError(err.message));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center bg-[#020617] text-white font-sans px-4 pt-28 pb-16 overflow-x-hidden">
      
      {/* FIXED BACKGROUND LAYER (Doesn't block scrolling) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Subtle Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:42px_42px]" />

        {/* Floating Glow Orbs */}
        <motion.div
          animate={{ y: [0, -30, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-600/25 rounded-full blur-[140px]"
        />
        <motion.div
          animate={{ y: [0, 35, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-cyan-500/20 rounded-full blur-[140px]"
        />
        <div className="absolute top-[35%] left-[45%] w-[30%] h-[30%] bg-purple-600/15 rounded-full blur-[110px]" />
      </div>

      {/* MAIN AUTH GLASS CARD */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#0a1120]/70 backdrop-blur-[40px] border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.65)] z-10 overflow-hidden"
      >
        {/* Top Glass Reflection */}
        <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-white/10 to-transparent pointer-events-none rounded-t-3xl" />
        
        {/* Corner Tech Borders */}
        <div className="absolute top-0 left-0 w-14 h-14 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-14 h-14 border-b-2 border-r-2 border-cyan-400/40 rounded-br-3xl pointer-events-none" />

        {/* Top Security Pill */}
        <motion.div variants={itemVariants} className="flex justify-center mb-5 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-[11px] font-semibold text-cyan-300">
            <ShieldCheck size={13} /> 256-Bit Encrypted Secure Auth
          </span>
        </motion.div>

        {/* Mode Toggle Switch */}
        <motion.div variants={itemVariants} className="flex justify-center mb-6 relative z-10">
          <div className="flex bg-black/50 backdrop-blur-md p-1 rounded-full border border-white/10 relative w-full max-w-[260px]">
            <motion.div
              className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full shadow-md"
              animate={{ left: isLogin ? "4px" : "calc(50%)" }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
            />
            <button
              type="button"
              onClick={() => { setIsLogin(true); setError(""); setSuccessMsg(""); }}
              className={`relative z-10 flex-1 py-2 text-xs sm:text-sm font-bold transition-colors ${
                isLogin ? "text-[#050a14]" : "text-gray-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setIsLogin(false); setError(""); setSuccessMsg(""); }}
              className={`relative z-10 flex-1 py-2 text-xs sm:text-sm font-bold transition-colors ${
                !isLogin ? "text-[#050a14]" : "text-gray-400 hover:text-white"
              }`}
            >
              Sign Up
            </button>
          </div>
        </motion.div>

        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-6 relative z-10">
          <h2 className="text-3xl font-black text-white mb-1.5 tracking-tight">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-gray-400 text-xs sm:text-sm">
            {isLogin
              ? "Sign in to book rides, track captains & manage trips."
              : "Join Snabb today for fast, safe & affordable rides."}
          </p>
        </motion.div>

        {/* DEMO CREDENTIALS BOX */}
        <motion.div
          variants={itemVariants}
          className="mb-5 p-3 rounded-2xl bg-cyan-500/10 border border-cyan-400/25 relative z-10"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1">
              <Sparkles size={13} /> Default Demo Login ID
            </span>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-cyan-400/20 hover:bg-cyan-400/30 text-cyan-200 transition-colors"
            >
              Auto-Fill
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-gray-200 bg-black/40 px-3 py-2 rounded-xl border border-white/5">
            <div>
              <p><span className="text-gray-500">Email:</span> {DEMO_EMAIL}</p>
              <p><span className="text-gray-500">Pass:</span> {DEMO_PASSWORD}</p>
            </div>
            <button
              type="button"
              onClick={handleInstantDemoLogin}
              className="bg-white text-black text-[11px] font-bold px-3 py-1.5 rounded-lg hover:bg-gray-200 transition-colors"
            >
              1-Click Login
            </button>
          </div>
        </motion.div>

        {/* Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 16 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="text-red-400 text-xs text-center bg-red-500/10 border border-red-500/30 py-2.5 px-3 rounded-xl"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success Banner */}
        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 16 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="text-emerald-400 text-xs text-center bg-emerald-500/10 border border-emerald-500/30 py-2.5 px-3 rounded-xl flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={15} /> {successMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <form className="space-y-4 relative z-10" onSubmit={handleSubmit}>
          
          {/* Role Selector (Rider / Captain) */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setRole("rider")}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                role === "rider"
                  ? "bg-cyan-500/15 border-cyan-400 text-cyan-300"
                  : "bg-black/30 border-white/10 text-gray-400 hover:text-white"
              }`}
            >
              <Bike size={15} /> Rider / Passenger
            </button>
            <button
              type="button"
              onClick={() => setRole("captain")}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                role === "captain"
                  ? "bg-cyan-500/15 border-cyan-400 text-cyan-300"
                  : "bg-black/30 border-white/10 text-gray-400 hover:text-white"
              }`}
            >
              <CarFront size={15} /> Captain / Driver
            </button>
          </motion.div>

          {/* Full Name (Sign Up Only) */}
          <AnimatePresence mode="popLayout">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">
                  Full Name
                </label>
                <div className="relative group">
                  <User
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cyan-400 transition-colors"
                    size={18}
                  />
                  <input
                    type="text"
                    placeholder="e.g. Parth Gupta"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/50 transition-all"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Email Address */}
          <motion.div variants={itemVariants}>
            <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">
              Email Address
            </label>
            <div className="relative group">
              <Mail
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cyan-400 transition-colors"
                size={18}
              />
              <input
                type="email"
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/50 transition-all"
              />
            </div>
          </motion.div>

          {/* Password & Confirm Password */}
          <motion.div
            variants={itemVariants}
            className={`grid ${
              !isLogin ? "grid-cols-1 sm:grid-cols-2 gap-3.5" : "grid-cols-1"
            }`}
          >
            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-1.5 ml-1">
                <label className="text-gray-200 text-xs font-medium">Password</label>
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => alert("Demo account use karein ya Supabase reset password flow connect karein.")}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative group">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cyan-400 transition-colors"
                  size={16}
                />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-9 ${
                    showPassword ? "pr-9" : "pr-16"
                  } text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/50 transition-all`}
                />
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-cyan-400 transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Confirm Password (Sign Up Only) */}
            <AnimatePresence mode="popLayout">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                >
                  <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <Lock
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cyan-400 transition-colors"
                      size={16}
                    />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-9 pr-9 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/50 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400 transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Password Strength Meter (Sign Up) */}
          <AnimatePresence>
            {!isLogin && password && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 px-1"
              >
                <div className="flex gap-1 flex-1">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                        strength >= level ? strengthColors[strength - 1] : "bg-white/10"
                      }`}
                    />
                  ))}
                </div>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    strength >= 3 ? "text-emerald-400" : "text-gray-400"
                  }`}
                >
                  {strengthText[strength - 1] || ""}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Remember Me / Terms Checkbox */}
          <motion.div variants={itemVariants} className="flex items-center justify-between mt-2">
            <label className="flex items-center cursor-pointer group">
              <div className="relative flex items-center justify-center w-4 h-4 rounded border border-cyan-400/50 bg-cyan-400/10 group-hover:bg-cyan-400/20 transition-colors">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="absolute opacity-0 w-full h-full cursor-pointer peer"
                />
                <svg
                  className="w-3 h-3 text-cyan-400 opacity-0 peer-checked:opacity-100 transition-opacity"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="ml-2 text-xs text-gray-300 group-hover:text-white transition-colors">
                {isLogin ? "Keep me signed in" : "I agree to Terms & Privacy Policy"}
              </span>
            </label>

            <span className="text-[11px] text-gray-500 flex items-center gap-1">
              <KeyRound size={11} /> OTP Ready
            </span>
          </motion.div>

          {/* Submit Button */}
          <motion.div variants={itemVariants} className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full relative group bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] font-bold py-3.5 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_25px_rgba(34,211,238,0.45)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin relative z-10" />
              ) : (
                <>
                  <span className="relative z-10">
                    {isLogin ? "Sign In to Snabb" : "Create My Account"}
                  </span>
                  <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                </>
              )}
              <div className="absolute inset-0 bg-white/30 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
            </button>
          </motion.div>
        </form>

        {/* Divider */}
        <motion.div variants={itemVariants} className="mt-6 flex items-center gap-3 relative z-10">
          <div className="h-px bg-white/10 flex-1" />
          <span className="text-gray-400 text-[10px] uppercase tracking-wider font-medium">
            Or continue with
          </span>
          <div className="h-px bg-white/10 flex-1" />
        </motion.div>

        {/* Social Logins */}
        <motion.div variants={itemVariants} className="mt-4 grid grid-cols-2 gap-3 relative z-10">
          <button
            type="button"
            onClick={handleInstantDemoLogin}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-xs sm:text-sm text-white backdrop-blur-md"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            </svg>
            Google Demo
          </button>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-xs sm:text-sm text-white backdrop-blur-md"
          >
            <Sparkles size={15} className="text-cyan-400" />
            Fill Demo ID
          </button>
        </motion.div>

        {/* Footer Toggle */}
        <motion.p variants={itemVariants} className="text-center mt-6 text-xs sm:text-sm text-gray-300 relative z-10">
          {isLogin ? "New to Snabb? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => { setIsLogin(!isLogin); setError(""); setSuccessMsg(""); }}
            className="text-cyan-400 font-semibold hover:text-cyan-300 hover:underline transition-all"
          >
            {isLogin ? "Create an account" : "Sign In instead"}
          </button>
        </motion.p>

      </motion.div>
    </div>
  );
};

export default Login;

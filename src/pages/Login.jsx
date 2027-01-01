
"use client";

import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  User, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2,
  ShieldCheck, Sparkles, CheckCircle2, KeyRound, Bike,
  CarFront, ArrowLeft
} from "lucide-react";

const friendlyAuthError = (message = "") => {
  const text = message.toLowerCase();

  if (text.includes("invalid login credentials"))
    return "Email ya password galat hai.";

  if (text.includes("user already registered"))
    return "Ye email pehle se registered hai. Sign In karo.";

  if (text.includes("email not confirmed"))
    return "Apna email verify karke Sign In karo.";

  if (text.includes("rate limit") || text.includes("too many"))
    return "Bahut attempts ho gaye. Thodi der baad try karo.";

  return message || "Kuch galat ho gaya. Dobara try karo.";
};

const ensureProfile = async (user, name, role = "rider") => {
  if (!user?.id) throw new Error("Authenticated user nahi mila.");

  const { data: existing, error: selectError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (selectError) throw selectError;
  if (existing) return;

  const { error: insertError } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      name:
        name ||
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        null,
      role,
    });

  if (insertError && insertError.code !== "23505") {
    throw insertError;
  }
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, signUp } = useAuth();

  const redirectPath = location.state?.from?.pathname || "/rider";

  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [isResetPassword, setIsResetPassword] = useState(false);

  const [role, setRole] = useState("rider");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showDemo, setShowDemo] = useState(false);

  // Detect Supabase password recovery link
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsResetPassword(true);
        setIsForgotPassword(false);
        setIsLogin(false);
        setError("");
        setSuccessMsg("Reset link verified. Ab naya password set karo.");
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0, scale: 0.96, y: 15 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.45,
        ease: "easeOut",
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  };

  const getPasswordStrength = () => {
    if (!password) return 0;

    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password))
      strength++;

    return strength;
  };

  const strength = getPasswordStrength();
  const strengthColors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-yellow-400",
    "bg-emerald-400",
  ];
  const strengthText = ["Weak", "Fair", "Good", "Strong"];

  const clearMessages = () => {
    setError("");
    setSuccessMsg("");
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    clearMessages();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Pehle apni registered email enter karo.");
      return;
    }

    setIsLoading(true);

    try {
      const { error: resetError } =
        await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/login`,
        });

      if (resetError) throw resetError;

      setSuccessMsg(
        "Agar is email par account registered hai, toh password reset link email par bhej diya gaya hai. Inbox aur Spam folder check karo."
      );
    } catch (err) {
      setError(friendlyAuthError(err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearMessages();

    if (password.length < 6) {
      setError("Password kam se kam 6 characters ka hona chahiye.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password aur Confirm Password match nahi kar rahe.");
      return;
    }

    setIsLoading(true);

    try {
      const { data, error: updateError } =
        await supabase.auth.updateUser({
          password,
        });

      if (updateError) throw updateError;
      if (!data?.user) {
        throw new Error("Password update verify nahi ho paya.");
      }

      setPassword("");
      setConfirmPassword("");
      setIsResetPassword(false);
      setIsForgotPassword(false);
      setIsLogin(true);

      setSuccessMsg(
        "Password successfully update ho gaya. Ab naye password se Sign In karo."
      );

      await supabase.auth.signOut();
    } catch (err) {
      setError(friendlyAuthError(err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearMessages();

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (!isResetPassword && (!cleanEmail || !password)) {
      setError("Email aur password dono bharna zaroori hai.");
      return;
    }

    if (!isLogin && !isResetPassword) {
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
      if (isLogin) {
        const { data, error: authError } =
          await signIn(cleanEmail, password);

        if (authError) throw authError;

        if (!data?.session || !data?.user) {
          throw new Error(
            "Supabase session create nahi hua. Dobara try karo."
          );
        }

        const selectedRole = data.user.user_metadata?.role;

        if (selectedRole && selectedRole !== role) {
          await supabase.auth.signOut();
          throw new Error(
            `Ye account ${selectedRole} role ke liye registered hai.`
          );
        }

        await ensureProfile(data.user, null, role);

        setSuccessMsg("Login successful! Redirecting...");

        setTimeout(() => {
          navigate(redirectPath, { replace: true });
        }, 700);
      } else {
        const { data, error: authError } = await signUp(
          cleanEmail,
          password,
          cleanName,
          role
        );

        if (authError) throw authError;

        if (
          data.user?.identities &&
          data.user.identities.length === 0
        ) {
          throw new Error(
            "Ye email pehle se registered hai. Sign In karo."
          );
        }

        if (data.session?.user) {
          await ensureProfile(data.session.user, cleanName, role);

          setSuccessMsg("Account created successfully!");

          setTimeout(() => {
            navigate("/rider", { replace: true });
          }, 700);
        } else {
          setSuccessMsg(
            "Account ban gaya! Email verify karke Sign In karo."
          );
        }
      }
    } catch (err) {
      setError(friendlyAuthError(err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setShowDemo(true);
    clearMessages();
    setSuccessMsg(
      "Demo Preview mode selected. Isme database login nahi hoga."
    );
  };

  const handleDemoPreview = () => {
    clearMessages();
    setSuccessMsg(
      "Demo Preview sirf UI dekhne ke liye hai. Authenticated booking available nahi hai."
    );
  };

  const goBackToLogin = () => {
    setIsForgotPassword(false);
    setIsResetPassword(false);
    setIsLogin(true);
    setPassword("");
    setConfirmPassword("");
    clearMessages();
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center bg-[#020617] text-white font-sans px-4 pt-28 pb-16 overflow-x-hidden">
      <style>{`
        html, body, #root, main {
          background-color: #050a14 !important;
          color: #ffffff;
          scroll-behavior: smooth;
          margin: 0;
          padding: 0;
        }
      `}</style>

      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:42px_42px]" />

        <motion.div
          animate={{ y: [0, -30, 0], scale: [1, 1.08, 1] }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] bg-blue-600/25 rounded-full blur-[140px]"
        />

        <motion.div
          animate={{ y: [0, 35, 0], scale: [1, 1.15, 1] }}
          transition={{
            duration: 11,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-cyan-500/20 rounded-full blur-[140px]"
        />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#0a1120]/70 backdrop-blur-[40px] border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.65)] z-10 overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-white/10 to-transparent pointer-events-none rounded-t-3xl" />
        <div className="absolute top-0 left-0 w-14 h-14 border-t-2 border-l-2 border-cyan-400/40 rounded-tl-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-14 h-14 border-b-2 border-r-2 border-cyan-400/40 rounded-br-3xl pointer-events-none" />

        <motion.div
          variants={itemVariants}
          className="flex justify-center mb-5 relative z-10"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/20 text-[11px] font-semibold text-cyan-300">
            <ShieldCheck size={13} />
            Secure Supabase Authentication
          </span>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="text-center mb-6 relative z-10"
        >
          <h2 className="text-3xl font-black text-white mb-1.5 tracking-tight">
            {isResetPassword
              ? "Create New Password"
              : isForgotPassword
              ? "Forgot Password?"
              : isLogin
              ? "Welcome Back"
              : "Create Account"}
          </h2>

          <p className="text-gray-400 text-xs sm:text-sm">
            {isResetPassword
              ? "Apne account ke liye naya password set karo."
              : isForgotPassword
              ? "Registered email enter karo. Hum reset link bhejenge."
              : isLogin
              ? "Sign in to access your Snabb prototype account."
              : "Create your Snabb prototype account."}
          </p>
        </motion.div>

        {!isForgotPassword && !isResetPassword && (
          <>
            <motion.div
              variants={itemVariants}
              className="flex justify-center mb-6 relative z-10"
            >
              <div className="flex bg-black/50 backdrop-blur-md p-1 rounded-full border border-white/10 relative w-full max-w-[260px]">
                <motion.div
                  className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full shadow-md"
                  animate={{ left: isLogin ? "4px" : "calc(50%)" }}
                  transition={{
                    type: "spring",
                    stiffness: 320,
                    damping: 28,
                  }}
                />

                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(true);
                    clearMessages();
                  }}
                  className={`relative z-10 flex-1 py-2 text-xs sm:text-sm font-bold ${
                    isLogin
                      ? "text-[#050a14]"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Sign In
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsLogin(false);
                    clearMessages();
                  }}
                  className={`relative z-10 flex-1 py-2 text-xs sm:text-sm font-bold ${
                    !isLogin
                      ? "text-[#050a14]"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="mb-5 p-3 rounded-2xl bg-cyan-500/10 border border-cyan-400/25 relative z-10"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                  <Sparkles size={13} /> Demo Preview
                </span>

                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-cyan-400/20 hover:bg-cyan-400/30 text-cyan-200"
                >
                  Preview Info
                </button>
              </div>

              <p className="text-xs text-gray-300 mt-2">
                Demo preview sirf UI experience ke liye hai. Database
                actions ke liye actual Supabase account se sign in karein.
              </p>

              {showDemo && (
                <button
                  type="button"
                  onClick={handleDemoPreview}
                  className="mt-3 w-full bg-white text-black text-xs font-bold px-3 py-2 rounded-lg hover:bg-gray-200"
                >
                  Demo Preview Info
                </button>
              )}
            </motion.div>
          </>
        )}

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{
                opacity: 1,
                height: "auto",
                marginBottom: 16,
              }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="text-red-400 text-xs text-center bg-red-500/10 border border-red-500/30 py-2.5 px-3 rounded-xl"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{
                opacity: 1,
                height: "auto",
                marginBottom: 16,
              }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="text-emerald-400 text-xs text-center bg-emerald-500/10 border border-emerald-500/30 py-2.5 px-3 rounded-xl flex items-center justify-center gap-2"
            >
              <CheckCircle2 size={15} />
              {successMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <form
          className="space-y-4 relative z-10"
          onSubmit={
            isForgotPassword
              ? handleForgotPassword
              : isResetPassword
              ? handleResetPassword
              : handleSubmit
          }
        >
          {!isForgotPassword && !isResetPassword && (
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-2 gap-2.5"
            >
              <button
                type="button"
                onClick={() => setRole("rider")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                  role === "rider"
                    ? "bg-cyan-500/15 border-cyan-400 text-cyan-300"
                    : "bg-black/30 border-white/10 text-gray-400 hover:text-white"
                }`}
              >
                <Bike size={15} /> Rider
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
                <CarFront size={15} /> Captain
              </button>
            </motion.div>
          )}

          {!isLogin && !isForgotPassword && !isResetPassword && (
            <motion.div variants={itemVariants}>
              <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">
                Full Name
              </label>

              <div className="relative">
                <User
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60"
                />
              </div>
            </motion.div>
          )}

          {!isResetPassword && (
            <motion.div variants={itemVariants}>
              <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60"
                />
              </div>
            </motion.div>
          )}

          {!isForgotPassword && (
            <>
              <motion.div variants={itemVariants}>
                <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">
                  {isResetPassword ? "New Password" : "Password"}
                </label>

                <div className="relative">
                  <Lock
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    size={16}
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder={
                      isResetPassword
                        ? "Enter new password"
                        : "Enter password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-9 pr-10 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400"
                  >
                    {showPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>
              </motion.div>

              <motion.div variants={itemVariants}>
                {(!isLogin || isResetPassword) && (
                  <>
                    <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">
                      Confirm Password
                    </label>

                    <div className="relative">
                      <Lock
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        size={16}
                      />

                      <input
                        type={
                          showConfirmPassword ? "text" : "password"
                        }
                        placeholder="Confirm password"
                        value={confirmPassword}
                        onChange={(e) =>
                          setConfirmPassword(e.target.value)
                        }
                        required
                        className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-9 pr-10 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/60"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400"
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </>
          )}

          {isLogin && !isForgotPassword && !isResetPassword && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setIsForgotPassword(true);
                }}
                className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <motion.div variants={itemVariants} className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full relative group bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] font-bold py-3.5 rounded-xl overflow-hidden hover:shadow-[0_0_25px_rgba(34,211,238,0.45)] flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isLoading ? (
                <Loader2
                  size={20}
                  className="animate-spin relative z-10"
                />
              ) : (
                <>
                  <span className="relative z-10">
                    {isForgotPassword
                      ? "Send Reset Link"
                      : isResetPassword
                      ? "Update Password"
                      : isLogin
                      ? "Sign In to Snabb"
                      : "Create My Account"}
                  </span>
                  <ArrowRight
                    size={18}
                    className="relative z-10 group-hover:translate-x-1 transition-transform"
                  />
                </>
              )}

              <div className="absolute inset-0 bg-white/30 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </button>
          </motion.div>
        </form>

        {(isForgotPassword || isResetPassword) && (
          <button
            type="button"
            onClick={goBackToLogin}
            className="mt-5 w-full flex items-center justify-center gap-2 text-sm text-cyan-400 hover:text-cyan-300"
          >
            <ArrowLeft size={16} />
            Back to Sign In
          </button>
        )}

        {!isForgotPassword && !isResetPassword && (
          <>
            <motion.div
              variants={itemVariants}
              className="mt-6 flex items-center gap-3 relative z-10"
            >
              <div className="h-px bg-white/10 flex-1" />
              <span className="text-gray-400 text-[10px] uppercase tracking-wider font-medium">
                Or
              </span>
              <div className="h-px bg-white/10 flex-1" />
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="mt-4 relative z-10"
            >
              <button
                type="button"
                onClick={handleDemoPreview}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs sm:text-sm text-white"
              >
                <Sparkles size={15} className="text-cyan-400" />
                Open Demo Preview Info
              </button>
            </motion.div>

            <motion.p
              variants={itemVariants}
              className="text-center mt-6 text-xs sm:text-sm text-gray-300 relative z-10"
            >
              {isLogin ? "New to Snabb? " : "Already have an account? "}

              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  clearMessages();
                }}
                className="text-cyan-400 font-semibold hover:text-cyan-300 hover:underline"
              >
                {isLogin ? "Create an account" : "Sign In instead"}
              </button>
            </motion.p>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default Login;

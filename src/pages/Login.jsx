import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';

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
  return message || "Kuch galat ho gaya. Dobara try karo.";
};

const ensureProfile = async (user, name) => {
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
    role: "rider",
  });

  // Race condition / trigger se pehle hi row ban gaya ho to duplicate ignore karo.
  if (insertError && insertError.code !== "23505") throw insertError;
};

const Login = () => {
  const navigate = useNavigate();
  // Mode State: true for Login, false for Sign Up
  const [isLogin, setIsLogin] = useState(true);
  
  // Input States
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Animation Variants
  const containerVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { duration: 0.5, ease: "easeOut", staggerChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  // Password Strength Logic
  const getPasswordStrength = () => {
    if (!password) return 0;
    let strength = 0;
    if (password.length > 5) strength += 1;
    if (password.length > 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) strength += 1;
    return strength; // Max 4
  };

  const strength = getPasswordStrength();
  const strengthColors = ["bg-red-500", "bg-orange-500", "bg-yellow-400", "bg-green-500"];
  const strengthText = ["Weak", "Fair", "Good", "Strong"];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = e.target.email.value.trim();
    const password = e.target.password.value;
    const name = e.target.name?.value?.trim();

    if (!email || !password) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!isLogin && (!name || password !== e.target.confirmPassword.value)) {
      setError("Full name bharo aur passwords match karo.");
      return;
    }

    setIsLoading(true);

    try {
      if (isLogin) {
        // REAL SIGN IN
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (!data.session || !data.user) {
          throw new Error("Login complete nahi hua. Dobara try karo.");
        }

        // Session available hai, ab RLS-safe profile ensure karo.
        await ensureProfile(data.user, null);
      } else {
        // REAL SIGN UP
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name, full_name: name },
          },
        });
        if (error) throw error;

        // Duplicate signup: Supabase kabhi-kabhi user return karta hai with empty identities.
        if (data.user?.identities && data.user.identities.length === 0) {
          setError("Ye email pehle se registered hai. Sign In karo.");
          return;
        }

        // Email confirmation ON ho to session nahi milta.
        // Tab unauthenticated profile insert mat karo (RLS block karega).
        if (data.session?.user) {
          await ensureProfile(data.session.user, name);
        } else {
          setError(
            "Account ban gaya! Email verify karke Sign In karo. Profile pehle login ke baad banega."
          );
          return;
        }
      }

      navigate("/", { replace: true });
    } catch (err) {
      setError(friendlyAuthError(err.message));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#020617] relative overflow-hidden px-4 font-sans">
      
      {/* Animated Floating Background Orbs */}
      <motion.div 
        animate={{ y: [0, -30, 0], scale: [1, 1.1, 1] }} 
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/30 rounded-full blur-[130px] pointer-events-none"
      ></motion.div>
      <motion.div 
        animate={{ y: [0, 40, 0], scale: [1, 1.2, 1] }} 
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/20 rounded-full blur-[130px] pointer-events-none"
      ></motion.div>
      <div className="absolute top-[30%] left-[40%] w-[30%] h-[30%] bg-purple-600/20 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Main Glass Card */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative w-full max-w-md p-8 rounded-3xl bg-white/[0.03] backdrop-blur-[40px] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] z-10 overflow-hidden"
      >
        {/* Top Glass Reflection/Glare Effect */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-white/10 to-transparent pointer-events-none rounded-t-3xl"></div>
        
        {/* Decorative Corner Borders */}
        <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-white/30 rounded-tl-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-white/30 rounded-br-3xl pointer-events-none"></div>

        {/* High-Tech Toggle Switch */}
        <motion.div variants={itemVariants} className="flex justify-center mb-8 relative z-10">
          <div className="flex bg-black/40 backdrop-blur-md p-1 rounded-full border border-white/10 relative">
            {/* Animated Slider */}
            <motion.div 
              className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"
              animate={{ left: isLogin ? "4px" : "calc(50%)" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />
            <button 
              onClick={() => { setIsLogin(true); setError(""); }}
              className={`relative z-10 px-6 py-2 text-sm font-bold transition-colors ${isLogin ? "text-[#0a1120]" : "text-gray-400 hover:text-white"}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => { setIsLogin(false); setError(""); }}
              className={`relative z-10 px-6 py-2 text-sm font-bold transition-colors ${!isLogin ? "text-[#0a1120]" : "text-gray-400 hover:text-white"}`}
            >
              Sign Up
            </button>
          </div>
        </motion.div>

        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-6 relative z-10">
          <h2 className="text-3xl font-bold text-white mb-2 tracking-wide drop-shadow-md">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-gray-300/80 text-sm">
            {isLogin ? "Enter your details to access your workspace" : "Join us today to book your rides securely"}
          </p>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }} 
              animate={{ opacity: 1, height: "auto" }} 
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 text-red-400 text-xs text-center bg-red-400/10 border border-red-400/20 py-2 rounded-lg"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <form className="space-y-4 relative z-10" onSubmit={handleSubmit}>
          
          {/* Full Name (Only for Sign Up) */}
          <AnimatePresence mode="popLayout">
            {!isLogin && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: 20 }}
                variants={itemVariants}
              >
                <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cyan-400 transition-colors" size={18} />
                  <input 
                    name="name"
                    type="text" 
                    placeholder="Alex Johnson" 
                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/50 focus:bg-black/30 transition-all duration-300 backdrop-blur-md"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Email Address */}
          <motion.div variants={itemVariants}>
            <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cyan-400 transition-colors" size={18} />
              <input 
                name="email"
                type="email" 
                placeholder="name@domain.com" 
                className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/50 focus:bg-black/30 transition-all duration-300 backdrop-blur-md"
              />
            </div>
          </motion.div>

          {/* Passwords (Grid) */}
          <motion.div variants={itemVariants} className={`grid ${!isLogin ? 'grid-cols-1 md:grid-cols-2 gap-4' : 'grid-cols-1'}`}>
            {/* Password */}
            <div>
              <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">Password</label>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cyan-400 transition-colors" size={16} />
                <input 
                  name="password"
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-9 pr-10 text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/50 focus:bg-black/30 transition-all duration-300 backdrop-blur-md"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyan-400 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm Password (Only for Sign Up) */}
            <AnimatePresence mode="popLayout">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: 20 }}
                >
                  <label className="block text-gray-200 text-xs font-medium mb-1.5 ml-1">Confirm</label>
                  <div className="relative group">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-cyan-400 transition-colors" size={16} />
                    <input 
                      name="confirmPassword"
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-9 pr-10 text-white placeholder:text-gray-500 focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/50 focus:bg-black/30 transition-all duration-300 backdrop-blur-md"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Password Strength Meter (Only for Sign Up) */}
          <AnimatePresence>
            {!isLogin && password && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: "auto" }} 
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 mt-2 px-1"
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
                <span className={`text-[10px] font-bold uppercase tracking-wider ${strength >= 3 ? "text-green-400" : "text-gray-400"}`}>
                  {strengthText[strength - 1] || ""}
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Checkbox */}
          <motion.div variants={itemVariants} className="flex items-center mt-2">
            <label className="flex items-center cursor-pointer group">
              <div className="relative flex items-center justify-center w-4 h-4 rounded border border-cyan-400/50 bg-cyan-400/10 group-hover:bg-cyan-400/20 transition-colors backdrop-blur-sm">
                <input type="checkbox" required className="absolute opacity-0 w-full h-full cursor-pointer peer" />
                <svg className="w-3 h-3 text-cyan-400 opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="ml-2 text-xs text-gray-300 group-hover:text-white transition-colors">
                I agree to the Terms & Privacy Policy
              </span>
            </label>
          </motion.div>

          {/* Submit Button */}
          <motion.div variants={itemVariants} className="pt-2">
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full relative group bg-gradient-to-r from-cyan-400 to-blue-500 text-[#0a1120] font-bold py-3.5 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_25px_rgba(34,211,238,0.5)] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin relative z-10" />
              ) : (
                <>
                  <span className="relative z-10">{isLogin ? "Sign In" : "Create Account"}</span>
                  <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                </>
              )}
              {/* Button Shine Effect */}
              <div className="absolute inset-0 bg-white/30 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
            </button>
          </motion.div>
        </form>

        {/* Divider */}
        <motion.div variants={itemVariants} className="mt-6 flex items-center gap-3 relative z-10">
          <div className="h-px bg-white/10 flex-1"></div>
          <span className="text-gray-400 text-[10px] uppercase tracking-wider font-medium">Or continue with</span>
          <div className="h-px bg-white/10 flex-1"></div>
        </motion.div>

        {/* Social Logins */}
        <motion.div variants={itemVariants} className="mt-5 grid grid-cols-2 gap-3 relative z-10">
          <button type="button" className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-sm text-white backdrop-blur-md">
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Google
          </button>
          <button type="button" className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-sm text-white backdrop-blur-md">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
            Apple
          </button>
        </motion.div>

        {/* Footer Toggle Link */}
        <motion.p variants={itemVariants} className="text-center mt-6 text-sm text-gray-300 relative z-10">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(""); }}
            className="text-cyan-400 font-semibold hover:text-cyan-300 hover:underline transition-all"
          >
            {isLogin ? "Sign Up" : "Sign In"}
          </button>
        </motion.p>

      </motion.div>
    </div>
  );
};

export default Login;
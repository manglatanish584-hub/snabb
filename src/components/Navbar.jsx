<<<<<<< HEAD
"use client";
=======
>>>>>>> 4223fbd (0703)

import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, CarFront, Bell, LogOut, User, ShieldCheck,
  MapPin, Clock, Sparkles, ChevronDown, Navigation, Zap, Tag
} from "lucide-react";
import { supabase } from "../lib/supabase";

export default function Navbar({ isLoginPage }) {
  const [isOpen, setIsOpen] = useState(false);
<<<<<<< HEAD
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [user, setUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
=======
  const [user, setUser] = useState(null);
>>>>>>> 4223fbd (0703)

  const location = useLocation();
  const navigate = useNavigate();

<<<<<<< HEAD
  // 1. Auth State (Supabase + Demo Fallback)
  useEffect(() => {
    const checkDemo = () => {
      try {
        const demo = localStorage.getItem("snabb_demo_user");
        return demo ? JSON.parse(demo) : null;
      } catch {
        return null;
      }
    };

    supabase?.auth?.getSession().then(({ data }) => {
      const sbUser = data?.session?.user ?? null;
      setUser(sbUser || checkDemo());
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? checkDemo());
    });

    return () => authListener?.subscription?.unsubscribe();
  }, []);

  // 2. Scroll Progress & Shrink Effect
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
      setScrollProgress(progress);
      setScrolled(window.scrollY > 25);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 3. Hash Scroll Support (/#about)
  useEffect(() => {
    if (location.hash === "#about") {
      setTimeout(() => {
        document.getElementById("about")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 250);
    }
  }, [location]);

  // Close dropdowns on outside/route change
  useEffect(() => {
    setProfileOpen(false);
    setNotifOpen(false);
    setIsOpen(false);
  }, [location.pathname]);

=======
  useEffect(() => {
    let mounted = true;

    const getSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error("Session error:", error.message);
        return;
      }

      setUser(data.session?.user ?? null);
    };

    getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

>>>>>>> 4223fbd (0703)
  const links = [
    { name: "Home", path: "/" },
    { name: "My Rides", path: "/my-rides" },
    { name: "Driver", path: "/driver" },
    { name: "Services", path: "/services" },
    { name: "About", path: "/#about", isScroll: true },
  ];

  const handleAboutClick = () => {
    setIsOpen(false);
<<<<<<< HEAD
=======

>>>>>>> 4223fbd (0703)
    if (location.pathname !== "/") {
      navigate("/#about");
      return;
    }
<<<<<<< HEAD
=======

>>>>>>> 4223fbd (0703)
    document.getElementById("about")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleLogout = async () => {
    try {
<<<<<<< HEAD
      localStorage.removeItem("snabb_demo_user");
      const { error } = await supabase.auth.signOut();
      if (error && !localStorage.getItem("snabb_demo_user")) {
        // ignore if demo
      }
      setIsOpen(false);
      setProfileOpen(false);
      setUser(null);
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout error:", error.message);
    }
  };

  // User Display Info
  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Rider";
  const userInitial = userName.charAt(0).toUpperCase();
  const userRole = user?.user_metadata?.role || "rider";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      {/* Main Floating Glass Navbar */}
      <motion.nav
        initial={{ y: -70, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className={`pointer-events-auto relative w-full max-w-6xl mx-auto rounded-2xl transition-all duration-300 overflow-hidden ${
          scrolled
            ? "bg-[#070d19]/85 backdrop-blur-[32px] border border-cyan-400/20 shadow-[0_12px_40px_rgba(0,0,0,0.65),0_0_20px_rgba(34,211,238,0.08)] py-2.5 px-4 sm:px-6"
            : "bg-[#0a1120]/65 backdrop-blur-[24px] border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4)] py-3.5 px-4 sm:px-6"
        }`}
      >
        {/* Top Glass Reflection Glare */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent pointer-events-none" />

        {/* Ambient Corner Glow */}
        <div className="absolute -top-10 left-1/4 w-40 h-20 bg-cyan-500/10 blur-2xl rounded-full pointer-events-none" />
=======
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setIsOpen(false);
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout error:", error.message);
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <div
      className={`fixed z-50 flex ${
        isLoginPage
          ? "top-0 left-0 bottom-0 w-64 px-4 py-4"
          : "top-0 left-0 right-0 w-full justify-center px-4 pt-4"
      }`}
    >
      <nav
        className={`w-full bg-white/[0.03] backdrop-blur-[40px] border border-white/10 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] px-6 py-3 flex relative overflow-hidden ${
          isLoginPage
            ? "h-full flex-col items-start justify-start gap-8"
            : "max-w-5xl items-center justify-between"
        }`}
      >
        {/* Top Glare */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-black text-white tracking-tighter z-10"
          onClick={() => setIsOpen(false)}
        >
          Snabb<span className="text-cyan-400">.</span>
        </Link>

        {/* Desktop Links */}
        <div
          className={`hidden md:flex items-center gap-8 z-10 ${
            isLoginPage
              ? "flex-col items-start gap-5 w-full"
              : ""
          }`}
        >
          {links.map((link) =>
            link.name === "About" ? (
              <button
                key={link.name}
                onClick={handleAboutClick}
                className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
              >
                {link.name}
              </button>
            ) : (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`text-sm font-medium transition-colors ${
                  location.pathname === link.path
                    ? "text-cyan-400"
                    : "text-gray-300 hover:text-white"
                }`}
              >
                {link.name}
              </Link>
            )
          )}
        </div>

        {/* Right Actions */}
        <div
          className={`hidden md:flex items-center gap-4 z-10 ${
            isLoginPage
              ? "flex-col items-start w-full"
              : ""
          }`}
        >
          {user ? (
            <button
              onClick={handleLogout}
              className="text-sm font-medium text-gray-300 hover:text-red-400 transition-colors"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              Log in
            </Link>
          )}
>>>>>>> 4223fbd (0703)

        {/* Navbar Row */}
        <div className="flex items-center justify-between gap-3 relative z-10">
          
          {/* LEFT: Brand Logo */}
          <Link
<<<<<<< HEAD
            to="/"
=======
            to="/book"
            className="bg-white text-black px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-gray-200 transition-colors"
          >
            <CarFront size={16} />
            Book Ride
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden text-white z-10"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="absolute top-24 left-4 right-4 bg-[#0a1120]/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 md:hidden flex flex-col gap-2">
          {links.map((link) =>
            link.name === "About" ? (
              <button
                key={link.name}
                onClick={handleAboutClick}
                className="text-left px-4 py-3 rounded-xl text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
              >
                {link.name}
              </button>
            ) : (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`px-4 py-3 rounded-xl text-sm transition-colors ${
                  location.pathname === link.path
                    ? "text-cyan-400 bg-white/5"
                    : "text-gray-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {link.name}
              </Link>
            )
          )}

          {user ? (
            <button
              onClick={handleLogout}
              className="text-left px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-white/5 transition-colors"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="px-4 py-3 rounded-xl text-sm text-cyan-400 hover:bg-white/5 transition-colors"
            >
              Log in
            </Link>
          )}

          <Link
            to="/book"
>>>>>>> 4223fbd (0703)
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-[#050a14] font-black shadow-[0_0_15px_rgba(34,211,238,0.4)] group-hover:scale-105 transition-transform">
              <Zap size={19} strokeWidth={2.8} />
            </div>
            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-black text-white tracking-tight leading-none">
                Snabb<span className="text-cyan-400">.</span>
              </span>
              <span className="text-[9px] uppercase tracking-[0.2em] text-gray-400 font-semibold hidden sm:block">
                Move Smarter
              </span>
            </div>
          </Link>
<<<<<<< HEAD

          {/* CENTER: Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1 bg-black/25 border border-white/5 rounded-full px-1.5 py-1">
            {links.map((link) => {
              const isActive =
                !link.isScroll && location.pathname === link.path;

              if (link.isScroll) {
                return (
                  <button
                    key={link.name}
                    onClick={handleAboutClick}
                    className="relative px-4 py-1.5 rounded-full text-xs xl:text-sm font-semibold text-gray-300 hover:text-white transition-colors"
                  >
                    {link.name}
                  </button>
                );
              }

              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`relative px-4 py-1.5 rounded-full text-xs xl:text-sm font-semibold transition-colors ${
                    isActive
                      ? "text-[#050a14]"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full shadow-[0_0_12px_rgba(34,211,238,0.4)]"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{link.name}</span>
                </Link>
              );
            })}
          </div>

          {/* RIGHT: Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            
            {/* Notifications Button */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  setProfileOpen(false);
                }}
                className="relative p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-cyan-400 transition-all"
                title="Notifications"
              >
                <Bell size={17} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-cyan-400 rounded-full" />
              </button>

              {/* Notification Dropdown */}
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-80 bg-[#0a1120]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-4 shadow-2xl"
                  >
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                        Live Updates
                      </span>
                      <span className="text-[10px] bg-cyan-400/20 text-cyan-300 px-2 py-0.5 rounded-full">
                        2 New
                      </span>
                    </div>
                    <div className="space-y-2.5 text-xs">
                      <div className="flex gap-2.5 p-2 rounded-xl bg-white/5 border border-white/5">
                        <Sparkles size={16} className="text-cyan-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-white font-semibold">First Ride 50% OFF</p>
                          <p className="text-gray-400 text-[11px]">Use code SNABB50 at checkout.</p>
                        </div>
                      </div>
                      <div className="flex gap-2.5 p-2 rounded-xl bg-white/5 border border-white/5">
                        <ShieldCheck size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-white font-semibold">Safety Shield Active</p>
                          <p className="text-gray-400 text-[11px]">Live trip tracking enabled on all rides.</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Book Ride CTA Button */}
            <Link
              to="/book"
              className="relative overflow-hidden group bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] px-4 py-2 rounded-xl text-xs xl:text-sm font-black flex items-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_28px_rgba(34,211,238,0.55)] transition-all"
            >
              <CarFront size={16} className="relative z-10" />
              <span className="relative z-10">Book Ride</span>
              <span className="absolute inset-0 bg-white/30 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </Link>

            {/* Auth / User Profile */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setProfileOpen(!profileOpen);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-400/40 transition-all"
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-[#050a14] font-black text-xs flex items-center justify-center">
                    {userInitial}
                  </div>
                  <span className="text-xs font-bold text-white max-w-[80px] truncate">
                    {userName}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`text-gray-400 transition-transform ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-56 bg-[#0a1120]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-2 shadow-2xl"
                    >
                      <div className="px-3 py-2.5 border-b border-white/10 mb-1">
                        <p className="text-xs text-gray-400">Signed in as</p>
                        <p className="text-sm font-bold text-white truncate">{userName}</p>
                        <span className="inline-block mt-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-400/15 text-cyan-300 border border-cyan-400/20">
                          {userRole}
                        </span>
                      </div>

                      <Link
                        to="/my-rides"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <Clock size={15} className="text-cyan-400" /> My Rides
                      </Link>
                      <Link
                        to="/book"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <MapPin size={15} className="text-cyan-400" /> Book New Ride
                      </Link>
                      <Link
                        to="/driver"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                      >
                        <Navigation size={15} className="text-cyan-400" /> Driver Mode
                      </Link>

                      <div className="h-px bg-white/10 my-1" />

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <LogOut size={15} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-xs xl:text-sm font-bold text-white bg-white/10 border border-white/15 hover:bg-cyan-400/20 hover:border-cyan-400/40 hover:text-cyan-300 transition-all flex items-center gap-1.5"
              >
                <User size={15} /> Log in
              </Link>
            )}
          </div>

          {/* Mobile Right Controls */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              to="/book"
              onClick={() => setIsOpen(false)}
              className="bg-gradient-to-r from-cyan-400 to-blue-500 text-[#05014] px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5"
            >
              <CarFront size={14} /> Ride
            </Link>

            <button
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-white"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Bottom Scroll Progress Line */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/5">
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-300 shadow-[0_0_10px_#22d3ee]"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </motion.nav>

      {/* MOBILE GLASS MENU DRAWER */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden pointer-events-auto"
            />

            {/* Drawer Panel */}
            <motion.div
              initial={{ opacity: 0, y: -15, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="relative pointer-events-auto z-50 mt-3 w-full max-w-6xl mx-auto bg-[#0a1120]/95 backdrop-blur-[40px] border border-white/15 rounded-2xl p-4 shadow-2xl md:hidden flex flex-col gap-2 overflow-hidden"
            >
              {/* User Greeting Card inside Mobile Menu */}
              {user && (
                <div className="flex items-center gap-3 p-3 mb-1 rounded-xl bg-white/5 border border-white/10">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-[#050a14] font-black flex items-center justify-center">
                    {userInitial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{userName}</p>
                    <p className="text-[11px] text-cyan-400 uppercase font-semibold">
                      {userRole} Account
                    </p>
                  </div>
                </div>
              )}

              {/* Links */}
              {links.map((link) =>
                link.isScroll ? (
                  <button
                    key={link.name}
                    onClick={handleAboutClick}
                    className="text-left px-4 py-3 rounded-xl text-sm font-semibold text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
                  >
                    {link.name}
                  </button>
                ) : (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      location.pathname === link.path
                        ? "text-cyan-300 bg-cyan-400/15 border border-cyan-400/20"
                        : "text-gray-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {link.name}
                  </Link>
                )
              )}

              <div className="h-px bg-white/10 my-1" />

              {/* Login / Logout */}
              {user ? (
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-colors"
                >
                  <LogOut size={16} /> Logout
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-cyan-300 bg-cyan-400/10 border border-cyan-400/25 hover:bg-cyan-400/20 transition-colors"
                >
                  <User size={16} /> Log in / Sign Up
                </Link>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
=======
        </div>
      )}
    </div>
>>>>>>> 4223fbd (0703)
  );
}

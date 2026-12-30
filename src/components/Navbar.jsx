"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, CarFront, Bell, LogOut, User, ShieldCheck,
  MapPin, Clock, Sparkles, ChevronDown, Navigation, Zap
} from "lucide-react";

import { supabase } from "../lib/supabase";

const getDemoUser = () => {
  if (typeof window === "undefined") return null;

  try {
    const savedUser = localStorage.getItem("snabb_demo_user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
};

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [user, setUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isLoginPage = location.pathname === "/login";

  // Demo + Supabase User Sync
  const syncUser = useCallback(async () => {
    let demoUser = null;
    try {
      const raw = localStorage.getItem("snabb_demo_user");
      demoUser = raw ? JSON.parse(raw) : null;
    } catch {
      demoUser = null;
    }

    try {
      if (supabase?.auth?.getSession) {
        const { data } = await supabase.auth.getSession();
        if (data?.session?.user) {
          setUser(data.session.user);
          return;
        }
      }
    } catch {
      // ignore if supabase not configured
    }

    setUser(demoUser);
  }, []);

  useEffect(() => {
    syncUser();

    let subscription;
    try {
      if (supabase?.auth?.onAuthStateChange) {
        const { data } = supabase.auth.onAuthStateChange(() => {
          syncUser();
        });
        subscription = data?.subscription;
      }
    } catch {}

    window.addEventListener("snabb-auth-change", syncUser);
    window.addEventListener("storage", syncUser);

    return () => {
      subscription?.unsubscribe?.();
      window.removeEventListener("snabb-auth-change", syncUser);
      window.removeEventListener("storage", syncUser);
    }
  }, [syncUser, location.pathname]);

  // Scroll Progress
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

  // About Hash Scroll
  useEffect(() => {
    if (location.hash === "#about") {
      setTimeout(() => {
        document.getElementById("about")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 250);
    }
  }, [location.hash]);

  // Auth Sync on Route Changes
  useEffect(() => {
    let mounted = true;

    const sync = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setUser(data?.session?.user ?? getDemoUser());
      } catch {
        if (mounted) setUser(getDemoUser());
      }
    };

    sync();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setUser(session?.user ?? getDemoUser());
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Re-sync on route changes (demo login redirects without Supabase auth event)
  useEffect(() => {
    let mounted = true;
    const sync = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setUser(data?.session?.user ?? getDemoUser());
      } catch {
        if (mounted) setUser(getDemoUser());
      }
    };

    sync();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setUser(session?.user ?? getDemoUser());
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [location.pathname]);

  // Profile Open/Close
  useEffect(() => {
    setProfileOpen(false);
    setNotifOpen(false);
    setIsOpen(false);
  }, [location.pathname]);

  const links = [
  { name: "Home", path: "/" },
  { name: "My Rides", path: "/my-rides" },
  // Captain lives in the Next.js App Router (src/app/captain/*), so it needs
  // a full-page navigation instead of React Router's client-side <Link>.
  { name: "Captain", path: "/captain/register", isFullPage: true },
  { name: "About", path: "/#about" },
  { name: "Services", path: "/services" },
];

  const handleAboutClick = () => {
    setIsOpen(false);
    if (location.pathname !== "/") {
      navigate("/#about");
      return;
    }
    document.getElementById("about")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem("snabb_demo_user");
      window.dispatchEvent(new Event("snabb-auth-change"));
      if (supabase?.auth?.signOut) {
        await supabase.auth.signOut();
      }
      setUser(null);
      setIsOpen(false);
      setProfileOpen(false);
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
      alert("Logout failed. Please try again.");
    }
  };

  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Demo Rider";
  const userInitial = userName.charAt(0).toUpperCase();
  const userRole = user?.user_metadata?.role || "rider";

  // Helper to get nav link class
  const getNavLinkClass = (isActive) => {
    if (isActive) {
      return "text-cyan-400";
    }
    return "text-gray-300 hover:text-white";
  };

  const getNavLinkActiveClass = (isActive) => {
    if (isActive) {
      return "bg-cyan-400/10 text-cyan-400";
    }
    return "text-gray-300 hover:bg-white/5 hover:text-white";
  };

  return (
    <div className="relative">
      <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
        <motion.nav
          style={{ pointerEvents: "auto" }}
          initial={{ y: -70, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className={scrolled
            ? "bg-[#070d19]/90 backdrop-blur-[32px] border border-cyan-400/25 shadow-[0_12px_40px_rgba(0,0,0,0.65)] py-2.5 px-4 sm:px-6"
            : "bg-[#0a1120]/70 backdrop-blur-[24px] border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4)] py-3.5 px-4 sm:px-6"
          }
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent pointer-events-none" />

          <div className="flex items-center justify-between gap-3 relative z-10">
            {/* Logo */}
            <Link to="/" onClick={() => setIsOpen(false)} className="flex items-center gap-2.5 group shrink-0">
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

            {/* Desktop Links */}
            <div className="hidden lg:flex items-center gap-1 bg-black/25 border border-white/5 rounded-full px-1.5 py-1">
              {links.map((link) => {
                if (link.isScroll) {
                  return (
                    <button
                      key={link.name}
                      onClick={handleAboutClick}
                      className="px-4 py-1.5 rounded-full text-xs xl:text-sm font-semibold text-gray-300 hover:text-white transition-colors"
                    >
                      {link.name}
                    </button>
                  );
                }
                const isActive = link.isFullPage
                  ? location.pathname.startsWith("/captain")
                  : location.pathname === link.path;
                const linkClass = `relative px-4 py-1.5 rounded-full text-xs xl:text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-cyan-400/15 text-cyan-300 border border-cyan-400/30"
                    : "text-gray-300 hover:text-white hover:bg-white/5"
                }`;
                return link.isFullPage ? (
                  <a
                    key={link.name}
                    href={link.path}
                    onClick={() => setIsOpen(false)}
                    className={linkClass}
                  >
                    {link.name}
                  </a>
                ) : (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={linkClass}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            {/* Right Actions */}
            <div className="hidden md:flex items-center gap-2.5 shrink-0">
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen(!notifOpen);
                    setProfileOpen(false);
                  }}
                  className="relative p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-cyan-400 transition-all"
                >
                  <Bell size={17} />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-cyan-400 rounded-full animate-ping" />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-cyan-400 rounded-full" />
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-80 bg-[#0a1120]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-4 shadow-2xl z-50"
                    >
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                        <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">Live Updates</span>
                        <span className="text-[10px] bg-cyan-400/20 text-cyan-300 px-2 py-0.5 rounded-full">2 New</span>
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
                            <p className="text-gray-400 text-[11px]">Live trip tracking enabled.</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Book Ride */}
              <Link
                to="/book"
                className="relative overflow-hidden group bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] px-4 py-2 rounded-xl text-xs xl:text-sm font-black flex items-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
              >
                <CarFront size={16} className="relative z-10" />
                <span className="relative z-10">Book Ride</span>
              </Link>

              {/* Profile / Login */}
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
                    <span className="text-xs font-bold text-white max-w-[80px] truncate">{userName}</span>
                    <ChevronDown size={14} className="text-gray-400 transition-transform" />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-3 w-56 bg-[#0a1120]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-2 shadow-2xl z-50"
                      >
                        <div className="px-3 py-2.5 border-b border-white/10 mb-1">
                          <p className="text-xs text-gray-400">Signed in as</p>
                          <p className="text-sm font-bold text-white truncate">{userName}</p>
                          <span className="inline-block mt-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-cyan-400/15 text-cyan-300 border border-cyan-400/20">
                            {userRole}
                          </span>
                        </div>
                        <Link to="/my-rides" className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/5">
                          <Clock size={15} className="text-cyan-400" /> My Rides
                        </Link>
                        <Link to="/book" className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/5">
                          <MapPin size={15} className="text-cyan-400" /> Book New Ride
                        </Link>
                        <a href="/captain/dashboard" className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/5">
                          <Navigation size={15} className="text-cyan-400" /> Driver Mode
                        </a>
                        <div className="h-px bg-white/10 my-1" />
                        <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10">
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

              {/* Mobile Controls */}
              <div className="flex md:hidden items-center gap-2">
                <Link
                  to="/book"
                  onClick={() => setIsOpen(false)}
                  className="bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5"
                >
                  <CarFront size={14} /> Ride
                </Link>
                <button
                  className="p-2 rounded-xl bg-white/5 border border-white/10 text-white"
                  onClick={() => setIsOpen(!isOpen)}
                >
                  {isOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </div>
            </div>
          </div>
        </motion.nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden pointer-events-auto"
              />
              <motion.div
                initial={{ opacity: 0, y: -15, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -15, scale: 1 }}
                className="relative pointer-events-auto z-50 mt-3 w-full max-w-6xl mx-auto bg-[#0a1120]/95 backdrop-blur-[40px] border border-white/15 rounded-2xl p-4 shadow-2xl md:hidden flex flex-col gap-2"
              >
                {user && (
                  <div className="flex items-center gap-3 p-3 mb-1 rounded-xl bg-white/5 border border-white/10">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-[#050a14] font-black flex items-center justify-center">
                      {userInitial}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-white truncate">{userName}</p>
                      <p className="text-[11px] text-cyan-400 uppercase font-semibold">{userRole} Account</p>
                    </div>
                  </div>
                )}

                {links.map((link) => {
                  if (link.isScroll) {
                    return (
                      <button
                        key={link.name}
                        onClick={handleAboutClick}
                        className="text-left px-4 py-3 rounded-xl text-sm font-semibold text-gray-300 hover:bg-white/5"
                      >
                        {link.name}
                      </button>
                    );
                  }
                  const isActive = link.isFullPage
                    ? location.pathname.startsWith("/captain")
                    : location.pathname === link.path;
                  const linkClass = `px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? "text-cyan-300 bg-cyan-400/15 border border-cyan-400/20"
                      : "text-gray-300 hover:bg-white/5 hover:text-white"
                  }`;
                  return link.isFullPage ? (
                    <a
                      key={link.name}
                      href={link.path}
                      onClick={() => setIsOpen(false)}
                      className={linkClass}
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      key={link.name}
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      className={linkClass}
                    >
                      {link.name}
                    </Link>
                  );
                })}

                <div className="h-px bg-white/10 my-1" />

                {user ? (
                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-red-400 bg-red-500/10 border border-red-500/20"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-cyan-300 bg-cyan-400/10 border border-cyan-400/25"
                  >
                    <User size={16} /> Log in / Sign Up
                  </Link>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}
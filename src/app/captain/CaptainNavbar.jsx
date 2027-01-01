
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  Zap,
  CarFront,
  User,
  UserRound,
  Clock,
  LogOut,
  ChevronDown,
  MapPin,
} from "lucide-react";

import { supabase } from "../../lib/supabase";

const links = [
  { name: "Home", path: "/" },
  { name: "My Rides", path: "/my-rides" },
  { name: "Captain", path: "/captain/dashboard" },
  { name: "About", path: "/#about" },
  { name: "Services", path: "/services" },
];

export default function CaptainNavbar() {
  const router = useRouter();
  const pathname = usePathname();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    const syncUser = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (mounted) {
          setUser(data.session?.user ?? null);
        }
      } catch (error) {
        console.error("Navbar auth sync failed:", error);
        if (mounted) setUser(null);
      }
    };

    syncUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    "Captain";

  const initial = userName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error);
      return;
    }

    setUser(null);
    router.replace("/captain/login");
  };

  const navClass = (path) =>
    pathname === path
      ? "bg-cyan-400/15 text-cyan-300 border border-cyan-400/30"
      : "text-gray-300 hover:text-white hover:bg-white/5";

  return (
    <header className="fixed top-0 left-0 right-0 z-[100] px-3 sm:px-6 pt-3 sm:pt-4">
      <motion.nav
        initial={{ y: -70, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        className="relative max-w-[1600px] mx-auto bg-[#070d19]/90 backdrop-blur-[32px] border border-cyan-400/20 shadow-[0_12px_40px_rgba(0,0,0,0.55)] rounded-2xl py-3 px-4 sm:px-6"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent" />

        <div className="flex items-center justify-between gap-3">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-[#050a14]">
              <Zap size={19} strokeWidth={2.8} />
            </div>

            <div>
              <p className="text-xl sm:text-2xl font-black text-white leading-none">
                Snabb<span className="text-cyan-400">.</span>
              </p>
              <p className="hidden sm:block text-[9px] uppercase tracking-[0.2em] text-gray-400 font-semibold mt-1">
                Move Smarter
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden xl:flex items-center gap-1 bg-black/25 border border-white/5 rounded-full px-1.5 py-1">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.path}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${navClass(link.path)}`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            <Link
              href="/book"
              className="bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] px-4 py-2.5 rounded-xl text-sm font-black flex items-center gap-2"
            >
              <CarFront size={17} />
              Book Ride
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 pl-2 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-400/40"
                >
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 text-[#050a14] font-black flex items-center justify-center">
                    {initial}
                  </span>

                  <span className="text-sm font-semibold text-white max-w-[100px] truncate">
                    {userName}
                  </span>

                  <ChevronDown size={15} className="text-gray-400" />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-3 w-56 bg-[#0a1120]/95 backdrop-blur-2xl border border-white/15 rounded-2xl p-2 shadow-2xl"
                    >
                      <div className="px-3 py-2 border-b border-white/10 mb-2">
                        <p className="text-xs text-gray-400">
                          Signed in as
                        </p>
                        <p className="text-sm text-white font-bold truncate">
                          {userName}
                        </p>
                        <p className="text-[10px] text-cyan-400 uppercase mt-1">
                          Captain Account
                        </p>
                      </div>

                      <Link
                        href="/captain/profile"
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-gray-300 hover:bg-white/5"
                      >
                        <UserRound size={16} />
                        My Profile
                      </Link>

                      <Link
                        href="/captain/history"
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-gray-300 hover:bg-white/5"
                      >
                        <Clock size={16} />
                        Ride History
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10"
                      >
                        <LogOut size={16} />
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/captain/login"
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-white/10 border border-white/15"
              >
                <User size={15} className="inline mr-1" />
                Log in
              </Link>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/book"
              className="bg-gradient-to-r from-cyan-400 to-blue-500 text-[#050a14] px-3 py-2 rounded-xl text-xs font-black flex items-center gap-1"
            >
              <CarFront size={15} />
              Ride
            </Link>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white"
              aria-label="Toggle navigation"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden"
            >
              <div className="pt-4 mt-3 border-t border-white/10 flex flex-col gap-2">
                {user && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-[#050a14] font-black flex items-center justify-center">
                      {initial}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">
                        {userName}
                      </p>
                      <p className="text-[10px] text-cyan-400 uppercase">
                        Captain Account
                      </p>
                    </div>
                  </div>
                )}

                {links.map((link) => (
                  <Link
                    key={link.name}
                    href={link.path}
                    onClick={() => setMenuOpen(false)}
                    className={`px-4 py-3 rounded-xl text-sm font-semibold ${navClass(link.path)}`}
                  >
                    {link.name}
                  </Link>
                ))}

                {user && (
                  <>
                    <Link
                      href="/captain/profile"
                      onClick={() => setMenuOpen(false)}
                      className="px-4 py-3 rounded-xl text-sm text-gray-300 hover:bg-white/5 flex items-center gap-2"
                    >
                      <UserRound size={17} />
                      My Profile
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="px-4 py-3 rounded-xl text-sm font-bold text-red-400 bg-red-500/10 flex items-center gap-2"
                    >
                      <LogOut size={17} />
                      Logout
                    </button>
                  </>
                )}

                {!user && (
                  <Link
                    href="/captain/login"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-3 rounded-xl text-sm font-bold text-cyan-300 bg-cyan-400/10"
                  >
                    Log in
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </header>
  );
}

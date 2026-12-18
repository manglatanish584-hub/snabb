import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, CarFront } from "lucide-react";
import { supabase } from "../lib/supabase";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  useEffect(() =>  {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });


    const {
      data: {subscription } ,
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);

    });

    return () => subscription.unsubscribe();
  }, []);



  const links = [
    { name: "Home", path: "/" },
    { name: "My Rides", path: "/my-rides" },
    { name: "Driver", path: "/driver" },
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
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    setIsOpen(false);
    navigate("/", {replace:true });
  } catch (error) {
    console.error("Logout error:" , error.message);
    alert("Logout failed. Please try again.");
  }
};

  return (
    <div className="fixed top-0 w-full z-50 flex justify-center px-4 pt-4">
      <nav className="w-full max-w-5xl bg-white/[0.03] backdrop-blur-[40px] border border-white/10 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] px-6 py-3 flex items-center justify-between relative overflow-hidden">

        {/* Top Glare */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>

        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-black text-white tracking-tighter z-10"
          onClick={() => setIsOpen(false)}
        >
          Snabb<span className="text-cyan-400">.</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8 z-10">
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
        <div className="hidden md:flex items-center gap-4 z-10">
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

          <Link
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

          {/* Navigation Links */}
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

          {/* Login / Logout */}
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

          {/* Book Ride */}
          <Link
            to="/book"
            onClick={() => setIsOpen(false)}
            className="mt-2 bg-white text-black px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
          >
            <CarFront size={16} />
            Book Ride
          </Link>

        </div>
      )}

    </div>
  );
}

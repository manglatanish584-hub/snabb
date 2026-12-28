
import React, { useState, useEffect , useRef} from "react";
import { supabase } from "../lib/supabase";
import {
  Power,
  MapPin,
  Navigation,
  Wallet,
  CarFront,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp,
} from "lucide-react";
import "../styles/DriverDashboard.css";
import {
  MapContainer, 
  TileLayer,
  CircleMarker,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function RecenterMap({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(
        [position.latitude, position.longitude],
        16,
        {animate: true}
      );
    }
  }, [position, map]);

  return null;
}

export default function DriverDashboard() {
  const [isOnline, setIsOnline] = useState(false);
  const [requestStatus, setRequestStatus] = useState("requested");
  const [activeRide, setActiveRide] = useState(false);

  const [ user, setUser] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);
  const [driverCoords, setDriverCoords] = useState(null);
  const watchIdRef = useRef(null);

  useEffect(() => {
    const getSessionUser = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data?.session?.user) {
          setUser(data.session.user);
          return;
        }
      } catch {
        // fall back to demo user below
      }

      try {
        const raw = localStorage.getItem("snabb_demo_user");
        const demo = raw ? JSON.parse(raw) : null;
        if (demo) {
          setUser({
            id: demo.id || "demo-rider",
            email: demo.email || "demo@snabb.in",
            user_metadata: demo.user_metadata || { full_name: "Demo Rider", role: "rider" },
          });
          return;
        }
      } catch {
        // ignore
      }

      setLocationError("Please login first.");
    };

    getSessionUser();
  }, []);

  const handleAccept = () => {
    setRequestStatus("accepted");
    setActiveRide(true);
  };

  const handleReject = () => {
    setRequestStatus("rejected");
  };

  const handleComplete = () => {
    setActiveRide(false);
    setRequestStatus("completed");
  };

  const handleOnlineToggle = async () => {
    if (!user) {
      setLocationError("Please login first.");
      return;
    }

    setLocationError("");

    if (isOnline) {
      setIsUpdating(true);
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }

      // Demo account: local-only mode (no Supabase write)
      if (user.id === "demo-rider") {
        setIsOnline(false);
        setDriverCoords(null);
        setIsUpdating(false);
        return;
      }

      const { error } = await supabase
        .from("driver_locations")
        .update({
          is_online: false,
          last_seen: new Date().toISOString(),
        })
        .eq("driver_id", user.id);

      if (error) {
        setLocationError(error.message);
      } else {
        setIsOnline(false);
        setDriverCoords(null);
      }

      setIsUpdating(false);
      return;
    }

    // Rider apni pickup location Home page par alag se deta hai.
    // Driver se location tab mangte hain jab wo Go Online dabaye.
    setShowLocationPrompt(true);
  };

  const startDriverGps = () => {
    setShowLocationPrompt(false);

    if (!navigator.geolocation) {
      setLocationError("GPS is not supported by your browser.");
      return;
    }

    if (!user) {
      setLocationError("Please login first.");
      return;
    }

    setIsUpdating(true);
    setLocationError("");

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        // Demo account: run in local-only mode so the dashboard works without a real Supabase driver row
        if (user.id === "demo-rider") {
          setDriverCoords({ latitude, longitude });
          setIsOnline(true);
          setIsUpdating(false);
          return;
        }

        const { error } = await supabase
          .from("driver_locations")
          .upsert(
            {
              driver_id: user.id,
              lat: latitude,
              lng: longitude,
              is_online: true,
              last_seen: new Date().toISOString(),
            },
            { onConflict: "driver_id" }
          );

        if (error) {
          setLocationError(error.message);
          setIsUpdating(false);
          return;
        }

        setDriverCoords({ latitude, longitude});
        setIsOnline(true);
        setIsUpdating(false);
      },
      (error) => {
        setLocationError(error.message || "Unable to access location.");
        setIsUpdating(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      }
    );
  };

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return (
    <div className="driver-dashboard min-h-screen bg-[#070B14] text-white">

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-black tracking-tight">
            Snabb<span className="text-cyan-400">.</span>
            <span className="text-sm font-medium text-gray-400 ml-2">
              Captain
            </span>
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            Driver Dashboard
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-cyan-400/10 flex items-center justify-center">
            <CarFront className="text-cyan-400" />
          </div>
          <div>
            <p className="font-semibold text-sm">Captain</p>
            <p className="text-xs text-gray-400">Driver Account</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-5 md:p-8">

        {/* Welcome Section */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
          <div>
            <p className="text-cyan-400 text-sm font-semibold">
              DRIVER CONTROL CENTER
            </p>
            <h2 className="text-3xl md:text-4xl font-black mt-2">
              Welcome, Captain!
            </h2>
            <p className="text-gray-400 mt-2">
              Ready to start your next journey?
            </p>
          </div>

          <button
            onClick={handleOnlineToggle}
            disabled={isUpdating}
            className={`flex items-center justify-center gap-3 px-7 py-4 rounded-2xl font-bold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
              isOnline
                ? "bg-red-500 hover:bg-red-600"
                : "bg-cyan-400 hover:bg-cyan-300 text-black"
            }`}
          >
            <Power size={20} />
            {isUpdating ? "PLEASE WAIT..." : isOnline ? "GO OFFLINE" : "GO ONLINE"}
          </button>
        </section>

        {/* Status */}
        <div className="bg-[#101827] border border-white/10 rounded-2xl p-5 mb-7 flex items-center gap-3">
          <span
            className={`w-3 h-3 rounded-full ${
              isOnline ? "bg-green-400" : "bg-gray-500"
            }`}
          />
          <div>
            <p className="font-semibold">
              {isOnline ? "You are Online" : "You are Offline"}
            </p>
            <p className="text-gray-400 text-xs mt-1">
              {isOnline
                ? "You can now receive demo ride requests."
                : "Go online when you are ready to accept rides."}
            </p>
            {isOnline && driverCoords && (
              <p className="text-cyan-300/80 text-xs mt-1">
                GPS: {driverCoords.latitude.toFixed(6)}, {driverCoords.longitude.toFixed(6)}
              </p>
            )}
          </div>
        </div>

        {locationError && (
          <p className="text-red-400 text-sm mb-5">
            {locationError}
          </p>
        )}

        {/* Statistics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

          <div className="driver-stat-card">
            <Wallet className="text-cyan-400" size={25} />
            <p className="text-gray-400 text-sm mt-4">Today's Earnings</p>
            <h3 className="text-2xl font-black mt-1">₹850</h3>
            <p className="text-green-400 text-xs mt-2">
              <TrendingUp size={13} className="inline mr-1" />
              Demo amount
            </p>
          </div>

          <div className="driver-stat-card">
            <CarFront className="text-purple-400" size={25} />
            <p className="text-gray-400 text-sm mt-4">Completed Rides</p>
            <h3 className="text-2xl font-black mt-1">8</h3>
            <p className="text-gray-500 text-xs mt-2">Today's demo rides</p>
          </div>

          <div className="driver-stat-card">
            <Clock className="text-yellow-400" size={25} />
            <p className="text-gray-400 text-sm mt-4">Online Hours</p>
            <h3 className="text-2xl font-black mt-1">5.5 hrs</h3>
            <p className="text-gray-500 text-xs mt-2">Demo activity</p>
          </div>

          <div className="driver-stat-card">
            <CheckCircle2 className="text-green-400" size={25} />
            <p className="text-gray-400 text-sm mt-4">Driver Rating</p>
            <h3 className="text-2xl font-black mt-1">4.8 ★</h3>
            <p className="text-gray-500 text-xs mt-2">Sample rating</p>
          </div>

        </section>

        {/* Map and Requests */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Map Preview */}
          <div className="bg-[#101827] border border-white/10 rounded-3xl p-5">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="text-xl font-bold">Your Location</h3>
                <p className="text-gray-400 text-sm mt-1">
                  Map preview
                </p>
              </div>
              <Navigation className="text-cyan-400" />
            </div>

            <div className="h-[320px] w-full overflow-hidden rounded-2xl">
              {driverCoords ? (
                <MapContainer
                  center={[
                    driverCoords.latitude,
                    driverCoords.longitude,
                  ]}
                  zoom={16}
                  scrollWheelZoom={false}
                  className="h-full w-full"
                >
                  <TileLayer
                    attribution='&copy; OpenStreetMap contributors'
                    url="https://{s}.title.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  <RecenterMap position={driverCoords} />

                  <CircleMarker
                    center={[
                      driverCoords.latitude,
                      driverCoords.longitude,
                    ]}
                    radius={11}
                    pathOptions={{
                      color: "#ffffff",
                      fillColor: "#22d3ee",
                      fillOpacity: 1,
                      weight: 3,
                    }}
                  />
                </MapContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center bg-[#172337">
                  <MapPin size={35} className="text-cyan-400"/>
                  <p className="text-white font-semibold mt-3">
                    Waiting for GPS location
                  </p>
                  <p className="text-gray-400 text-xs mt-2">
                    Go Online to activate live tracking.
                  </p>
                </div>
              )}

                
            </div>

            <p className="text-gray-400 text-xs mt-4">
              This is a visual map preview. Live GPS will be connected later.
            </p>
          </div>

          {/* Ride Request */}
          <div className="bg-[#101827] border border-white/10 rounded-3xl p-5">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="text-xl font-bold">Ride Requests</h3>
                <p className="text-gray-400 text-sm mt-1">
                  Passenger booking requests
                </p>
              </div>
              <span className="bg-cyan-400/10 text-cyan-400 px-3 py-1 rounded-full text-xs">
                {isOnline ? "Available" : "Offline"}
              </span>
            </div>

            {!isOnline && (
              <div className="driver-empty-state">
                <Power size={35} className="text-gray-500" />
                <h4 className="font-bold mt-4">You are Offline</h4>
                <p className="text-gray-400 text-sm mt-2">
                  Go online to see demo ride requests.
                </p>
              </div>
            )}

            {isOnline && requestStatus === "requested" && (
              <div className="bg-[#172337] border border-cyan-400/20 rounded-2xl p-5">
                <div className="flex justify-between items-center">
                  <span className="text-cyan-400 text-xs font-bold">
                    NEW DEMO REQUEST
                  </span>
                  <span className="text-green-400 font-bold">₹120</span>
                </div>

                <div className="mt-5 space-y-5">
                  <div className="flex gap-3">
                    <MapPin className="text-green-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">PICKUP</p>
                      <p className="font-semibold">City Mall</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Navigation className="text-red-400 shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400">DROP</p>
                      <p className="font-semibold">Railway Station</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between text-xs text-gray-400 mt-5 border-t border-white/10 pt-4">
                  <span>Distance: 6.5 km</span>
                  <span>Estimated: 20 min</span>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-5">
                  <button
                    onClick={handleReject}
                    className="flex items-center justify-center gap-2 bg-red-500/10 text-red-400 rounded-xl py-3 font-bold hover:bg-red-500/20"
                  >
                    <XCircle size={17} />
                    Reject
                  </button>

                  <button
                    onClick={handleAccept}
                    className="flex items-center justify-center gap-2 bg-cyan-400 text-black rounded-xl py-3 font-bold hover:bg-cyan-300"
                  >
                    <CheckCircle2 size={17} />
                    Accept
                  </button>
                </div>
              </div>
            )}

            {isOnline && requestStatus === "rejected" && (
              <div className="driver-empty-state">
                <XCircle size={35} className="text-red-400" />
                <h4 className="font-bold mt-4">Request Rejected</h4>
                <p className="text-gray-400 text-sm mt-2">
                  This demo request was rejected.
                </p>
              </div>
            )}

            {activeRide && (
              <div className="bg-[#172337] rounded-2xl p-5">
                <CheckCircle2 size={35} className="text-green-400" />
                <h4 className="text-xl font-bold mt-4">Ride Accepted!</h4>
                <p className="text-gray-400 text-sm mt-2">
                  Pickup: City Mall
                </p>
                <p className="text-gray-400 text-sm">
                  Drop: Railway Station
                </p>
                <button
                  onClick={handleComplete}
                  className="w-full bg-green-500 text-black font-bold py-3 rounded-xl mt-5 hover:bg-green-400"
                >
                  Complete Demo Ride
                </button>
              </div>
            )}

            {isOnline && requestStatus === "completed" && (
              <div className="driver-empty-state">
                <CheckCircle2 size={35} className="text-green-400" />
                <h4 className="font-bold mt-4">Ride Completed!</h4>
                <p className="text-gray-400 text-sm mt-2">
                  Your demo ride has been completed.
                </p>
              </div>
            )}

          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-gray-500 text-xs mt-10 pb-5">
          © 2026 Snabb Captain. Demo Driver Dashboard.
        </footer>

      </main>

      {/* Driver location consent — Go Online dabane par alag se maangi jati hai */}
      {showLocationPrompt && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#101827] p-6 shadow-2xl">
            <MapPin className="text-cyan-400" size={28} />
            <h3 className="mt-4 text-xl font-bold">Driver location required</h3>
            <p className="mt-2 text-sm text-gray-400">
              Go Online karte hi aapki live location maangi jaayegi taaki rider ko driver
              tracking dikh sake. Rider apni pickup location Home page par alag se deta hai.
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Agar browser ne pehle hi location Allow ki ho to native popup nahi aayega —
              yahi confirmation screen hai.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowLocationPrompt(false)}
                className="rounded-xl border border-white/10 py-3 font-bold text-gray-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                onClick={startDriverGps}
                className="rounded-xl bg-cyan-400 py-3 font-bold text-black hover:bg-cyan-300"
              >
                Allow &amp; Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

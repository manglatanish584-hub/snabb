"use client";

import React, { useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Login from "./pages/Login";
import MyRides from "./pages/MyRides";
import DriverDashboard from "./pages/DriverDashboard";
import RiderDashboard from "./pages/RiderDashboard";
import RiderSettings from "./pages/RiderSettings";
import RiderProfile from "./pages/RiderProfile";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";

import "leaflet/dist/leaflet.css";

// Scroll to top on route change
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }, [pathname, hash]);

  return null;
}

// Main application routes
function AppContent() {
  return (
    <>
      <ScrollToTop />

      <Navbar />

      <main className="min-h-screen bg-[#050a14] text-white">
        <Routes>
          {/* Home */}
          <Route path="/" element={<Home />} />

          {/* Authentication */}
          <Route path="/login" element={<Login />} />

          {/* Rider */}
          
          <Route
            path="/rider"
            element={
              <ProtectedRoute>
                <RiderDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/rider/profile"
            element={
              <ProtectedRoute>
                <RiderProfile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/rider/settings"
            element={
              <ProtectedRoute>
                <RiderSettings />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-rides"
            element={
              <ProtectedRoute>
                <MyRides />
              </ProtectedRoute>
            }
          />

          <Route path="/book" element={<Home />} />

          {/* Captain / Driver Demo */}
          <Route
            path="/driver"
            element={<DriverDashboard />}
          />

          {/* Services */}
          <Route path="/services" element={<Home />} />

          {/* Unknown routes */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </main>
    </>
  );
}

// Root application
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
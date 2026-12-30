import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";

const getDemoUser = () => {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("snabb_demo_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function ProtectedRoute({ children }) {
  const [allowed, setAllowed] = useState(undefined);
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      try {
        // Prefer AuthContext user if available
        if (user) {
          if (active) setAllowed(true);
          return;
        }

        // Fallback to supabase session
        const { data } = await supabase.auth.getSession();
        const session = data?.session ?? null;
        if (active)
          setAllowed(Boolean(session?.user) || Boolean(getDemoUser()));
      } catch {
        if (active) setAllowed(Boolean(getDemoUser()));
      }
    };

    // Wait for AuthContext to finish loading before falling back
    if (!authLoading && !user) {
      checkAuth();
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setAllowed(Boolean(session?.user) || Boolean(getDemoUser()));
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [user, authLoading]);

  if (allowed === undefined) {
    return (
      <div className="flex items-center justify-center h-[70vh]">
        <div className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!allowed) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

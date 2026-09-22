"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getAuth, onAuthStateChanged, signInAnonymously, updateProfile, type User } from "firebase/auth";
import { config } from "@/config";
import { app } from "@/lib/firebase";
import type { AppMode } from "@/types";

interface AuthContextType {
  currentUser: User | null;
  authReady: boolean;
  authError: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  mode?: AppMode;
  username?: string;
}

export const AuthProvider = ({ children, mode = "online", username = "" }: AuthProviderProps) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(mode !== "online" || config.APP_MODE === "local");
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "online" || config.APP_MODE === "local" || !app) {
      setAuthReady(true);
      setAuthError(null);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("realtime_authorized", "false");
      }
      return;
    }

    const auth = getAuth(app);
    let cancelled = false;
    let signInAttempted = false;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (cancelled) {
        return;
      }

      if (user) {
        if (username && user.displayName !== username) {
          try {
            await updateProfile(user, { displayName: username });
          } catch {}
        }
        setCurrentUser(user);
        setAuthError(null);
        setAuthReady(true);
        if (typeof window !== "undefined") {
          window.localStorage.setItem("realtime_authorized", "true");
        }
        return;
      }

      if (signInAttempted) {
        setAuthReady(true);
        return;
      }

      signInAttempted = true;

      try {
        await signInAnonymously(auth);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Anonymous authentication failed.";
        if (!cancelled) {
          console.warn("Anonymous Firebase sign-in unavailable.");
          setAuthError(message);
          setCurrentUser(null);
          if (typeof window !== "undefined") {
            window.localStorage.setItem("realtime_authorized", "false");
          }
        }
        setAuthReady(true);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [mode, username]);

  return <AuthContext.Provider value={{ currentUser, authReady, authError }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};

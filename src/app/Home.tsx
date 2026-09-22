"use client";

import { useEffect } from "react";
import CursorOverlay from "@/components/CursorOverlay";
import DatabaseInitializer from "@/components/DatabaseInitializer";
import Desktop from "@/components/Desktop/Desktop";
import Taskbar from "@/components/Taskbar/Taskbar";
import NameDialog from "@/components/NameDialog";
import { AuthProvider } from "@/context/AuthContext";
import { CursorProvider } from "@/context/CursorContext";
import { DesktopProvider } from "@/context/DesktopContext";
import type { AppMode } from "@/types";

interface HomeProps {
  mode?: AppMode;
  username?: string;
  onFatalOnlineError?: (message: string) => void;
}

export default function Home({ mode = "online", username = "", onFatalOnlineError }: HomeProps) {
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("session_mode", mode);
      window.localStorage.setItem("desktop_logged_in", "true");
    }

    if (typeof window !== "undefined" && username) {
      window.localStorage.setItem("userName", username);
    }
  }, [mode, username]);

  return (
    <AuthProvider mode={mode} username={username}>
      <CursorProvider>
        <DesktopProvider mode={mode}>
          <DatabaseInitializer mode={mode} onFatalOnlineError={onFatalOnlineError}>
            <div className="flex h-screen flex-col">
              <div className="relative flex-1 overflow-hidden">
                <Desktop />
              </div>
              <Taskbar />
              <CursorOverlay />
              <NameDialog />
            </div>
          </DatabaseInitializer>
        </DesktopProvider>
      </CursorProvider>
    </AuthProvider>
  );
}

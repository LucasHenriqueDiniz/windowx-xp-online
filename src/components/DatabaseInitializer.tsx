"use client";

import { ReactNode, useEffect, useRef } from "react";
import { useDesktop } from "@/context/DesktopContext";
import type { AppMode } from "@/types";

interface DatabaseInitializerProps {
  children: ReactNode;
  mode?: AppMode;
  onFatalOnlineError?: (message: string) => void;
}

export default function DatabaseInitializer({ children, mode = "online", onFatalOnlineError }: DatabaseInitializerProps) {
  const { isReady, connectionState, syncError } = useDesktop();
  const hasReportedErrorRef = useRef(false);

  useEffect(() => {
    if (mode !== "online" || connectionState !== "error" || !syncError || hasReportedErrorRef.current) {
      return;
    }

    hasReportedErrorRef.current = true;
    const timeoutId = window.setTimeout(() => {
      onFatalOnlineError?.(syncError);
      hasReportedErrorRef.current = false;
    }, 3200);

    return () => window.clearTimeout(timeoutId);
  }, [connectionState, mode, onFatalOnlineError, syncError]);

  if (!isReady) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <p className="text-white">Initializing Windows XP...</p>
      </div>
    );
  }

  if (mode === "online" && connectionState === "error") {
    return (
      <div className="fixed inset-0 z-[9999] bg-[#0000aa] px-8 py-10 font-mono text-[#f5f5f5]">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 inline-block bg-[#c0c0c0] px-2 py-1 text-[#0000aa]">Windows</div>
          <p className="mb-6 text-xl">A problem has been detected and Windows has been shut down to prevent damage to your online desktop.</p>
          <p className="mb-6">REALTIME_DATABASE_CONNECTION_FAILED</p>
          <p className="mb-6">{syncError ?? "The shared desktop could not be synchronized."}</p>
          <p className="mb-6">If this is the first time you&apos;ve seen this Stop error screen, wait a moment. The system will return to the logon screen automatically.</p>
          <p className="mb-2">Technical information:</p>
          <p>*** STOP: 0x0000000F (0x00000000, 0x00000000, 0x00000000, 0x00000000)</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
      {mode === "online" && connectionState === "offline" && (
        <div className="pointer-events-none fixed right-3 top-3 z-[9999] border border-[#7f9db9] bg-[#ece9d8] px-3 py-2 text-xs text-[#1f1f1f] shadow-[1px_1px_0_rgba(0,0,0,0.25)]">
          Realtime sync unavailable. Running in local mode.
        </div>
      )}
    </>
  );
}

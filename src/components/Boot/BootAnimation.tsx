"use client";
import { useEffect, useState, useRef } from "react";
import { systemSounds } from "../../../public/assets/audio";
import WindowsLogo from "../WindowsLogo/WindowsLogo";
import "./boot.css";

interface BootAnimationProps {
  onComplete: () => void;
}

export default function BootAnimation({ onComplete }: BootAnimationProps) {
  const [isHidden, setIsHidden] = useState(false);
  const startupAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    startupAudioRef.current = new Audio(systemSounds.startup);
    const playPromise = startupAudioRef.current.play();
    if (playPromise !== undefined) {
      playPromise.catch((error: DOMException) => {
        if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
          console.error("Error playing startup sound:", error);
        }
      });
    }

    const bootTimeout = setTimeout(() => {
      setIsHidden(true);
      setTimeout(() => onComplete(), 500);
    }, 5000);

    return () => {
      clearTimeout(bootTimeout);
      if (startupAudioRef.current) {
        startupAudioRef.current.pause();
        startupAudioRef.current = null;
      }
    };
  }, [onComplete]);

  return (
    <div className={`boot-screen${isHidden ? " fade-out" : ""}`}>
      <div className="boot-window">
        <WindowsLogo />
        <div className="boot-loader-container">
          <div className="boot-loader-track" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

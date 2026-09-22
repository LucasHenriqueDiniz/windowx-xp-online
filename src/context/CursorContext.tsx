"use client";

import { limitToLast, onDisconnect, onValue, orderByChild, query, ref, remove, set } from "firebase/database";
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useAuth } from "@/context/AuthContext";
import { database } from "@/lib/firebase";

const MAX_USERS = 10;
const UPDATE_INTERVAL = 150;
const MIN_DISTANCE_THRESHOLD = 5;
const INACTIVE_THRESHOLD = 10000;
const DEFAULT_CURSOR_COLOR = "#3357FF";
const CURSOR_COLORS = ["#FF5733", "#33FF57", "#3357FF", "#F033FF", "#FF33F0", "#FFBD33", "#33FFBD", "#BD33FF", "#FF3333", "#33FF33"];
const CURSOR_PATH = "presence/cursors";

export interface CursorData {
  id: string;
  displayName: string;
  position: { x: number; y: number };
  lastActive: number;
  color: string;
}

interface CursorContextType {
  userId: string;
  displayName: string;
  cursors: CursorData[];
  setDisplayName: (name: string) => void;
  updateCursorPosition: (x: number, y: number) => void;
}

const CursorContext = createContext<CursorContextType | undefined>(undefined);

const getDistance = (p1: { x: number; y: number }, p2: { x: number; y: number }) =>
  Math.hypot(p2.x - p1.x, p2.y - p1.y);

const getRandomColor = () => CURSOR_COLORS[Math.floor(Math.random() * CURSOR_COLORS.length)];

export function CursorProvider({ children }: { children: ReactNode }) {
  const { currentUser } = useAuth();
  const [userId, setUserId] = useState("");
  const [displayName, setDisplayNameState] = useState("User");
  const [cursorColor, setCursorColor] = useState(DEFAULT_CURSOR_COLOR);
  const [isReady, setIsReady] = useState(false);
  const [isPresenceEnabled, setIsPresenceEnabled] = useState(false);
  const [cursors, setCursors] = useState<CursorData[]>([]);

  const lastPositionRef = useRef({ x: 0, y: 0 });
  const lastUpdateTimeRef = useRef(0);
  const updatePendingRef = useRef(false);
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const storedId = localStorage.getItem("cursor_user_id");
    const resolvedId = storedId || uuidv4();
    if (!storedId) {
      localStorage.setItem("cursor_user_id", resolvedId);
    }

    const storedName = localStorage.getItem("cursor_display_name");
    const resolvedName = storedName || `User-${resolvedId.substring(0, 5)}`;
    if (!storedName) {
      localStorage.setItem("cursor_display_name", resolvedName);
    }

    setUserId(resolvedId);
    setDisplayNameState(resolvedName);
    setCursorColor(getRandomColor());
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!currentUser?.uid) {
      return;
    }

    setUserId(currentUser.uid);

    const preferredName = currentUser.displayName?.trim();
    if (preferredName) {
      setDisplayNameState(preferredName);
      localStorage.setItem("cursor_display_name", preferredName);
    }
  }, [currentUser]);

  useEffect(() => {
    const syncPresenceMode = () => {
      const isLoggedIn = localStorage.getItem("desktop_logged_in") === "true";
      const sessionMode = localStorage.getItem("session_mode");
      const realtimeAuthorized = localStorage.getItem("realtime_authorized") === "true";
      setIsPresenceEnabled(isLoggedIn && sessionMode === "online" && realtimeAuthorized && Boolean(currentUser?.uid));
    };

    syncPresenceMode();
    window.addEventListener("storage", syncPresenceMode);

    const intervalId = window.setInterval(syncPresenceMode, 500);
    return () => {
      window.removeEventListener("storage", syncPresenceMode);
      window.clearInterval(intervalId);
    };
  }, [currentUser]);

  const setDisplayName = useCallback(
    (name: string) => {
      setDisplayNameState(name);
      localStorage.setItem("cursor_display_name", name);

      if (!userId || !isPresenceEnabled || !database) return;

      const cursorRef = ref(database!, `${CURSOR_PATH}/${userId}`);
      set(cursorRef, {
        id: userId,
        displayName: name,
        position: lastPositionRef.current,
        lastActive: Date.now(),
        color: cursorColor,
      });
    },
    [cursorColor, isPresenceEnabled, userId]
  );

  const sendCursorUpdate = useCallback(() => {
    if (!userId || !updatePendingRef.current || !isPresenceEnabled || !database) return;

    updatePendingRef.current = false;
    const now = Date.now();

    const cursorRef = ref(database!, `${CURSOR_PATH}/${userId}`);
    set(cursorRef, {
      id: userId,
      displayName,
      position: lastPositionRef.current,
      lastActive: now,
      color: cursorColor,
    });

    lastUpdateTimeRef.current = now;
  }, [cursorColor, displayName, isPresenceEnabled, userId]);

  const updateCursorPosition = useCallback(
    (x: number, y: number) => {
      if (!userId || !isPresenceEnabled) return;

      const newPosition = { x, y };
      if (getDistance(lastPositionRef.current, newPosition) < MIN_DISTANCE_THRESHOLD) return;

      lastPositionRef.current = newPosition;
      updatePendingRef.current = true;

      const now = Date.now();
      if (now - lastUpdateTimeRef.current >= UPDATE_INTERVAL) {
        sendCursorUpdate();
      }
    },
    [isPresenceEnabled, sendCursorUpdate, userId]
  );

  useEffect(() => {
    if (!isReady || !userId || !isPresenceEnabled || !database) return;

    const cursorsRef = ref(database!, CURSOR_PATH);
    const cursorRef = ref(database!, `${CURSOR_PATH}/${userId}`);

    set(cursorRef, {
      id: userId,
      displayName,
      position: { x: 0, y: 0 },
      lastActive: Date.now(),
      color: cursorColor,
    });

    onDisconnect(cursorRef).remove();

    const cursorsQuery = query(cursorsRef, orderByChild("lastActive"), limitToLast(MAX_USERS));
    const unsubscribe = onValue(cursorsQuery, (snapshot) => {
      if (!snapshot.exists()) {
        setCursors([]);
        return;
      }

      const cursorsData = snapshot.val() as Record<string, CursorData>;
      const cursorsList = Object.values(cursorsData);
      const activeCursors = cursorsList.filter((cursor) => {
        return cursor.id !== userId && Date.now() - cursor.lastActive < INACTIVE_THRESHOLD;
      });

      setCursors(activeCursors);
    });

    const updateInterval = setInterval(() => {
      if (updatePendingRef.current) {
        sendCursorUpdate();
      }
    }, UPDATE_INTERVAL);

    heartbeatIntervalRef.current = setInterval(() => {
      set(cursorRef, {
        id: userId,
        displayName,
        position: lastPositionRef.current,
        lastActive: Date.now(),
        color: cursorColor,
      });
    }, 10000);

    return () => {
      clearInterval(updateInterval);
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
      }
      unsubscribe();
      remove(cursorRef);
    };
  }, [cursorColor, displayName, isPresenceEnabled, isReady, sendCursorUpdate, userId]);

  useEffect(() => {
    if (!isReady || !isPresenceEnabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      updateCursorPosition(e.clientX, e.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isPresenceEnabled, isReady, updateCursorPosition]);

  return (
    <CursorContext.Provider
      value={{
        userId,
        displayName,
        cursors,
        setDisplayName,
        updateCursorPosition,
      }}
    >
      {children}
    </CursorContext.Provider>
  );
}

export function useCursor() {
  const context = useContext(CursorContext);
  if (context === undefined) {
    throw new Error("useCursor must be used within a CursorProvider");
  }
  return context;
}

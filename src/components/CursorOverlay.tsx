"use client";
import { useCursor, CursorData } from "@/context/CursorContext";
import { memo } from "react";

export default function CursorOverlay() {
  const { cursors } = useCursor();

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      {cursors.map((cursor) => (
        <MemoizedRemoteCursor
          key={cursor.id}
          cursor={cursor}
        />
      ))}
    </div>
  );
}

interface RemoteCursorProps {
  cursor: CursorData;
}

// Base RemoteCursor component
function RemoteCursor({ cursor }: RemoteCursorProps) {
  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: `${cursor.position.x}px`,
        top: `${cursor.position.y}px`,
        transform: "translate(0, 0)",
        transition: "left 0.1s linear, top 0.1s linear",
        zIndex: 9999,
        willChange: "left, top", // Optimize for animations
      }}
    >
      <svg
        width="18"
        height="24"
        viewBox="0 0 18 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: "drop-shadow(1px 1px 0 rgba(0,0,0,0.35))" }}
      >
        <path
          d="M1 1L1 20L5.7 15.2L8.6 22L11.1 20.9L8.2 14.1L14.8 14.1L1 1Z"
          fill="black"
        />
        <path
          d="M2.2 2.6L2.2 17.1L5.9 13.2L8.7 19.8L10 19.2L7.2 12.6L12.7 12.6L2.2 2.6Z"
          fill="white"
          stroke="black"
          strokeWidth="0.5"
        />
      </svg>

      <div
        className="absolute whitespace-nowrap px-2 py-1 text-xs font-bold shadow-md select-none"
        style={{
          backgroundColor: cursor.color,
          color: "#FFFFFF",
          left: "14px",
          top: "4px",
          border: "1px solid rgba(0, 0, 0, 0.35)",
        }}
      >
        {cursor.displayName}
      </div>
    </div>
  );
}

// Memoize the RemoteCursor component to prevent unnecessary re-renders
// Only re-render when the cursor's position, color, or displayName changes
const MemoizedRemoteCursor = memo(RemoteCursor, (prevProps, nextProps) => {
  return (
    prevProps.cursor.position.x === nextProps.cursor.position.x &&
    prevProps.cursor.position.y === nextProps.cursor.position.y &&
    prevProps.cursor.color === nextProps.cursor.color &&
    prevProps.cursor.displayName === nextProps.cursor.displayName
  );
});

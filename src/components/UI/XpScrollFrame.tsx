"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import XpResizeGripper from "./XpResizeGripper";
import XpScrollBar from "./XpScrollBar";
import "./XpPrimitives.css";

interface XpScrollFrameProps {
  children: ReactNode;
  allowScrollY?: boolean;
  allowScrollX?: boolean;
  onCannotScroll?: "hide" | "disable";
  onResizeHandleMouseDown?: (event: React.MouseEvent<HTMLDivElement>) => void;
  className?: string;
  style?: CSSProperties;
}

export default function XpScrollFrame({
  children,
  allowScrollY = true,
  allowScrollX = false,
  onCannotScroll = "hide",
  onResizeHandleMouseDown,
  className = "",
  style,
}: XpScrollFrameProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState({
    scrollTop: 0,
    scrollLeft: 0,
    clientHeight: 1,
    clientWidth: 1,
    scrollHeight: 1,
    scrollWidth: 1,
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }

    const update = () => {
      setMetrics({
        scrollTop: viewport.scrollTop,
        scrollLeft: viewport.scrollLeft,
        clientHeight: viewport.clientHeight || 1,
        clientWidth: viewport.clientWidth || 1,
        scrollHeight: viewport.scrollHeight || 1,
        scrollWidth: viewport.scrollWidth || 1,
      });
    };

    update();
    viewport.addEventListener("scroll", update);
    window.addEventListener("resize", update);

    const ResizeObs = typeof ResizeObserver !== "undefined" ? ResizeObserver : null;
    const observer = ResizeObs ? new ResizeObs(update) : null;
    observer?.observe(viewport);
    if (viewport.firstElementChild) {
      observer?.observe(viewport.firstElementChild);
    }

    return () => {
      viewport.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [children]);

  const canScrollY = allowScrollY && metrics.scrollHeight > metrics.clientHeight + 1;
  const canScrollX = allowScrollX && metrics.scrollWidth > metrics.clientWidth + 1;
  const showVertical = allowScrollY && (canScrollY || onCannotScroll === "disable");
  const showHorizontal = allowScrollX && (canScrollX || onCannotScroll === "disable");
  const showCorner = showVertical && showHorizontal;

  const verticalMetrics = useMemo(() => {
    const trackLength = Math.max(0, metrics.clientHeight - 32);
    if (!canScrollY || trackLength <= 0) {
      return { thumbSize: trackLength, thumbOffset: 0 };
    }
    const thumbSize = Math.max(22, Math.round((metrics.clientHeight / metrics.scrollHeight) * trackLength));
    const maxOffset = Math.max(0, trackLength - thumbSize);
    const thumbOffset = Math.round((metrics.scrollTop / (metrics.scrollHeight - metrics.clientHeight)) * maxOffset);
    return { thumbSize, thumbOffset };
  }, [canScrollY, metrics.clientHeight, metrics.scrollHeight, metrics.scrollTop]);

  const horizontalMetrics = useMemo(() => {
    const trackLength = Math.max(0, metrics.clientWidth - 32);
    if (!canScrollX || trackLength <= 0) {
      return { thumbSize: trackLength, thumbOffset: 0 };
    }
    const thumbSize = Math.max(22, Math.round((metrics.clientWidth / metrics.scrollWidth) * trackLength));
    const maxOffset = Math.max(0, trackLength - thumbSize);
    const thumbOffset = Math.round((metrics.scrollLeft / (metrics.scrollWidth - metrics.clientWidth)) * maxOffset);
    return { thumbSize, thumbOffset };
  }, [canScrollX, metrics.clientWidth, metrics.scrollLeft, metrics.scrollWidth]);

  const scrollBy = (deltaX: number, deltaY: number) => {
    viewportRef.current?.scrollBy({ left: deltaX, top: deltaY });
  };

  return (
    <div className={`xp-ui-scroll-frame${showCorner ? " has-corner" : ""} ${className}`.trim()} style={style}>
      <div
        ref={viewportRef}
        className="xp-ui-scroll-frame__viewport"
        style={{
          overflowX: allowScrollX ? "auto" : "hidden",
          overflowY: allowScrollY ? "auto" : "hidden",
        }}
      >
        <div className="xp-ui-scroll-frame__content">{children}</div>
      </div>

      {showVertical ? (
        <div className="xp-ui-scroll-frame__vertical">
          <XpScrollBar
            orientation="vertical"
            thumbSize={verticalMetrics.thumbSize}
            thumbOffset={verticalMetrics.thumbOffset}
            disabled={!canScrollY}
            onStepBackward={() => scrollBy(0, -28)}
            onStepForward={() => scrollBy(0, 28)}
            onThumbOffsetChange={(nextOffset, maxOffset) => {
              const viewport = viewportRef.current;
              if (!viewport) {
                return;
              }
              const ratio = maxOffset > 0 ? nextOffset / maxOffset : 0;
              viewport.scrollTop = ratio * Math.max(0, viewport.scrollHeight - viewport.clientHeight);
            }}
          />
        </div>
      ) : null}

      {showHorizontal ? (
        <div className="xp-ui-scroll-frame__horizontal">
          <XpScrollBar
            orientation="horizontal"
            thumbSize={horizontalMetrics.thumbSize}
            thumbOffset={horizontalMetrics.thumbOffset}
            disabled={!canScrollX}
            onStepBackward={() => scrollBy(-28, 0)}
            onStepForward={() => scrollBy(28, 0)}
            onThumbOffsetChange={(nextOffset, maxOffset) => {
              const viewport = viewportRef.current;
              if (!viewport) {
                return;
              }
              const ratio = maxOffset > 0 ? nextOffset / maxOffset : 0;
              viewport.scrollLeft = ratio * Math.max(0, viewport.scrollWidth - viewport.clientWidth);
            }}
          />
        </div>
      ) : null}

      {showCorner ? (
        <div
          className={`xp-ui-scroll-frame__corner${onResizeHandleMouseDown ? " is-resizable" : ""}`}
          onMouseDown={onResizeHandleMouseDown}
        >
          <XpResizeGripper />
        </div>
      ) : null}
    </div>
  );
}

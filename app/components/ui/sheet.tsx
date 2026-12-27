"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { X } from "lucide-react";
import { cn } from "@/src/lib/utils";

/**
 * Fluid, interruptible spring-driven Sheet/Drawer following Apple Design principles:
 * - Direct 1:1 pointer tracking with setPointerCapture (§2)
 * - Interruptible mid-flight spring solver starting from live presentation value (§3, §4)
 * - Velocity handoff (§5) + Apple's exponential momentum projection (§6)
 * - Rubber-banding past closed/open boundary (§9)
 * - Symmetric enter/exit path (§7) + dimming scrim (§12) + reduced-motion fallback (§14)
 */

interface FluidSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  side?: "right" | "left";
  children: React.ReactNode;
}

function project(initialVelocityPxPerSec: number, decelerationRate = 0.998): number {
  return ((initialVelocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

export function FluidSheet({
  open,
  onClose,
  title,
  subtitle,
  side = "right",
  children,
}: FluidSheetProps) {
  const [exiting, setExiting] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) {
      setExiting(true);
    } else {
      setExiting(false);
    }
  }
  const rendered = open || exiting;
  const panelRef = useRef<HTMLDivElement | null>(null);
  const scrimRef = useRef<HTMLDivElement | null>(null);

  // Live animation state (presentation value in px along dismissal axis)
  const posRef = useRef(0);
  const velRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const grabStartRef = useRef(0);
  const startPosRef = useRef(0);
  const historyRef = useRef<Array<{ pos: number; t: number }>>([]);
  const reducedMotionRef = useRef(false);

  const getPanelSize = useCallback(() => {
    return panelRef.current?.getBoundingClientRect().width || 460;
  }, []);

  const applyTransform = useCallback(
    (offsetPx: number) => {
      const panel = panelRef.current;
      const scrim = scrimRef.current;
      const size = getPanelSize();
      const sign = side === "right" ? 1 : -1;
      const progress = Math.max(0, Math.min(1, 1 - Math.abs(offsetPx) / size));

      if (panel) {
        if (reducedMotionRef.current) {
          panel.style.transform = "translate3d(0, 0, 0)";
          panel.style.opacity = String(progress);
        } else {
          panel.style.transform = `translate3d(${sign * offsetPx}px, 0, 0)`;
          panel.style.opacity = "1";
        }
      }
      if (scrim) {
        scrim.style.opacity = String(progress);
      }
    },
    [getPanelSize, side]
  );

  const stopSpring = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const animateSpringTo = useCallback(
    (target: number, opts: { velocity?: number; dampingRatio?: number; response?: number; onRest?: () => void } = {}) => {
      stopSpring();
      const { velocity = velRef.current, dampingRatio = 1.0, response = 0.34, onRest } = opts;
      targetRef.current = target;
      velRef.current = velocity;

      if (reducedMotionRef.current) {
        posRef.current = target;
        velRef.current = 0;
        applyTransform(target);
        onRest?.();
        return;
      }

      const omega = (2 * Math.PI) / response;
      const stiffness = omega * omega;
      const damping = 2 * dampingRatio * omega;
      let lastTime = performance.now();

      const tick = (now: number) => {
        const frameDt = Math.min(0.064, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        // Sub-step integration keeps spring accurate & fast even on throttled frames
        const steps = 4;
        const dt = frameDt / steps;
        for (let i = 0; i < steps; i++) {
          const disp = posRef.current - targetRef.current;
          const accel = -stiffness * disp - damping * velRef.current;
          velRef.current += accel * dt;
          posRef.current += velRef.current * dt;
        }

        applyTransform(posRef.current);

        if (Math.abs(posRef.current - targetRef.current) < 0.75 && Math.abs(velRef.current) < 5) {
          posRef.current = targetRef.current;
          velRef.current = 0;
          applyTransform(targetRef.current);
          rafRef.current = null;
          onRest?.();
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [applyTransform, stopSpring]
  );

  useEffect(() => {
    reducedMotionRef.current =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (!open && exiting) {
      const size = getPanelSize();
      animateSpringTo(size, {
        dampingRatio: 1.0,
        response: 0.28,
        onRest: () => setExiting(false),
      });
    }
  }, [open, exiting, animateSpringTo, getPanelSize]);

  useEffect(() => {
    if (!rendered || !open) return;
    const size = getPanelSize();
    posRef.current = size;
    applyTransform(size);
    const id = requestAnimationFrame(() => {
      animateSpringTo(0, { dampingRatio: 1.0, response: 0.28 });
    });
    return () => cancelAnimationFrame(id);
  }, [rendered, open, applyTransform, animateSpringTo, getPanelSize]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => () => stopSpring(), [stopSpring]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only drag from header/handle area or horizontal swipe
    if ((e.target as HTMLElement).closest("button, a, input, select, textarea")) return;
    stopSpring();
    draggingRef.current = true;
    grabStartRef.current = e.clientX;
    startPosRef.current = posRef.current;
    historyRef.current = [{ pos: posRef.current, t: performance.now() }];
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const sign = side === "right" ? 1 : -1;
    const rawDelta = (e.clientX - grabStartRef.current) * sign;
    const nextRaw = startPosRef.current + rawDelta;
    const size = getPanelSize();

    // Rubber-band if user drags past fully-open edge (nextRaw < 0)
    const nextPos = nextRaw < 0 ? rubberband(nextRaw, size, 0.25) : nextRaw;
    posRef.current = nextPos;
    applyTransform(nextPos);

    const now = performance.now();
    historyRef.current.push({ pos: nextPos, t: now });
    if (historyRef.current.length > 6) historyRef.current.shift();
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    const history = historyRef.current;
    let velocity = 0;
    if (history.length >= 2) {
      const first = history[0];
      const last = history[history.length - 1];
      const dt = (last.t - first.t) / 1000;
      if (dt > 0.004) velocity = (last.pos - first.pos) / dt;
    }

    const size = getPanelSize();
    const projected = posRef.current + project(velocity, 0.996);

    if (projected > size * 0.42 || velocity > 650) {
      animateSpringTo(size, {
        velocity,
        dampingRatio: 1.0,
        response: 0.28,
        onRest: () => {
          setExiting(false);
          onClose();
        },
      });
    } else {
      // Under-damped slight bounce only when returning from a physical flick (§4)
      animateSpringTo(0, {
        velocity,
        dampingRatio: Math.abs(velocity) > 120 ? 0.84 : 1.0,
        response: 0.32,
      });
    }
  };

  if (!rendered) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label={title || "Detail panel"}
    >
      {/* Dimming scrim (§12) */}
      <div
        ref={scrimRef}
        onClick={onClose}
        style={{ opacity: 0 }}
        className="fixed inset-0 bg-foreground/25 dark:bg-black/60 backdrop-blur-[2px] transition-opacity"
      />

      {/* Sliding translucent panel */}
      <div
        ref={panelRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          "surface-sheet relative z-10 flex h-full w-full max-w-lg flex-col touch-pan-y will-change-transform",
          side === "right" ? "ml-auto border-l border-border/80" : "mr-auto border-r border-border/80"
        )}
      >
        {/* Subtle edge grab-handle affordance */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 hidden h-10 w-1 -translate-y-1/2 rounded-full bg-border/90 sm:block",
            side === "right" ? "left-1.5" : "right-1.5"
          )}
        />
        <div className="flex items-start justify-between gap-4 border-b border-border/70 px-6 py-5 cursor-grab active:cursor-grabbing select-none">
          <div className="min-w-0">
            {title && (
              <h2 className="text-lg font-semibold text-foreground tracking-tight">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="pressable inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </div>
    </div>
  );
}


"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function AmbientBackdrop() {
  const pathname = usePathname();
  const isMapRoute = pathname === "/map" || pathname === "/map/rooms";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (isMapRoute) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isTouch = window.matchMedia("(hover: none)").matches;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 768 ? 14 : 26;
    const nodes = Array.from({ length: count }, (_, i) => ({
      x: ((i * 137.5) % 100) * 0.01 * width,
      y: ((i * 223.1) % 100) * 0.01 * height,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.14 + (i % 5) * 0.03)),
      vy: ((i % 3 === 0 ? 1 : -1) * (0.12 + (i % 4) * 0.03)),
      r: i % 4 === 0 ? 2.1 : 1.4,
    }));

    const pointer = { x: -9999, y: -9999 };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    if (!isTouch && !reducedMotion) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerleave", onLeave);
    }
    window.addEventListener("resize", resize);

    const drawFrame = () => {
      const isDark = document.documentElement.dataset.theme === "dark";
      const nodeColor = isDark
        ? "rgba(59, 130, 246, 0.34)"
        : "rgba(8, 100, 232, 0.22)";
      const lineRgb = isDark ? "59, 130, 246" : "8, 100, 232";

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          if (!isTouch && pointer.x > 0) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1 && dist < 170) {
              n.x += (dx / dist) * 0.25;
              n.y += (dy / dist) * 0.25;
            }
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 155) {
            const alpha = (1 - d / 155) * (isDark ? 0.14 : 0.09);
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [isMapRoute]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
    >
      {/* 1. Interactive Spatial Constellation Lattice */}
      {!isMapRoute && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
        />
      )}

      {/* 2. Vignetted 32px Architectural Coordinate Grid */}
      <div
        className="absolute inset-0 opacity-[0.03] [html[data-theme='dark']_&]:opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--text-primary) 1px, transparent 1px), linear-gradient(to bottom, var(--text-primary) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 75% 70% at 50% 45%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 70% at 50% 45%, black 35%, transparent 100%)",
        }}
      />

      {/* 3. Subtle Soft Directional Light Falloff (static, no neon halos) */}
      <div
        className="absolute -right-28 -top-32 h-[420px] w-[420px] rounded-full opacity-[0.06] [html[data-theme='dark']_&]:opacity-[0.11]"
        style={{
          background:
            "radial-gradient(circle, var(--primary) 0%, transparent 70%)",
        }}
      />

      {/* 4. Subtle Film Grain Overlay */}
      <div
        className="absolute inset-0 opacity-[0.025] [html[data-theme='dark']_&]:opacity-[0.035]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}

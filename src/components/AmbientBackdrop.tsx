"use client";

import React from "react";
import { usePathname } from "next/navigation";

export function AmbientBackdrop() {
  const pathname = usePathname();
  const isMapRoute = pathname === "/map" || pathname === "/map/rooms";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden"
    >
      {/* 1. Vignetted 32px Architectural Coordinate Grid */}
      <div
        className="absolute inset-0 opacity-[0.035] [html[data-theme='dark']_&]:opacity-[0.055]"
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

      {/* 2. Two Drifting Ambient Aurora Blooms (22s ease-in-out) */}
      <div
        className="animate-aurora absolute -right-24 -top-28 h-[420px] w-[420px] rounded-full blur-[90px] opacity-[0.085] [html[data-theme='dark']_&]:opacity-[0.16]"
        style={{
          background:
            "radial-gradient(circle, var(--primary) 0%, transparent 70%)",
        }}
      />
      <div
        className="animate-aurora absolute -bottom-32 -left-24 h-[460px] w-[460px] rounded-full blur-[90px] opacity-[0.075] [html[data-theme='dark']_&]:opacity-[0.14]"
        style={{
          animationDelay: "-11s",
          background:
            "radial-gradient(circle, var(--text-secondary) 0%, transparent 70%)",
        }}
      />

      {/* 3. Corner Precision Gear & Compass Arc (hidden on /map and /map/rooms) */}
      {!isMapRoute && (
        <div className="absolute bottom-24 right-2 h-[125px] w-[125px] opacity-[0.055] [html[data-theme='dark']_&]:opacity-[0.10] md:bottom-4 md:right-4 md:h-[230px] md:w-[230px]">
          <svg
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="animate-orbit-cw-60 h-full w-full"
          >
            <circle
              cx="100"
              cy="100"
              r="90"
              stroke="var(--text-primary)"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <circle
              cx="100"
              cy="100"
              r="72"
              stroke="var(--primary)"
              strokeWidth="1.2"
              strokeDasharray="24 10 6 10"
            />
            <circle
              cx="100"
              cy="100"
              r="52"
              stroke="var(--text-primary)"
              strokeWidth="0.9"
            />
            {/* 12 graduated compass ticks */}
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = 100 + Math.cos(angle) * 78;
              const y1 = 100 + Math.sin(angle) * 78;
              const x2 = 100 + Math.cos(angle) * 88;
              const y2 = 100 + Math.sin(angle) * 88;
              return (
                <line
                  key={i}
                  x1={x1.toFixed(2)}
                  y1={y1.toFixed(2)}
                  x2={x2.toFixed(2)}
                  y2={y2.toFixed(2)}
                  stroke="var(--text-primary)"
                  strokeWidth={i % 3 === 0 ? "1.6" : "0.9"}
                />
              );
            })}
            <path
              d="M100 32L104 46H96L100 32Z"
              fill="var(--primary)"
            />
          </svg>
        </div>
      )}
    </div>
  );
}

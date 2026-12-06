"use client";

import React, { useEffect, useRef } from "react";

interface NodePoint {
  bx: number;
  by: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  isBeacon: boolean;
}

interface Prism {
  xRatio: number;
  yRatio: number;
  w: number;
  h: number;
  depth: number;
  speed: number;
  phase: number;
}

const PRISMS: readonly Prism[] = [
  { xRatio: 0.14, yRatio: 0.24, w: 38, h: 24, depth: 18, speed: 0.4, phase: 0.2 },
  { xRatio: 0.84, yRatio: 0.19, w: 46, h: 28, depth: 22, speed: 0.35, phase: 1.4 },
  { xRatio: 0.22, yRatio: 0.72, w: 32, h: 20, depth: 14, speed: 0.5, phase: 2.3 },
  { xRatio: 0.78, yRatio: 0.68, w: 42, h: 26, depth: 20, speed: 0.3, phase: 3.1 },
  { xRatio: 0.52, yRatio: 0.38, w: 28, h: 18, depth: 14, speed: 0.45, phase: 4.5 },
];

export function CampusInteractiveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      x: width * 0.5,
      y: height * 0.35,
      tx: width * 0.5,
      ty: height * 0.35,
      active: false,
    };

    let scrollProgress = 0;
    let targetScroll = 0;
    let rafId = 0;
    let nodes: NodePoint[] = [];

    const buildNodes = () => {
      const count = width < 768 ? 26 : 48;
      nodes = Array.from({ length: count }, (_, i) => {
        const bx = ((i * 137.5) % 100) / 100;
        const by = (((i * 73.1) + 17) % 100) / 100;
        return {
          bx: bx * width,
          by: by * height,
          x: bx * width,
          y: by * height,
          vx: 0,
          vy: 0,
          size: i % 6 === 0 ? 2.6 : 1.5,
          phase: i * 0.7,
          isBeacon: i % 8 === 0,
        };
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    resize();
    onScroll();

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const drawGrid = (time: number, scroll: number) => {
      const zoom = 1 + scroll * 0.25;
      const pitch = 0.45 + scroll * 0.2;
      const spacing = (width < 768 ? 58 : 76) * zoom;
      const offsetY = (time * 12 + scroll * 220) % spacing;

      ctx.save();
      ctx.strokeStyle = `rgba(37, 99, 235, ${0.11 - scroll * 0.03})`;
      ctx.lineWidth = 1;

      const cx = width * 0.5 + (pointer.x - width * 0.5) * 0.04;
      const horizonY = height * (0.28 - scroll * 0.1);

      // Perspective vertical lines
      for (let x = -width; x <= width * 2; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(cx + (x - cx) * 0.35, horizonY);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Perspective horizontal lines
      for (let y = horizonY; y < height; y += spacing * pitch) {
        const yy = y + (offsetY % (spacing * pitch));
        if (yy < horizonY || yy > height) continue;
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(width, yy);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawRadarRings = (time: number, scroll: number) => {
      const cx = width * (0.25 + scroll * 0.5);
      const cy = height * (0.42 - scroll * 0.12);
      const maxR = Math.min(width, height) * (0.34 + scroll * 0.1);

      ctx.save();
      for (let i = 1; i <= 3; i++) {
        const r = (maxR * i) / 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(34, 211, 238, ${0.08 + i * 0.02})`;
        ctx.setLineDash([4, 8]);
        ctx.lineDashOffset = -time * (8 + i * 4);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    };

    const drawPrisms = (time: number, scroll: number) => {
      ctx.save();
      ctx.lineWidth = 1;
      for (const p of PRISMS) {
        const px =
          p.xRatio * width +
          Math.sin(time * p.speed + p.phase) * 14 +
          (pointer.x - width * 0.5) * -0.025;
        const py =
          p.yRatio * height +
          Math.cos(time * p.speed + p.phase) * 10 -
          scroll * 90;

        const isoY = p.h * 0.5;
        const d = p.depth * (1 + scroll * 0.2);

        ctx.strokeStyle = "rgba(34, 211, 238, 0.16)";
        ctx.fillStyle = "rgba(37, 99, 235, 0.05)";

        // Top diamond face
        ctx.beginPath();
        ctx.moveTo(px, py - isoY);
        ctx.lineTo(px + p.w * 0.5, py);
        ctx.lineTo(px, py + isoY);
        ctx.lineTo(px - p.w * 0.5, py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Extruded vertical edges
        ctx.beginPath();
        ctx.moveTo(px - p.w * 0.5, py);
        ctx.lineTo(px - p.w * 0.5, py + d);
        ctx.lineTo(px, py + isoY + d);
        ctx.lineTo(px + p.w * 0.5, py + d);
        ctx.lineTo(px + p.w * 0.5, py);
        ctx.moveTo(px, py + isoY);
        ctx.lineTo(px, py + isoY + d);
        ctx.stroke();
      }
      ctx.restore();
    };

    const render = (now: number) => {
      const time = now * 0.001;
      scrollProgress += (targetScroll - scrollProgress) * 0.08;
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;

      ctx.clearRect(0, 0, width, height);

      drawGrid(reducedMotion ? 0 : time, scrollProgress);
      drawRadarRings(reducedMotion ? 0 : time, scrollProgress);
      drawPrisms(reducedMotion ? 0 : time, scrollProgress);

      // Telemetry nodes + magnetic cursor vectors
      const radius = width < 768 ? 130 : 210;
      for (const n of nodes) {
        const driftX = reducedMotion
          ? 0
          : Math.sin(time * (0.45 + scrollProgress * 0.35) + n.phase) * 16;
        const driftY = reducedMotion
          ? 0
          : Math.cos(time * (0.4 + scrollProgress * 0.3) + n.phase) * 14 -
            scrollProgress * 60;

        const targetX = n.bx + driftX;
        const targetY = ((n.by + driftY) % height + height) % height;

        const dx = pointer.x - n.x;
        const dy = pointer.y - n.y;
        const dist = Math.hypot(dx, dy);

        if (pointer.active && dist < radius && dist > 1) {
          const force = (1 - dist / radius) * 0.55;
          n.vx += (dx / dist) * force;
          n.vy += (dy / dist) * force;
        }

        n.vx += (targetX - n.x) * 0.04;
        n.vy += (targetY - n.y) * 0.04;
        n.vx *= 0.86;
        n.vy *= 0.86;
        n.x += n.vx;
        n.y += n.vy;

        const nearPointer = pointer.active && dist < radius;
        const alpha = nearPointer
          ? 0.85 * (1 - dist / radius) + 0.2
          : n.isBeacon
            ? 0.55
            : 0.25;

        if (nearPointer) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - dist / radius) * 0.35})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.size, 0, Math.PI * 2);
        ctx.fillStyle = n.isBeacon
          ? `rgba(245, 158, 11, ${alpha})`
          : `rgba(34, 211, 238, ${alpha})`;
        ctx.fill();

        if (n.isBeacon && !reducedMotion) {
          const pulse = (Math.sin(time * 2.4 + n.phase) + 1) * 0.5;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.size + 4 + pulse * 7, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - pulse) * 0.28})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}

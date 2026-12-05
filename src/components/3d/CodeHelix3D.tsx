"use client";
import { useEffect, useState } from "react";
import {
  drawFloorShadow,
  seededRandom,
  useCanvas3D,
  type Scene3D,
} from "./useCanvas3D";

interface CodeHelix3DProps {
  /** Lebar maksimum (px). Default 300 (tinggi = 1.3 x lebar) */
  size?: number;
  className?: string;
  breakpoint?: number;
  label?: string;
}
function useResponsiveSize(overrideSize?: number, breakpoint = 868) {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(min-width: ${breakpoint}px)`);
    const update = () => setIsDesktop(mediaQuery.matches);

    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, [breakpoint]);

  if (typeof overrideSize === "number") return overrideSize;
  return isDesktop ? 300 : 150;
}
const STEPS = 22;
const HELIX_RADIUS = 0.5;
const TWIST = 0.42;

// Bit 0/1 tetap per anak tangga agar tidak berkedip
const BITS = (() => {
  const rand = seededRandom(7);
  return Array.from({ length: STEPS }, () => [
    rand() < 0.5 ? "0" : "1",
    rand() < 0.5 ? "0" : "1",
  ]);
})();

function drawHelix({ ctx, width, height, cx, cy, time, project }: Scene3D) {
  const R = Math.min(width, height / 1.3) * 0.46;
  drawFloorShadow(ctx, cx, cy + R * 1.18, R * 0.5, R * 0.09);

  const strandA: ReturnType<typeof project>[] = [];
  const strandB: ReturnType<typeof project>[] = [];
  for (let i = 0; i < STEPS; i++) {
    const y = -1 + (i / (STEPS - 1)) * 2;
    const a = i * TWIST + time * 0.6;
    strandA.push(
      project(Math.cos(a) * HELIX_RADIUS, y, Math.sin(a) * HELIX_RADIUS, R),
    );
    strandB.push(
      project(
        Math.cos(a + Math.PI) * HELIX_RADIUS,
        y,
        Math.sin(a + Math.PI) * HELIX_RADIUS,
        R,
      ),
    );
  }

  type Item = { z: number; paint: () => void };
  const items: Item[] = [];

  // Anak tangga (pasangan basa) — digambar sebagai 2 setengah batang
  for (let i = 0; i < STEPS; i++) {
    const pa = strandA[i];
    const pb = strandB[i];
    const mx = (pa.sx + pb.sx) / 2;
    const my = (pa.sy + pb.sy) / 2;
    for (const [p, color] of [
      [pa, "29, 78, 216"],
      [pb, "234, 179, 8"],
    ] as const) {
      const z = (p.z + (pa.z + pb.z) / 2) / 2;
      items.push({
        z: z - 0.01,
        paint: () => {
          const depth = Math.max(0.15, (z + 1) / 2);
          ctx.strokeStyle = `rgba(${color}, ${0.25 + depth * 0.55})`;
          ctx.lineWidth = 2.2 * p.scale;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.sx, p.sy);
          ctx.lineTo(mx, my);
          ctx.stroke();
        },
      });
    }
  }

  // Tulang punggung (backbone) kedua untai
  for (const [strand, color] of [
    [strandA, "29, 78, 216"],
    [strandB, "202, 138, 4"],
  ] as const) {
    for (let i = 0; i < STEPS - 1; i++) {
      const p = strand[i];
      const q = strand[i + 1];
      const z = (p.z + q.z) / 2;
      items.push({
        z,
        paint: () => {
          const depth = Math.max(0.15, (z + 1) / 2);
          ctx.strokeStyle = `rgba(${color}, ${0.3 + depth * 0.6})`;
          ctx.lineWidth = 3.2 * ((p.scale + q.scale) / 2);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.sx, p.sy);
          ctx.lineTo(q.sx, q.sy);
          ctx.stroke();
        },
      });
    }
  }

  // Simpul berisi bit 0/1
  for (let i = 0; i < STEPS; i++) {
    for (const [strand, side] of [
      [strandA, 0],
      [strandB, 1],
    ] as const) {
      const p = strand[i];
      items.push({
        z: p.z + 0.01,
        paint: () => {
          const depth = Math.max(0.2, (p.z + 1) / 2);
          const r = 7.5 * p.scale;
          ctx.globalAlpha = 0.35 + depth * 0.65;
          ctx.fillStyle = side === 0 ? "#1D4ED8" : "#FACC15";
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
          ctx.fill();
          if (depth > 0.45) {
            ctx.fillStyle = side === 0 ? "#FACC15" : "#1E293B";
            ctx.font = `700 ${Math.round(9 * p.scale)}px ui-monospace, monospace`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(BITS[i][side], p.sx, p.sy + 0.5);
          }
          ctx.globalAlpha = 1;
        },
      });
    }
  }

  items.sort((a, b) => a.z - b.z);
  for (const item of items) item.paint();
}

/** Heliks ganda berisi bit 0/1 — "DNA" dunia digital. Bisa diputar dengan drag. */
export default function CodeHelix3D({
  size,
  breakpoint = 768,
  className = "",
  label = "Heliks kode biner 3D interaktif",
}: CodeHelix3DProps) {
  const resolvedSize = useResponsiveSize(size, breakpoint);

  const canvasRef = useCanvas3D(drawHelix, {
    maxSize: resolvedSize,
    aspect: 1.3,
    autoSpin: 0.25,
    initialAngleX: 0.18,
    tiltLimit: 0.45,
  });

  return (
    <div
      className={`relative mx-auto  w-full select-none ${className}`}
      style={{ maxWidth: resolvedSize }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="block cursor-grab touch-pan-y active:cursor-grabbing"
      />
    </div>
  );
}

"use client";

import { drawFloorShadow, useCanvas3D, type Scene3D } from "./useCanvas3D";

interface Atom3DProps {
  /** Lebar maksimum (px). Default 360 */
  size?: number;
  className?: string;
  label?: string;
}

// Inti atom: gugus bola kecil (proton biru & neutron kuning)
const NUCLEUS = (() => {
  const balls: { x: number; y: number; z: number; accent: boolean }[] = [];
  const count = 13;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    const spread = i === 0 || i === count - 1 ? 0.1 : 0.16;
    balls.push({ x: Math.cos(t) * r * spread, y: y * spread, z: Math.sin(t) * r * spread, accent: i % 2 === 0 });
  }
  return balls;
})();

// Tiga orbit elektron: lingkaran bidang XZ yang diputar di sumbu Z
const ORBITS = [0, Math.PI / 3, (2 * Math.PI) / 3].map((phi, i) => ({
  cos: Math.cos(phi),
  sin: Math.sin(phi),
  speed: 1.5 + i * 0.35,
  offset: i * 2.1,
}));

function orbitPoint(o: (typeof ORBITS)[number], t: number) {
  const c = Math.cos(t);
  return { x: c * o.cos, y: c * o.sin, z: Math.sin(t) };
}

function drawAtom({ ctx, width, cx, cy, time, project }: Scene3D) {
  const R = width * 0.4;

  drawFloorShadow(ctx, cx, cy + R * 1.08, R * 0.7, R * 0.12);

  // Cahaya lembut di belakang inti
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.55);
  glow.addColorStop(0, "rgba(250, 204, 21, 0.28)");
  glow.addColorStop(1, "rgba(250, 204, 21, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.55, 0, Math.PI * 2);
  ctx.fill();

  type Item = { z: number; paint: () => void };
  const items: Item[] = [];

  // Segmen orbit (ikut diurutkan kedalamannya agar inti bisa menutupi)
  const SEG = 72;
  for (const o of ORBITS) {
    for (let i = 0; i < SEG; i++) {
      const a = orbitPoint(o, (i / SEG) * Math.PI * 2);
      const b = orbitPoint(o, ((i + 1) / SEG) * Math.PI * 2);
      const pa = project(a.x, a.y, a.z, R);
      const pb = project(b.x, b.y, b.z, R);
      const z = (pa.z + pb.z) / 2;
      items.push({
        z,
        paint: () => {
          const depth = Math.max(0.15, (z + 1) / 2);
          ctx.strokeStyle = `rgba(29, 78, 216, ${0.2 + depth * 0.55})`;
          ctx.lineWidth = 1.2 + depth * 1.3;
          ctx.beginPath();
          ctx.moveTo(pa.sx, pa.sy);
          ctx.lineTo(pb.sx, pb.sy);
          ctx.stroke();
        },
      });
    }
  }

  // Bola-bola inti atom
  for (const ball of NUCLEUS) {
    const p = project(ball.x, ball.y, ball.z, R);
    items.push({
      z: p.z,
      paint: () => {
        const r = R * 0.085 * p.scale;
        const g = ctx.createRadialGradient(p.sx - r * 0.35, p.sy - r * 0.35, r * 0.1, p.sx, p.sy, r);
        if (ball.accent) {
          g.addColorStop(0, "#FFF7C2");
          g.addColorStop(0.55, "#FACC15");
          g.addColorStop(1, "#CA8A04");
        } else {
          g.addColorStop(0, "#DBEAFE");
          g.addColorStop(0.55, "#3B6FE8");
          g.addColorStop(1, "#1E3A8A");
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
      },
    });
  }

  // Elektron + jejak cahaya
  for (const o of ORBITS) {
    const t = time * o.speed + o.offset;
    for (let k = 5; k >= 0; k--) {
      const pt = orbitPoint(o, t - k * 0.07);
      const p = project(pt.x, pt.y, pt.z, R);
      const isHead = k === 0;
      items.push({
        z: p.z + 0.001,
        paint: () => {
          const depth = Math.max(0.3, (p.z + 1) / 2);
          if (isHead) {
            const r = R * 0.06 * p.scale;
            const halo = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, r * 2.6);
            halo.addColorStop(0, `rgba(250, 204, 21, ${0.55 * depth})`);
            halo.addColorStop(1, "rgba(250, 204, 21, 0)");
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, r * 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#FACC15";
            ctx.strokeStyle = "#1D4ED8";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = `rgba(234, 179, 8, ${(0.4 - k * 0.06) * depth})`;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, R * (0.045 - k * 0.006) * p.scale, 0, Math.PI * 2);
            ctx.fill();
          }
        },
      });
    }
  }

  items.sort((a, b) => a.z - b.z);
  for (const item of items) item.paint();
}

/** Atom 3D interaktif (inti + 3 orbit elektron). Bisa diputar dengan drag. */
export default function Atom3D({ size = 360, className = "", label = "Model atom 3D interaktif" }: Atom3DProps) {
  const canvasRef = useCanvas3D(drawAtom, {
    maxSize: size,
    autoSpin: 0.35,
    initialAngleX: 0.45,
    tiltLimit: 1.1,
  });

  return (
    <div className={`relative mx-auto w-full select-none ${className}`} style={{ maxWidth: size }}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="block cursor-grab touch-pan-y active:cursor-grabbing"
      />
    </div>
  );
}

"use client";

import { drawFloorShadow, seededRandom, useCanvas3D, type Scene3D } from "./useCanvas3D";

interface NetworkNodes3DProps {
  /** Lebar maksimum (px). Default 380 */
  size?: number;
  /** Jumlah paket data yang berjalan di kabel */
  packets?: number;
  className?: string;
  label?: string;
}

type Node3D = { x: number; y: number; z: number; accent: boolean };

// Titik-titik jaringan (PC/perangkat) tersebar di bola + 1 server di tengah
const { NODES, EDGES } = (() => {
  const rand = seededRandom(2026);
  const count = 28;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const nodes: Node3D[] = [{ x: 0, y: 0, z: 0, accent: true }];
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    const dist = 0.78 + rand() * 0.22;
    nodes.push({ x: Math.cos(t) * r * dist, y: y * dist, z: Math.sin(t) * r * dist, accent: rand() < 0.22 });
  }

  // Sambungkan tiap node ke 3 tetangga terdekat
  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const set = new Set<string>();
  const edges: { a: number; b: number; hub: boolean }[] = [];
  for (let i = 1; i < nodes.length; i++) {
    const near = nodes
      .map((n, j) => ({ j, d: (n.x - nodes[i].x) ** 2 + (n.y - nodes[i].y) ** 2 + (n.z - nodes[i].z) ** 2 }))
      .filter(({ j }) => j !== i && j !== 0)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3);
    for (const { j } of near) {
      const k = key(i, j);
      if (!set.has(k)) {
        set.add(k);
        edges.push({ a: i, b: j, hub: false });
      }
    }
  }
  // Server pusat terhubung ke sebagian perangkat (topologi star + mesh)
  for (let i = 1; i < nodes.length; i += 4) edges.push({ a: 0, b: i, hub: true });

  return { NODES: nodes, EDGES: edges };
})();

function makeDraw(packetCount: number) {
  return function drawNetwork({ ctx, width, cx, cy, time, project }: Scene3D) {
    const R = width * 0.38;
    drawFloorShadow(ctx, cx, cy + R * 1.18, R * 0.75, R * 0.13);

    const proj = NODES.map((n) => project(n.x, n.y, n.z, R));

    // Kabel
    for (const e of EDGES) {
      const pa = proj[e.a];
      const pb = proj[e.b];
      const depth = Math.max(0.12, ((pa.z + pb.z) / 2 + 1) / 2);
      ctx.strokeStyle = e.hub
        ? `rgba(234, 179, 8, ${0.25 + depth * 0.55})`
        : `rgba(29, 78, 216, ${0.12 + depth * 0.45})`;
      ctx.lineWidth = e.hub ? 1.6 : 1;
      ctx.beginPath();
      ctx.moveTo(pa.sx, pa.sy);
      ctx.lineTo(pb.sx, pb.sy);
      ctx.stroke();
    }

    // Paket data berjalan di kabel
    for (let k = 0; k < packetCount; k++) {
      const phase = time * 0.55 + k * 0.618;
      const edge = EDGES[(Math.floor(phase) * 7 + k * 11) % EDGES.length];
      const t = phase - Math.floor(phase);
      const a = NODES[edge.a];
      const b = NODES[edge.b];
      const p = project(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t, R);
      const depth = Math.max(0.3, (p.z + 1) / 2);
      const r = 3.2 * p.scale;
      const halo = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, r * 3);
      halo.addColorStop(0, `rgba(250, 204, 21, ${0.6 * depth})`);
      halo.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(250, 204, 21, ${0.5 + depth * 0.5})`;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Node (diurutkan dari belakang ke depan)
    const order = proj.map((p, i) => ({ p, i })).sort((u, v) => u.p.z - v.p.z);
    for (const { p, i } of order) {
      const node = NODES[i];
      const depth = Math.max(0.2, (p.z + 1) / 2);
      if (i === 0) {
        // Server pusat
        const r = 11 * p.scale;
        const pulse = 1 + Math.sin(time * 2.4) * 0.12;
        ctx.strokeStyle = `rgba(234, 179, 8, ${0.45 - Math.sin(time * 2.4) * 0.15})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r * 1.7 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        const g = ctx.createRadialGradient(p.sx - r * 0.3, p.sy - r * 0.3, 1, p.sx, p.sy, r);
        g.addColorStop(0, "#FFF7C2");
        g.addColorStop(1, "#EAB308");
        ctx.fillStyle = g;
        ctx.strokeStyle = "#1D4ED8";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        continue;
      }
      const r = (node.accent ? 5.4 : 4.2) * p.scale;
      ctx.fillStyle = node.accent
        ? `rgba(250, 204, 21, ${0.35 + depth * 0.65})`
        : `rgba(29, 78, 216, ${0.3 + depth * 0.7})`;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${0.25 + depth * 0.6})`;
      ctx.beginPath();
      ctx.arc(p.sx - r * 0.3, p.sy - r * 0.3, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
  };
}

/**
 * Jaringan komputer 3D: perangkat terhubung kabel, server pusat berdenyut,
 * dan paket data berjalan. Cocok untuk materi Jaringan / Papan Ide.
 */
export default function NetworkNodes3D({
  size = 380,
  packets = 9,
  className = "",
  label = "Visual jaringan komputer 3D interaktif",
}: NetworkNodes3DProps) {
  const canvasRef = useCanvas3D(makeDraw(packets), { maxSize: size, autoSpin: 0.22 });

  return (
    <div className={`relative mx-auto w-full select-none ${className}`} style={{ maxWidth: size }}>
      <div
        aria-hidden="true"
        className="absolute inset-[12%] rounded-full bg-gradient-to-tr from-[#1D4ED8]/12 via-transparent to-[#FACC15]/25 blur-2xl"
      />
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="relative block cursor-grab touch-pan-y active:cursor-grabbing"
      />
    </div>
  );
}

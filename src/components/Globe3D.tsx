"use client";

import { useEffect, useRef } from "react";
import { BookOpen, Code2, Monitor } from "lucide-react";

interface SpherePoint {
  x: number;
  y: number;
  z: number;
  isAccent: boolean;
  size: number;
}

function createFibonacciPoints(count: number): SpherePoint[] {
  const points: SpherePoint[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    points.push({
      x,
      y,
      z,
      isAccent: i % 5 === 0,
      size: i % 7 === 0 ? 2.8 : 1.9,
    });
  }

  return points;
}

const SPHERE_POINTS = createFibonacciPoints(180);

export default function Globe3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = 0;
    let angleY = 0.4;
    let angleX = 0.28;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velocityY = 0.0045;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const size = Math.min(parent.clientWidth, 420);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const project = (x: number, y: number, z: number, radius: number, cx: number, cy: number) => {
      // Rotate around Y
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      // Rotate around X (tilt)
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const perspective = 3.2 / (3.2 - z2);
      return {
        sx: cx + x1 * radius * perspective,
        sy: cy + y2 * radius * perspective,
        z: z2,
        scale: perspective,
      };
    };

    const drawRing = (
      segments: number,
      radius: number,
      cx: number,
      cy: number,
      getPoint: (t: number) => { x: number; y: number; z: number },
      colorRgb: string,
      baseAlpha: number,
      lineWidth: number
    ) => {
      for (let i = 0; i < segments; i++) {
        const t1 = (i / segments) * Math.PI * 2;
        const t2 = ((i + 1) / segments) * Math.PI * 2;
        const p1 = getPoint(t1);
        const p2 = getPoint(t2);
        const proj1 = project(p1.x, p1.y, p1.z, radius, cx, cy);
        const proj2 = project(p2.x, p2.y, p2.z, radius, cx, cy);

        const avgZ = (proj1.z + proj2.z) * 0.5;
        const depthFactor = Math.max(0.12, (avgZ + 1) * 0.5);

        ctx.beginPath();
        ctx.moveTo(proj1.sx, proj1.sy);
        ctx.lineTo(proj2.sx, proj2.sy);
        ctx.strokeStyle = `rgba(${colorRgb}, ${baseAlpha * depthFactor})`;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    };

    const render = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const cx = width / 2;
      const cy = height / 2;
      const radius = width * 0.36;

      ctx.clearRect(0, 0, width, height);

      if (!dragging) {
        angleY += velocityY;
        velocityY += (0.0045 - velocityY) * 0.04;
      }

      // Soft ambient 3D shadow underneath the globe
      const shadowGrad = ctx.createRadialGradient(
        cx,
        cy + radius * 1.18,
        radius * 0.08,
        cx,
        cy + radius * 1.18,
        radius * 0.9
      );
      shadowGrad.addColorStop(0, "rgba(29, 78, 216, 0.20)");
      shadowGrad.addColorStop(1, "rgba(29, 78, 216, 0)");
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + radius * 1.18, radius * 0.85, radius * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Core 3D shaded globe body (warm cream highlight -> royal school blue shadow)
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.34,
        cy - radius * 0.34,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      sphereGrad.addColorStop(0, "#FFFFFF");
      sphereGrad.addColorStop(0.32, "#EFF6FF");
      sphereGrad.addColorStop(0.76, "#BFDBFE");
      sphereGrad.addColorStop(1, "#1D4ED8");

      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // Golden yellow rim highlight on top-left edge
      ctx.strokeStyle = "rgba(234, 179, 8, 0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Latitude parallels
      const latitudes = [-0.6, -0.3, 0, 0.3, 0.6];
      for (const lat of latitudes) {
        const rLat = Math.sqrt(1 - lat * lat);
        drawRing(
          48,
          radius,
          cx,
          cy,
          (t) => ({ x: Math.cos(t) * rLat, y: lat, z: Math.sin(t) * rLat }),
          lat === 0 ? "234, 179, 8" : "29, 78, 216",
          lat === 0 ? 0.7 : 0.35,
          lat === 0 ? 1.8 : 1
        );
      }

      // Longitude meridians
      for (let m = 0; m < 6; m++) {
        const phi = (m / 6) * Math.PI;
        const cosPhi = Math.cos(phi);
        const sinPhi = Math.sin(phi);
        drawRing(
          48,
          radius,
          cx,
          cy,
          (t) => ({
            x: Math.cos(t) * cosPhi,
            y: Math.sin(t),
            z: Math.cos(t) * sinPhi,
          }),
          "29, 78, 216",
          0.32,
          1
        );
      }

      // Outer 3D tilted orbital ring (school yellow)
      drawRing(
        64,
        radius * 1.24,
        cx,
        cy,
        (t) => ({
          x: Math.cos(t),
          y: Math.sin(t) * 0.28,
          z: Math.sin(t) * 0.96,
        }),
        "234, 179, 8",
        0.85,
        2.2
      );

      // Project & depth-sort surface dots
      const projectedPoints = SPHERE_POINTS.map((pt) => ({
        ...project(pt.x, pt.y, pt.z, radius, cx, cy),
        isAccent: pt.isAccent,
        size: pt.size,
      })).sort((a, b) => a.z - b.z);

      for (const p of projectedPoints) {
        const frontFactor = Math.max(0.18, (p.z + 1) * 0.5);
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.size * p.scale, 0, Math.PI * 2);
        if (p.isAccent) {
          ctx.fillStyle = `rgba(234, 179, 8, ${0.25 + frontFactor * 0.75})`;
        } else {
          ctx.fillStyle = `rgba(29, 78, 216, ${0.15 + frontFactor * 0.7})`;
        }
        ctx.fill();
      }

      // Orbiting golden beacon node on outer ring
      const orbitT = angleY * 1.4;
      const orbProj = project(
        Math.cos(orbitT),
        Math.sin(orbitT) * 0.28,
        Math.sin(orbitT) * 0.96,
        radius * 1.24,
        cx,
        cy
      );
      ctx.beginPath();
      ctx.arc(orbProj.sx, orbProj.sy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#FACC15";
      ctx.fill();
      ctx.strokeStyle = "#1D4ED8";
      ctx.lineWidth = 2;
      ctx.stroke();

      animationId = requestAnimationFrame(render);
    };

    const handlePointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      angleY += dx * 0.008;
      angleX = Math.max(-0.65, Math.min(0.65, angleX + dy * 0.006));
      velocityY = dx * 0.0025;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerUp);

    animationId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[390px] items-center justify-center select-none">
      {/* Subtle circular glow backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-6 rounded-full bg-gradient-to-tr from-[#1D4ED8]/15 via-[#FCFBF2]/70 to-[#FACC15]/30 blur-2xl"
      />

      {/* Interactive 3D Globe Canvas */}
      <canvas
        ref={canvasRef}
        aria-label="Bola dunia 3D interaktif portal pembelajaran digital"
        className="relative z-10 cursor-grab active:cursor-grabbing"
      />

      {/* Floating 3D Icon Accents (Komputer, Buku, Kode) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-2 top-8 z-20 flex h-12 w-12 items-center justify-center rounded-2xl border-b-4 border-[#12348C] bg-[#1D4ED8] text-white shadow-lg"
      >
        <Monitor className="h-5 w-5 text-[#FACC15]" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-2 top-14 z-20 flex h-12 w-12 items-center justify-center rounded-2xl border-b-4 border-[#CA8A04] bg-[#FACC15] text-slate-900 shadow-lg"
      >
        <BookOpen className="h-5 w-5 text-[#1D4ED8]" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 right-6 z-20 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E4DEC0] border-b-4 border-b-[#1D4ED8] bg-[#FCFBF2] text-[#1D4ED8] shadow-lg"
      >
        <Code2 className="h-5 w-5" />
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef } from "react";

/**
 * Mesin kecil untuk visual 3D berbasis HTML5 Canvas 2D (100% offline, tanpa
 * library). Menangani: ukuran & devicePixelRatio, loop animasi, putar dengan
 * drag (mouse/sentuh), inersia, prefers-reduced-motion, dan jeda otomatis
 * saat kanvas tidak terlihat di layar (hemat CPU untuk PC lab).
 */

export interface Projected {
  sx: number;
  sy: number;
  /** Kedalaman setelah rotasi: -1 (belakang) .. 1 (depan) */
  z: number;
  /** Faktor perspektif (lebih besar = lebih dekat) */
  scale: number;
}

export interface Scene3D {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  cx: number;
  cy: number;
  angleX: number;
  angleY: number;
  /** Detik berjalan (berhenti jika pengguna memilih reduced motion) */
  time: number;
  /** Rotasi (angleY lalu angleX) + proyeksi perspektif ke layar */
  project: (x: number, y: number, z: number, radius: number) => Projected;
}

export interface Canvas3DOptions {
  /** Lebar maksimum kanvas dalam px */
  maxSize?: number;
  /** Rasio tinggi / lebar */
  aspect?: number;
  /** Kecepatan putar otomatis (radian per detik) */
  autoSpin?: number;
  initialAngleX?: number;
  initialAngleY?: number;
  /** Batas kemiringan atas-bawah saat di-drag (radian) */
  tiltLimit?: number;
  /** Jarak kamera; makin kecil makin dramatis perspektifnya */
  camera?: number;
}

export function rotateProject(
  x: number,
  y: number,
  z: number,
  angleX: number,
  angleY: number,
  radius: number,
  cx: number,
  cy: number,
  camera = 3.2
): Projected {
  const cosY = Math.cos(angleY);
  const sinY = Math.sin(angleY);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;

  const cosX = Math.cos(angleX);
  const sinX = Math.sin(angleX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  const scale = camera / (camera - z2);
  return { sx: cx + x1 * radius * scale, sy: cy + y2 * radius * scale, z: z2, scale };
}

/** Bayangan elips lembut di bawah objek agar terkesan melayang. */
export function drawFloorShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rgb = "29, 78, 216",
  alpha = 0.2
) {
  const grad = ctx.createRadialGradient(cx, cy, rx * 0.05, cx, cy, rx);
  grad.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  grad.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** PRNG deterministik agar bentuk acak selalu sama di setiap muat ulang. */
export function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function useCanvas3D(draw: (scene: Scene3D) => void, options: Canvas3DOptions = {}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef(draw);

  useEffect(() => {
    drawRef.current = draw;
  });

  const {
    maxSize = 420,
    aspect = 1,
    autoSpin = 0.27,
    initialAngleX = 0.28,
    initialAngleY = 0.4,
    tiltLimit = 0.65,
    camera = 3.2,
  } = options;

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const baseSpin = reduceMotion ? 0 : autoSpin;

    let width = 0;
    let height = 0;
    let angleX = initialAngleX;
    let angleY = initialAngleY;
    let velocity = baseSpin;
    let elapsed = 0;
    let lastTime = 0;
    let rafId = 0;
    let running = false;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastMoveTime = 0;

    const resize = () => {
      width = Math.max(1, Math.min(parent.clientWidth, maxSize));
      height = width * aspect;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (x: number, y: number, z: number, radius: number) =>
      rotateProject(x, y, z, angleX, angleY, radius, width / 2, height / 2, camera);

    const frame = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;

      if (!dragging) {
        angleY += velocity * dt;
        velocity += (baseSpin - velocity) * Math.min(1, dt * 2.4);
      }
      if (!reduceMotion) elapsed += dt;

      ctx.clearRect(0, 0, width, height);
      drawRef.current({
        ctx,
        width,
        height,
        cx: width / 2,
        cy: height / 2,
        angleX,
        angleY,
        time: elapsed,
        project,
      });

      if (running) rafId = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      lastTime = 0;
      rafId = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      lastMoveTime = performance.now();
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const dt = Math.max((now - lastMoveTime) / 1000, 0.008);
      angleY += dx * 0.008;
      angleX = Math.max(-tiltLimit, Math.min(tiltLimit, angleX + dy * 0.006));
      velocity = Math.max(-6, Math.min(6, (dx * 0.008) / dt));
      lastX = e.clientX;
      lastY = e.clientY;
      lastMoveTime = now;
      if (!running) frame(now);
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      if (performance.now() - lastMoveTime > 120) velocity = baseSpin;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    };

    resize();
    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!running) frame(performance.now());
    });
    resizeObserver.observe(parent);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { rootMargin: "80px" }
    );
    visibilityObserver.observe(canvas);

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    return () => {
      stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
    };
  }, [maxSize, aspect, autoSpin, initialAngleX, initialAngleY, tiltLimit, camera]);

  return canvasRef;
}

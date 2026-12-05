"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Cpu, Globe, Network, Puzzle, Sheet, Terminal } from "lucide-react";

export interface CubeFace {
  label: string;
  /** Elemen ikon, mis. <Puzzle />. Aman dikirim dari Server Component. */
  icon: ReactNode;
}

interface IconCube3DProps {
  /** Panjang sisi kubus (px). Default 170 */
  size?: number;
  /** 6 sisi kubus (urutan: depan, kanan, belakang, kiri, atas, bawah) */
  faces?: CubeFace[];
  className?: string;
}

const DEFAULT_FACES: CubeFace[] = [
  { label: "Scratch", icon: <Puzzle /> },
  { label: "Python", icon: <Terminal /> },
  { label: "Spreadsheet", icon: <Sheet /> },
  { label: "Jaringan", icon: <Network /> },
  { label: "Web HTML", icon: <Globe /> },
  { label: "Komputer", icon: <Cpu /> },
];

const FACE_TRANSFORMS = [
  "rotateY(0deg)",
  "rotateY(90deg)",
  "rotateY(180deg)",
  "rotateY(-90deg)",
  "rotateX(90deg)",
  "rotateX(-90deg)",
];

/**
 * Kubus 3D murni CSS (transform-style: preserve-3d) dengan ikon materi di
 * tiap sisi. Berputar otomatis, bisa di-drag, dan berhenti saat di-hover.
 */
export default function IconCube3D({ size = 100, faces = DEFAULT_FACES, className = "" }: IconCube3DProps) {
  const cubeRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cube = cubeRef.current;
    const scene = sceneRef.current;
    if (!cube || !scene) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const baseSpin = reduceMotion ? 0 : 22; // derajat per detik
    let rotX = -22;
    let rotY = 35;
    let velocity = baseSpin;
    let hovering = false;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;
    let rafId = 0;

    const apply = () => {
      cube.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    };

    const frame = (now: number) => {
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;
      if (!dragging) {
        const target = hovering ? 0 : baseSpin;
        velocity += (target - velocity) * Math.min(1, dt * 3);
        rotY += velocity * dt;
      }
      apply();
      rafId = requestAnimationFrame(frame);
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      scene.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.5;
      rotX = Math.max(-70, Math.min(70, rotX - (e.clientY - lastY) * 0.4));
      velocity = (e.clientX - lastX) * 8;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (scene.hasPointerCapture(e.pointerId)) scene.releasePointerCapture(e.pointerId);
    };
    const onEnter = () => (hovering = true);
    const onLeave = () => (hovering = false);

    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(rafId);
      if (entry.isIntersecting) {
        lastTime = 0;
        rafId = requestAnimationFrame(frame);
      }
    });
    observer.observe(scene);

    scene.addEventListener("pointerdown", onDown);
    scene.addEventListener("pointermove", onMove);
    scene.addEventListener("pointerup", onUp);
    scene.addEventListener("pointercancel", onUp);
    scene.addEventListener("pointerenter", onEnter);
    scene.addEventListener("pointerleave", onLeave);
    apply();

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      scene.removeEventListener("pointerdown", onDown);
      scene.removeEventListener("pointermove", onMove);
      scene.removeEventListener("pointerup", onUp);
      scene.removeEventListener("pointercancel", onUp);
      scene.removeEventListener("pointerenter", onEnter);
      scene.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const half = size / 2;

  return (
    <div
      className={`relative mx-auto flex select-none items-center justify-center ${className}`}
      style={{ width: size * 1.6, height: size * 1.75 }}
    >
      <div
        ref={sceneRef}
        role="img"
        aria-label={`Kubus 3D materi: ${faces.map((f) => f.label).join(", ")}`}
        className="relative cursor-grab touch-pan-y active:cursor-grabbing"
        style={{ width: size, height: size, perspective: size * 5 }}
      >
        <div
          ref={cubeRef}
          className="relative h-full w-full"
          style={{ transformStyle: "preserve-3d" }}
        >
          {faces.slice(0, 6).map((face, i) => {
            const isBlue = i % 2 === 0;
            return (
              <div
                key={face.label}
                aria-hidden="true"
                className={`absolute inset-0 flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 ${
                  isBlue
                    ? "border-[#12348C] bg-gradient-to-br from-[#2B5CE6] to-[#1E40AF] text-white"
                    : "border-[#CA8A04] bg-gradient-to-br from-[#FDE047] to-[#EAB308] text-[#1E293B]"
                }`}
                style={{
                  transform: `${FACE_TRANSFORMS[i]} translateZ(${half}px)`,
                  boxShadow: "inset 0 0 0 6px rgba(255,255,255,0.12), inset 0 -10px 24px rgba(0,0,0,0.12)",
                }}
              >
                <span
                  className={`flex items-center justify-center rounded-xl [&>svg]:h-1/2 [&>svg]:w-1/2 ${
                    isBlue ? "bg-white/15 text-[#FACC15]" : "bg-white/45 text-[#1D4ED8]"
                  }`}
                  style={{ width: size * 0.36, height: size * 0.36 }}
                >
                  {face.icon}
                </span>
                <span className="text-sm font-extrabold tracking-wide">{face.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bayangan lantai */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[4%] left-1/2 h-[10%] w-[60%] -translate-x-1/2 rounded-[50%] bg-[#1D4ED8]/20 blur-md"
      />
    </div>
  );
}

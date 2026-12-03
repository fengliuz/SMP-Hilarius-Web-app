"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

interface TiltCard3DProps {
  children: ReactNode;
  /** Kemiringan maksimum (derajat). Default 10 */
  maxTilt?: number;
  /** Tampilkan kilau cahaya yang mengikuti kursor */
  glare?: boolean;
  /** Sudut kilau agar sama dengan sudut kartu. Default "rounded-2xl" */
  glareRadius?: string;
  className?: string;
}

/**
 * Pembungkus kartu yang miring mengikuti posisi kursor (efek 3D parallax).
 * Bungkus kartu apa saja: <TiltCard3D><div className="...">...</div></TiltCard3D>
 * Elemen anak yang diberi class "tilt-pop" akan tampak melayang di depan.
 */
export default function TiltCard3D({
  children,
  maxTilt = 10,
  glare = true,
  glareRadius = "rounded-2xl",
  className = "",
}: TiltCard3DProps) {
  const innerRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = innerRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.transform = `rotateX(${(0.5 - py) * maxTilt * 2}deg) rotateY(${(px - 0.5) * maxTilt * 2}deg)`;
    if (glareRef.current) {
      glareRef.current.style.opacity = "1";
      glareRef.current.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.45), rgba(255,255,255,0) 55%)`;
    }
  };

  const handleLeave = () => {
    if (innerRef.current) innerRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    if (glareRef.current) glareRef.current.style.opacity = "0";
  };

  return (
    <div
      className={`[perspective:1000px] ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div
        ref={innerRef}
        className="relative transition-transform duration-200 ease-out will-change-transform motion-reduce:transform-none! [transform-style:preserve-3d] [&_.tilt-pop]:[transform:translateZ(40px)]"
      >
        {children}
        {glare && (
          <div
            ref={glareRef}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 ${glareRadius}`}
          />
        )}
      </div>
    </div>
  );
}

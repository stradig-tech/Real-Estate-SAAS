"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HeroBackgroundSliderProps {
  images: string[];
  intervalMs?: number;
}

export function HeroBackgroundSlider({ images, intervalMs = 5500 }: HeroBackgroundSliderProps) {
  const safeImages = images.length > 0 ? images : ["/images/slider/slider-1.jpg"];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (safeImages.length <= 1 || paused) return;
    const t = setInterval(() => {
      setActive((i) => (i + 1) % safeImages.length);
    }, intervalMs);
    return () => clearInterval(t);
  }, [safeImages.length, intervalMs, paused]);

  const go = (delta: -1 | 1) => {
    setActive((i) => (i + delta + safeImages.length) % safeImages.length);
  };

  return (
    <div
      className="position-absolute top-0 start-0 w-100 h-100 overflow-hidden"
      style={{ zIndex: 0 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {safeImages.map((src, idx) => (
        <div
          key={`${src}-${idx}`}
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${src})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: idx === active ? 1 : 0,
            transform: idx === active ? "scale(1.03)" : "scale(1)",
            transition: "opacity 1.1s ease-in-out, transform 6s ease-out",
          }}
        />
      ))}

      <div className="hl-hero-overlay" />

      {safeImages.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous hero slide"
            className="btn btn-sm rounded-circle position-absolute top-50 start-0 translate-middle-y ms-3 d-none d-md-flex align-items-center justify-content-center"
            style={{
              zIndex: 3,
              width: 40,
              height: 40,
              background: "rgba(15, 23, 42, 0.35)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.28)",
              backdropFilter: "blur(6px)",
            }}
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next hero slide"
            className="btn btn-sm rounded-circle position-absolute top-50 end-0 translate-middle-y me-3 d-none d-md-flex align-items-center justify-content-center"
            style={{
              zIndex: 3,
              width: 40,
              height: 40,
              background: "rgba(15, 23, 42, 0.35)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.28)",
              backdropFilter: "blur(6px)",
            }}
          >
            <ChevronRight size={18} />
          </button>

          <div
            className="position-absolute bottom-0 start-50 translate-middle-x mb-3 d-flex gap-2"
            style={{ zIndex: 3 }}
            role="tablist"
            aria-label="Hero background slides"
          >
            {safeImages.map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === active}
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setActive(idx)}
                style={{
                  width: idx === active ? 28 : 10,
                  height: 8,
                  borderRadius: 99,
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  background: idx === active ? "#ffffff" : "rgba(255,255,255,0.45)",
                  transition: "all 0.25s ease",
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

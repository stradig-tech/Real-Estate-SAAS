"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

interface Props {
  title: string;
  images: string[];
  variant: string;
}

export function PropertyGalleryLightbox({ title, images, variant }: Props) {
  const safeImages = images.length > 0 ? images : ["/images/home/house-1.jpg"];
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % safeImages.length));
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i === null ? 0 : (i - 1 + safeImages.length) % safeImages.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, safeImages.length]);

  const openAt = (idx: number) => setLightboxIdx(idx);

  return (
    <>
      {variant === "V2_CAROUSEL" ? (
        <div className="d-flex gap-3 overflow-auto pb-2 mb-4">
          {safeImages.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => openAt(i)}
              className="p-0 border-0 bg-transparent position-relative flex-shrink-0 hl-gallery-carousel-item"
              style={{ width: "62%", minWidth: 320, cursor: "pointer" }}
            >
              <img
                src={img}
                alt={`${title} photo ${i + 1}`}
                className="w-100 rounded-4 shadow-sm"
                style={{ height: 420, objectFit: "cover" }}
              />
            </button>
          ))}
        </div>
      ) : variant === "V4_STAGE_THUMBS" ? (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => openAt(stageIdx)}
            className="p-0 border-0 bg-transparent position-relative w-100 mb-2"
            style={{ cursor: "pointer" }}
          >
            <img
              src={safeImages[stageIdx]}
              alt={title}
              className="w-100 rounded-4 shadow-sm hl-gallery-hero-img"
              style={{ height: 460, objectFit: "cover" }}
            />
            <span className="position-absolute bottom-0 end-0 m-3 badge bg-dark bg-opacity-75 px-3 py-2 rounded-pill d-inline-flex align-items-center gap-1">
              <Expand size={13} /> View Fullscreen ({stageIdx + 1}/{safeImages.length})
            </span>
          </button>
          <div className="d-flex gap-2 overflow-auto">
            {safeImages.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setStageIdx(i)}
                className={`p-1 rounded-3 border bg-white ${i === stageIdx ? "border-primary" : "opacity-75"}`}
                style={{ borderWidth: i === stageIdx ? 2 : 1, cursor: "pointer" }}
              >
                <img src={img} alt={`Thumb ${i + 1}`} className="rounded-2" style={{ width: 128, height: 84, objectFit: "cover" }} />
              </button>
            ))}
          </div>
        </div>
      ) : variant === "V3_MASONRY" ? (
        <div className="row g-2 mb-4">
          <div className="col-lg-5">
            <button type="button" onClick={() => openAt(0)} className="p-0 border-0 bg-transparent w-100 h-100" style={{ cursor: "pointer" }}>
              <img src={safeImages[0]} alt={title} className="w-100 h-100 rounded-4 shadow-sm hl-gallery-hero-img" style={{ minHeight: 420, maxHeight: 460, objectFit: "cover" }} />
            </button>
          </div>
          <div className="col-lg-4">
            <div className="d-flex flex-column gap-2 h-100 hl-gallery-thumb-grid">
              {safeImages.slice(1, 3).map((img, i) => (
                <button key={i} type="button" onClick={() => openAt(i + 1)} className="p-0 border-0 bg-transparent flex-fill" style={{ cursor: "pointer" }}>
                  <img src={img} alt={`${title} ${i + 2}`} className="w-100 h-100 rounded-4 shadow-sm" style={{ minHeight: 206, maxHeight: 226, objectFit: "cover" }} />
                </button>
              ))}
            </div>
          </div>
          <div className="col-lg-3 d-none d-lg-block">
            <button type="button" onClick={() => openAt(Math.min(3, safeImages.length - 1))} className="p-0 border-0 bg-transparent w-100 h-100 position-relative" style={{ cursor: "pointer" }}>
              <img src={safeImages[3] || safeImages[0]} alt={`${title} gallery`} className="w-100 h-100 rounded-4 shadow-sm" style={{ minHeight: 420, maxHeight: 460, objectFit: "cover" }} />
              <span className="position-absolute bottom-0 end-0 m-3 badge bg-dark bg-opacity-75 px-3 py-2 rounded-pill">
                +{safeImages.length} Photos
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="row g-2 mb-4">
          <div className="col-lg-6">
            <button type="button" onClick={() => openAt(0)} className="p-0 border-0 bg-transparent w-100 position-relative" style={{ cursor: "pointer" }}>
              <img src={safeImages[0]} alt={title} className="w-100 rounded-4 shadow-sm hl-gallery-hero-img" style={{ height: 440, objectFit: "cover" }} />
              <span className="position-absolute bottom-0 start-0 m-3 badge bg-dark bg-opacity-75 px-3 py-2 rounded-pill d-inline-flex align-items-center gap-1">
                <Expand size={13} /> {safeImages.length} Photos
              </span>
            </button>
          </div>
          <div className="col-lg-6">
            <div className="row g-2 hl-gallery-thumb-grid">
              {safeImages.slice(1, 5).map((img, i) => (
                <div key={i} className="col-6">
                  <button type="button" onClick={() => openAt(i + 1)} className="p-0 border-0 bg-transparent w-100" style={{ cursor: "pointer" }}>
                    <img src={img} alt={`${title} ${i + 2}`} className="w-100 rounded-4 shadow-sm" style={{ height: 216, objectFit: "cover" }} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {lightboxIdx !== null && (
        <div className="hl-lightbox" role="dialog" aria-modal="true" aria-label="Property Photo Viewer">
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="hl-lightbox-btn"
            style={{ top: 24, right: 24, transform: "none" }}
            aria-label="Close gallery"
          >
            <X size={22} />
          </button>
          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx - 1 + safeImages.length) % safeImages.length)}
                className="hl-lightbox-btn"
                style={{ left: 24 }}
                aria-label="Previous photo"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % safeImages.length)}
                className="hl-lightbox-btn"
                style={{ right: 24 }}
                aria-label="Next photo"
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}
          <img src={safeImages[lightboxIdx]} alt={`${title} ${lightboxIdx + 1}`} />
          <div className="text-white-50 small mt-3">
            {title} — Photo {lightboxIdx + 1} of {safeImages.length} (Use ← / → or Esc)
          </div>
        </div>
      )}
    </>
  );
}

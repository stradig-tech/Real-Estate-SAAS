"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Bath, BedDouble, MapPin, Maximize2, X } from "lucide-react";
import { formatPrice } from "@/lib/format";

export interface MapPropertyPin {
  id: string;
  slug: string;
  title: string;
  price: number;
  currency: string;
  pricePeriod: "TOTAL" | "MONTH" | "YEAR";
  address: string;
  cityName: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  images: string[];
  purpose: "FOR_SALE" | "FOR_RENT";
}

interface InteractivePropertyMapProps {
  properties: MapPropertyPin[];
  highlightedId?: string | null;
  height?: number | string;
}

/**
 * Zero-API-key interactive geographic cluster/pin map that replaces legacy `eval()`-packed infobox.min.js.
 * Projects real lat/lng coordinates with hover sync & popup card.
 * Plug in Google Maps or Mapbox by setting NEXT_PUBLIC_MAPS_PROVIDER in `.env`.
 */
export function InteractivePropertyMap({
  properties,
  highlightedId,
  height = 540,
}: InteractivePropertyMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(properties[0]?.id ?? null);

  const bounds = useMemo(() => {
    if (properties.length === 0) {
      return { minLat: 24, maxLat: 49, minLng: -125, maxLng: -66 };
    }
    const lats = properties.map((p) => p.latitude);
    const lngs = properties.map((p) => p.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const latPad = Math.max(1.5, (maxLat - minLat) * 0.22);
    const lngPad = Math.max(2.5, (maxLng - minLng) * 0.18);
    return {
      minLat: minLat - latPad,
      maxLat: maxLat + latPad,
      minLng: minLng - lngPad,
      maxLng: maxLng + lngPad,
    };
  }, [properties]);

  const activeId = highlightedId || selectedId;
  const activeProp = properties.find((p) => p.id === activeId) ?? null;

  const project = (lat: number, lng: number) => {
    const x = ((lng - bounds.minLng) / Math.max(0.001, bounds.maxLng - bounds.minLng)) * 84 + 8;
    const y = (1 - (lat - bounds.minLat) / Math.max(0.001, bounds.maxLat - bounds.minLat)) * 72 + 12;
    return { x: Math.min(92, Math.max(8, x)), y: Math.min(84, Math.max(14, y)) };
  };

  return (
    <div className="hl-map-container" style={{ height }}>
      <div className="hl-map-grid" />

      {/* Decorative topographic contour rings */}
      <svg
        viewBox="0 0 800 500"
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{ opacity: 0.35, pointerEvents: "none" }}
        preserveAspectRatio="none"
      >
        <path d="M-20,380 Q180,260 360,340 T820,250" fill="none" stroke="#93c5fd" strokeWidth="3" />
        <path d="M-20,200 Q220,110 440,190 T820,120" fill="none" stroke="#a5b4fc" strokeWidth="2" strokeDasharray="8 6" />
        <circle cx="170" cy="280" r="95" fill="rgba(21,99,223,0.06)" />
        <circle cx="620" cy="210" r="110" fill="rgba(16,185,129,0.06)" />
      </svg>

      {/* Top status badge */}
      <div
        className="position-absolute top-0 start-0 m-3 px-3 py-2 bg-white rounded-pill shadow-sm border small fw-6 d-flex align-items-center gap-2"
        style={{ zIndex: 15 }}
      >
        <MapPin size={14} className="text-primary" />
        <span>{properties.length} live listings plotted</span>
      </div>

      {/* Price pins */}
      {properties.map((prop) => {
        const pos = project(prop.latitude, prop.longitude);
        const isActive = activeId === prop.id;
        return (
          <button
            key={prop.id}
            type="button"
            onClick={() => setSelectedId(prop.id)}
            className={`hl-map-pin ${isActive ? "active" : ""}`}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            title={prop.title}
          >
            {prop.price >= 1_000_000
              ? `$${(prop.price / 1_000_000).toFixed(2)}M`
              : prop.price >= 10_000
              ? `$${Math.round(prop.price / 1000)}K`
              : `$${prop.price.toLocaleString()}`}
          </button>
        );
      })}

      {/* Active listing popup card */}
      {activeProp && (
        <div className="hl-map-popup">
          <img
            src={activeProp.images[0] || "/images/home/house-1.jpg"}
            alt={activeProp.title}
            style={{ width: 112, height: 96, objectFit: "cover", borderRadius: 10, flexShrink: 0 }}
          />
          <div className="flex-grow-1 min-w-0 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-start justify-content-between gap-2">
                <Link
                  href={`/properties/${activeProp.slug}`}
                  className="fw-7 text-dark text-decoration-none small text-truncate"
                >
                  {activeProp.title}
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="btn btn-sm p-0 border-0 text-muted"
                  aria-label="Close popup"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="text-muted" style={{ fontSize: 12 }}>
                {activeProp.cityName}
              </div>
            </div>
            <div className="d-flex gap-2 text-muted" style={{ fontSize: 11 }}>
              <span className="d-flex align-items-center gap-1"><BedDouble size={12} /> {activeProp.bedrooms}</span>
              <span className="d-flex align-items-center gap-1"><Bath size={12} /> {activeProp.bathrooms}</span>
              <span className="d-flex align-items-center gap-1"><Maximize2 size={12} /> {activeProp.areaSqft}</span>
            </div>
            <div className="d-flex align-items-center justify-content-between">
              <strong className="text-primary small">
                {formatPrice(activeProp.price, activeProp.currency, activeProp.pricePeriod)}
              </strong>
              <Link href={`/properties/${activeProp.slug}`} className="small fw-6 text-decoration-none">
                Details →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

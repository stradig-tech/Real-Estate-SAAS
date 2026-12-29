"use client";

import React, { useState } from "react";
import { List, Map } from "lucide-react";
import { PropertyCard, type EnrichedPropertyCardData } from "@/components/property/PropertyCard";
import { InteractivePropertyMap, type MapPropertyPin } from "@/components/map/InteractivePropertyMap";

interface SplitExplorerProps {
  title?: string;
  properties: (EnrichedPropertyCardData & MapPropertyPin)[];
  savedIds: string[];
}

export function SplitExplorerSection({ title, properties, savedIds }: SplitExplorerProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [view, setView] = useState<"split" | "grid">("split");
  const [mobilePane, setMobilePane] = useState<"list" | "map">("list");

  return (
    <div className="container-fluid px-lg-4 px-3 py-4 pb-5">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <div>
          <h4 className="fw-8 mb-0">{title || "Recommended for you"}</h4>
          <span className="small text-muted">{properties.length} verified properties available</span>
        </div>
        <div className="btn-group btn-group-sm d-none d-lg-inline-flex">
          <button
            type="button"
            onClick={() => setView("split")}
            className={`btn ${view === "split" ? "btn-primary" : "btn-outline-secondary"}`}
          >
            Split Map
          </button>
          <button
            type="button"
            onClick={() => setView("grid")}
            className={`btn ${view === "grid" ? "btn-primary" : "btn-outline-secondary"}`}
          >
            Full Grid
          </button>
        </div>
      </div>

      <div className="row g-4">
        <div className={`${view === "split" ? "col-xl-7 col-lg-6" : "col-12"} ${mobilePane === "map" ? "d-none d-lg-block" : ""}`}>
          <div className="row g-3">
            {properties.map((prop) => (
              <div
                key={prop.id}
                className={view === "split" ? "col-xxl-6 col-md-6" : "col-xl-3 col-lg-4 col-md-6"}
              >
                <PropertyCard
                  property={prop}
                  initialSaved={savedIds.includes(prop.id)}
                  isHighlighted={hoveredId === prop.id}
                  onHover={setHoveredId}
                />
              </div>
            ))}
          </div>
        </div>
        {view === "split" && (
          <div className={`col-xl-5 col-lg-6 ${mobilePane === "list" ? "d-none d-lg-block" : ""}`}>
            <div style={{ position: "sticky", top: 94 }}>
              <InteractivePropertyMap
                properties={properties}
                highlightedId={hoveredId}
                height="calc(100vh - 140px)"
              />
            </div>
          </div>
        )}
      </div>

      {view === "split" && (
        <button
          type="button"
          onClick={() => setMobilePane((p) => (p === "list" ? "map" : "list"))}
          className="btn btn-dark rounded-pill px-4 py-2 fw-6 d-inline-flex d-lg-none align-items-center gap-2 hl-mobile-map-toggle"
        >
          {mobilePane === "list" ? (
            <><Map size={16} /> Show Map ({properties.length})</>
          ) : (
            <><List size={16} /> Show List ({properties.length})</>
          )}
        </button>
      )}
    </div>
  );
}

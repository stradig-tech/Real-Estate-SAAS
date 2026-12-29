"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PropertyCard, type EnrichedPropertyCardData } from "@/components/property/PropertyCard";
import type { PropertyTypeItem } from "@/types/domain";

interface Props {
  subtitle?: string;
  title?: string;
  properties: (EnrichedPropertyCardData & { propertyTypeSlug: string })[];
  propertyTypes: PropertyTypeItem[];
  savedIds: string[];
  limit?: number;
}

export function FeaturedPropertiesSection({
  subtitle,
  title,
  properties,
  propertyTypes,
  savedIds,
  limit = 6,
}: Props) {
  const [activeType, setActiveType] = useState("all");
  const filtered =
    activeType === "all"
      ? properties.slice(0, limit)
      : properties.filter((p) => p.propertyTypeSlug === activeType).slice(0, limit);

  return (
    <div>
      <div className="text-center mb-4">
        {subtitle && <div className="hl-section-title-sub">{subtitle}</div>}
        <h2 className="fw-8 mb-3">{title || "Recommended For You"}</h2>
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <button
            type="button"
            onClick={() => setActiveType("all")}
            className={`btn btn-sm rounded-pill px-4 fw-6 ${
              activeType === "all" ? "btn-primary" : "btn-light border"
            }`}
          >
            View All
          </button>
          {propertyTypes.slice(0, 5).map((pt) => (
            <button
              key={pt.id}
              type="button"
              onClick={() => setActiveType(pt.slug)}
              className={`btn btn-sm rounded-pill px-4 fw-6 ${
                activeType === pt.slug ? "btn-primary" : "btn-light border"
              }`}
            >
              {pt.name}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-5 text-muted bg-light rounded-4">
          No published listings in this category yet.
        </div>
      ) : (
        <div className="row g-4">
          {filtered.map((prop) => (
            <div key={prop.id} className="col-xl-4 col-md-6">
              <PropertyCard property={prop} initialSaved={savedIds.includes(prop.id)} />
            </div>
          ))}
        </div>
      )}

      <div className="text-center mt-5">
        <Link
          href="/properties"
          className="tf-btn primary d-inline-flex align-items-center gap-2 px-4 py-3 text-decoration-none fw-6"
        >
          View All Properties <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}

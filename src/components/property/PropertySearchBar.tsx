"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import type { AmenityItem, CityLocation, PropertyTypeItem } from "@/types/domain";

interface PropertySearchBarProps {
  propertyTypes: PropertyTypeItem[];
  cities: CityLocation[];
  amenities?: AmenityItem[];
  surface?: "dark-hero" | "light";
  compact?: boolean;
  initialValues?: {
    purpose?: string;
    type?: string;
    city?: string;
    q?: string;
    minPrice?: string;
    maxPrice?: string;
    beds?: string;
  };
}

export function PropertySearchBar({
  propertyTypes,
  cities,
  amenities = [],
  surface = "dark-hero",
  compact = false,
  initialValues,
}: PropertySearchBarProps) {
  const router = useRouter();
  const [purpose, setPurpose] = useState(initialValues?.purpose || "FOR_RENT");
  const [type, setType] = useState(initialValues?.type || "all");
  const [city, setCity] = useState(initialValues?.city || "all");
  const [q, setQ] = useState(initialValues?.q || "");
  const [minPrice, setMinPrice] = useState(initialValues?.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(initialValues?.maxPrice || "");
  const [beds, setBeds] = useState(initialValues?.beds || "");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const toggleAmenity = (slug: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (purpose) params.set("purpose", purpose);
    if (type && type !== "all") params.set("type", type);
    if (city && city !== "all") params.set("city", city);
    if (q.trim()) params.set("q", q.trim());
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (beds) params.set("beds", beds);
    if (selectedAmenities.length > 0) params.set("amenities", selectedAmenities.join(","));
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <div>
      <div className="hl-search-tabs" role="tablist" aria-label="Listing purpose">
        <button
          type="button"
          role="tab"
          aria-selected={purpose === "FOR_RENT"}
          onClick={() => setPurpose("FOR_RENT")}
          className={`hl-search-tab ${surface === "light" ? "light-surface" : ""} ${purpose === "FOR_RENT" ? "active" : ""}`}
        >
          For Rent
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={purpose === "FOR_SALE"}
          onClick={() => setPurpose("FOR_SALE")}
          className={`hl-search-tab ${surface === "light" ? "light-surface" : ""} ${purpose === "FOR_SALE" ? "active" : ""}`}
        >
          For Sale
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={purpose === ""}
          onClick={() => setPurpose("")}
          className={`hl-search-tab ${surface === "light" ? "light-surface" : ""} ${purpose === "" ? "active" : ""}`}
        >
          All
        </button>
      </div>

      <form onSubmit={handleSubmit} className="hl-search-card">
        <div className="row g-3 align-items-end">
          <div className={compact ? "col-sm-4 col-12" : "col-lg-2 col-md-4"}>
            <label className="form-label small fw-6 text-muted mb-1">Type</label>
            <select
              className="form-select rounded-3"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="all">All Types</option>
              {propertyTypes.map((pt) => (
                <option key={pt.id} value={pt.slug}>
                  {pt.name}
                </option>
              ))}
            </select>
          </div>

          <div className={compact ? "col-sm-4 col-12" : "col-lg-3 col-md-4"}>
            <label className="form-label small fw-6 text-muted mb-1">Location</label>
            <select
              className="form-select rounded-3"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="all">All Cities</option>
              {cities.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}, {c.state}
                </option>
              ))}
            </select>
          </div>

          <div className={compact ? "col-sm-4 col-12" : "col-lg-3 col-md-4"}>
            <label className="form-label small fw-6 text-muted mb-1">Keyword</label>
            <input
              type="text"
              className="form-control rounded-3"
              placeholder="Pool, loft, SoHo..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className={compact ? "col-12 d-flex gap-2" : "col-lg-4 col-12 d-flex gap-2"}>
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="btn btn-outline-secondary rounded-pill px-3 py-2 d-inline-flex align-items-center justify-content-center gap-2 flex-grow-1"
            >
              <SlidersHorizontal size={15} />
              <span className="small fw-6">Filters</span>
            </button>
            <button
              type="submit"
              className="tf-btn primary border-0 px-4 d-inline-flex align-items-center justify-content-center gap-2 flex-grow-1 fw-6"
            >
              <Search size={16} /> Search
            </button>
          </div>
        </div>

        {showAdvanced && (
          <div className="mt-3 pt-3 border-top">
            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label small fw-6 text-muted">Min Price ($)</label>
                <input
                  type="number"
                  className="form-control rounded-3"
                  placeholder="e.g. 2000"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-6 text-muted">Max Price ($)</label>
                <input
                  type="number"
                  className="form-control rounded-3"
                  placeholder="e.g. 2500000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-6 text-muted">Min Bedrooms</label>
                <select className="form-select rounded-3" value={beds} onChange={(e) => setBeds(e.target.value)}>
                  <option value="">Any</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                  <option value="5">5+</option>
                </select>
              </div>
            </div>

            {amenities.length > 0 && (
              <div>
                <div className="small fw-6 text-muted mb-2">Amenities</div>
                <div className="d-flex flex-wrap gap-2">
                  {amenities.slice(0, 10).map((am) => {
                    const active = selectedAmenities.includes(am.slug);
                    return (
                      <button
                        key={am.id}
                        type="button"
                        onClick={() => toggleAmenity(am.slug)}
                        className={`btn btn-sm rounded-pill ${active ? "btn-primary" : "btn-outline-secondary"}`}
                      >
                        {am.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

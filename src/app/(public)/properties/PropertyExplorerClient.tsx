"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BellPlus, Grid2x2, List, Map, SlidersHorizontal } from "lucide-react";
import { PropertyCard, type EnrichedPropertyCardData } from "@/components/property/PropertyCard";
import { InteractivePropertyMap, type MapPropertyPin } from "@/components/map/InteractivePropertyMap";
import type { AmenityItem, CityLocation, PropertyTypeItem } from "@/types/domain";

type ExplorerProperty = EnrichedPropertyCardData &
  MapPropertyPin & {
    propertyTypeSlug: string;
    citySlug: string;
    amenities: string[];
    description: string;
  };

interface Props {
  properties: ExplorerProperty[];
  propertyTypes: PropertyTypeItem[];
  cities: CityLocation[];
  amenities: AmenityItem[];
  savedIds: string[];
  initialLayout?: "sidebar" | "topmap" | "halfmap";
  initialView?: "grid" | "list";
  initialFilters?: {
    purpose?: string;
    type?: string;
    city?: string;
    q?: string;
    minPrice?: string;
    maxPrice?: string;
    beds?: string;
    amenities?: string;
    sort?: string;
  };
}

export function PropertyExplorerClient({
  properties,
  propertyTypes,
  cities,
  amenities,
  savedIds,
  initialLayout = "halfmap",
  initialView = "grid",
  initialFilters,
}: Props) {
  const router = useRouter();
  const [layout, setLayout] = useState<"sidebar" | "topmap" | "halfmap">(initialLayout);
  const [view, setView] = useState<"grid" | "list">(initialView);
  const [purpose, setPurpose] = useState(initialFilters?.purpose || "");
  const [type, setType] = useState(initialFilters?.type || "all");
  const [city, setCity] = useState(initialFilters?.city || "all");
  const [q, setQ] = useState(initialFilters?.q || "");
  const [minPrice, setMinPrice] = useState(initialFilters?.minPrice || "");
  const [maxPrice, setMaxPrice] = useState(initialFilters?.maxPrice || "");
  const [beds, setBeds] = useState(initialFilters?.beds || "");
  const [sort, setSort] = useState(initialFilters?.sort || "featured");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(
    initialFilters?.amenities ? initialFilters.amenities.split(",").filter(Boolean) : []
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [mobilePane, setMobilePane] = useState<"list" | "map">("list");
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  // Sync layout, view, and filters whenever navbar links navigate to /properties?... while already mounted
  useEffect(() => {
    setLayout(initialLayout);
  }, [initialLayout]);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  const filterKey = JSON.stringify(initialFilters || {});
  useEffect(() => {
    if (!initialFilters) return;
    setPurpose(initialFilters.purpose || "");
    setType(initialFilters.type || "all");
    setCity(initialFilters.city || "all");
    setQ(initialFilters.q || "");
    setMinPrice(initialFilters.minPrice || "");
    setMaxPrice(initialFilters.maxPrice || "");
    setBeds(initialFilters.beds || "");
    setSort(initialFilters.sort || "featured");
    setSelectedAmenities(
      initialFilters.amenities ? initialFilters.amenities.split(",").filter(Boolean) : []
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  const filtered = useMemo(() => {
    let list = [...properties];
    if (purpose === "FOR_SALE" || purpose === "FOR_RENT") {
      list = list.filter((p) => p.purpose === purpose);
    }
    if (type && type !== "all") list = list.filter((p) => p.propertyTypeSlug === type);
    if (city && city !== "all") list = list.filter((p) => p.citySlug === city);
    if (q.trim()) {
      const needle = q.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(needle) ||
          p.address.toLowerCase().includes(needle) ||
          p.cityName.toLowerCase().includes(needle) ||
          p.description.toLowerCase().includes(needle)
      );
    }
    if (minPrice) list = list.filter((p) => p.price >= Number(minPrice));
    if (maxPrice) list = list.filter((p) => p.price <= Number(maxPrice));
    if (beds) list = list.filter((p) => p.bedrooms >= Number(beds));
    if (selectedAmenities.length > 0) {
      list = list.filter((p) => selectedAmenities.every((a) => p.amenities.includes(a)));
    }
    if (sort === "price_asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price_desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "newest") list.sort((a, b) => b.id.localeCompare(a.id));
    else list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    return list;
  }, [properties, purpose, type, city, q, minPrice, maxPrice, beds, selectedAmenities, sort]);

  const toggleAmenity = (slug: string) =>
    setSelectedAmenities((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );

  const resetFilters = () => {
    setPurpose("");
    setType("all");
    setCity("all");
    setQ("");
    setMinPrice("");
    setMaxPrice("");
    setBeds("");
    setSelectedAmenities([]);
  };

  const handleSaveSearch = async () => {
    setSaveMsg(null);
    const labelParts = [
      purpose === "FOR_SALE" ? "Buy" : purpose === "FOR_RENT" ? "Rent" : "All",
      type !== "all" ? type : "Homes",
      city !== "all" ? `in ${city}` : "",
    ].filter(Boolean);

    const res = await fetch("/api/saved-searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: labelParts.join(" "),
        filters: { purpose, type, city, q, minPrice, maxPrice, beds },
        alertFrequency: "DAILY",
      }),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) {
      setSaveMsg("Search saved! You will receive daily email alerts for new matches.");
    }
  };

  const filterControls = (
    <div className="d-flex flex-column gap-3">
      <div>
        <label className="form-label small fw-6">Purpose</label>
        <div className="d-flex gap-1">
          {[
            { v: "", l: "All" },
            { v: "FOR_SALE", l: "For Sale" },
            { v: "FOR_RENT", l: "For Rent" },
          ].map((opt) => (
            <button
              key={opt.l}
              type="button"
              onClick={() => setPurpose(opt.v)}
              className={`btn btn-sm flex-fill rounded-pill ${
                purpose === opt.v ? "btn-primary" : "btn-outline-secondary"
              }`}
            >
              {opt.l}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="form-label small fw-6">Keyword</label>
        <input
          type="text"
          className="form-control"
          placeholder="Search address, title..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div>
        <label className="form-label small fw-6">City</label>
        <select className="form-select" value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="all">All Cities</option>
          {cities.map((c) => (
            <option key={c.id} value={c.slug}>{c.name}, {c.state}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="form-label small fw-6">Property Type</label>
        <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All Types</option>
          {propertyTypes.map((pt) => (
            <option key={pt.id} value={pt.slug}>{pt.name}</option>
          ))}
        </select>
      </div>

      <div className="row g-2">
        <div className="col-6">
          <label className="form-label small fw-6">Min Price</label>
          <input
            type="number"
            className="form-control"
            placeholder="$0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
        </div>
        <div className="col-6">
          <label className="form-label small fw-6">Max Price</label>
          <input
            type="number"
            className="form-control"
            placeholder="Any"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="form-label small fw-6">Minimum Bedrooms</label>
        <select className="form-select" value={beds} onChange={(e) => setBeds(e.target.value)}>
          <option value="">Any Bedrooms</option>
          <option value="1">1+ Beds</option>
          <option value="2">2+ Beds</option>
          <option value="3">3+ Beds</option>
          <option value="4">4+ Beds</option>
          <option value="5">5+ Beds</option>
        </select>
      </div>

      <div>
        <label className="form-label small fw-6">Amenities</label>
        <div className="d-flex flex-wrap gap-1">
          {amenities.slice(0, 8).map((am) => (
            <button
              key={am.id}
              type="button"
              onClick={() => toggleAmenity(am.slug)}
              className={`btn btn-sm rounded-pill ${
                selectedAmenities.includes(am.slug) ? "btn-primary" : "btn-light border"
              }`}
              style={{ fontSize: 12 }}
            >
              {am.name}
            </button>
          ))}
        </div>
      </div>

      <div className="d-grid gap-2 pt-2">
        <button
          type="button"
          onClick={handleSaveSearch}
          className="btn btn-outline-primary rounded-pill d-flex align-items-center justify-content-center gap-2 fw-6"
        >
          <BellPlus size={16} /> Save Search Alert
        </button>
        <button type="button" onClick={resetFilters} className="btn btn-link btn-sm text-muted">
          Reset all filters
        </button>
      </div>
      {saveMsg && <div className="alert alert-success py-2 small mb-0">{saveMsg}</div>}
    </div>
  );

  const toolbar = (
    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 pb-3 border-bottom">
      <div>
        <h3 className="fw-8 mb-0">Property Listings</h3>
        <div className="small text-muted">
          Showing <strong>{filtered.length}</strong> of {properties.length} verified properties
        </div>
      </div>

      <div className="d-flex flex-wrap align-items-center gap-2">
        <select
          className="form-select form-select-sm rounded-pill"
          style={{ width: 170 }}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="featured">Sort: Featured</option>
          <option value="newest">Sort: Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>

        <div className="btn-group btn-group-sm flex-wrap" role="group" aria-label="Layout mode">
          <button
            type="button"
            onClick={() => setLayout("halfmap")}
            className={`btn ${layout === "halfmap" ? "btn-primary" : "btn-outline-secondary"}`}
          >
            <Map size={14} className="me-1" /> Half Map
          </button>
          <button
            type="button"
            onClick={() => setLayout("topmap")}
            className={`btn ${layout === "topmap" ? "btn-primary" : "btn-outline-secondary"}`}
          >
            Top Map
          </button>
          <button
            type="button"
            onClick={() => setLayout("sidebar")}
            className={`btn ${layout === "sidebar" ? "btn-primary" : "btn-outline-secondary"}`}
          >
            <SlidersHorizontal size={14} className="me-1" /> Sidebar
          </button>
        </div>

        <div className="btn-group btn-group-sm" role="group" aria-label="Card layout">
          <button
            type="button"
            onClick={() => setView("grid")}
            className={`btn ${view === "grid" ? "btn-primary" : "btn-outline-secondary"}`}
            aria-label="Grid view"
          >
            <Grid2x2 size={14} />
          </button>
          <button
            type="button"
            onClick={() => setView("list")}
            className={`btn ${view === "list" ? "btn-primary" : "btn-outline-secondary"}`}
            aria-label="List view"
          >
            <List size={14} />
          </button>
        </div>
      </div>
    </div>
  );

  const cards =
    filtered.length === 0 ? (
      <div className="hl-card text-center py-5">
        <h5 className="fw-7 mb-2">No matching properties</h5>
        <p className="text-muted small mb-3">Try widening your price range or clearing a few filters.</p>
        <button type="button" onClick={resetFilters} className="tf-btn primary border-0 px-4 py-2">
          Clear Filters
        </button>
      </div>
    ) : (
      <div className="row g-4">
        {filtered.map((prop) => (
          <div
            key={prop.id}
            className={
              view === "list"
                ? "col-12"
                : layout === "topmap"
                ? "col-xl-4 col-md-6"
                : "col-xl-6 col-md-6"
            }
          >
            <PropertyCard
              property={prop}
              layout={view}
              initialSaved={savedIds.includes(prop.id)}
              isHighlighted={hoveredId === prop.id}
              onHover={setHoveredId}
            />
          </div>
        ))}
      </div>
    );

  if (layout === "topmap") {
    return (
      <div className="pb-5">
        <div className="container-fluid px-lg-4 px-3 py-3 bg-primary-new">
          <InteractivePropertyMap properties={filtered} highlightedId={hoveredId} height={420} />
        </div>
        <div className="container pt-4">
          {toolbar}
          <div className="hl-card mb-4">
            <div className="row g-3 align-items-end">
              <div className="col-md-3">
                <label className="form-label small fw-6">Keyword</label>
                <input className="form-control" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-6">Purpose</label>
                <select className="form-select" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
                  <option value="">All</option>
                  <option value="FOR_SALE">For Sale</option>
                  <option value="FOR_RENT">For Rent</option>
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-6">City</label>
                <select className="form-select" value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="all">All Cities</option>
                  {cities.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-6">Type</label>
                <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="all">All Types</option>
                  {propertyTypes.map((t) => <option key={t.id} value={t.slug}>{t.name}</option>)}
                </select>
              </div>
              <div className="col-md-3 d-flex gap-2">
                <button type="button" onClick={handleSaveSearch} className="btn btn-primary rounded-pill flex-fill fw-6">
                  Save Search
                </button>
                <button type="button" onClick={resetFilters} className="btn btn-outline-secondary rounded-pill">
                  Reset
                </button>
              </div>
            </div>
          </div>
          {cards}
        </div>
      </div>
    );
  }

  if (layout === "sidebar") {
    return (
      <div className="container py-5">
        {toolbar}
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="hl-card" style={{ position: "sticky", top: 96 }}>
              <h5 className="fw-7 mb-3">Search Filters</h5>
              {filterControls}
            </div>
          </div>
          <div className="col-lg-8">{cards}</div>
        </div>
      </div>
    );
  }

  // Half-Map Split Layout
  return (
    <div className="container-fluid px-lg-4 px-3 py-4 pb-5">
      {toolbar}
      <div className="row g-4">
        <div className={`col-xl-7 col-lg-6 ${mobilePane === "map" ? "d-none d-lg-block" : ""}`}>
          <div className="hl-card mb-4 p-3">
            <div className="row g-2 align-items-center">
              <div className="col-md-3">
                <input
                  className="form-control form-control-sm"
                  placeholder="Keyword or address..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              <div className="col-md-2">
                <select className="form-select form-select-sm" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
                  <option value="">All Status</option>
                  <option value="FOR_SALE">For Sale</option>
                  <option value="FOR_RENT">For Rent</option>
                </select>
              </div>
              <div className="col-md-2">
                <select className="form-select form-select-sm" value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="all">All Cities</option>
                  {cities.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-md-2">
                <select className="form-select form-select-sm" value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="all">All Types</option>
                  {propertyTypes.map((t) => <option key={t.id} value={t.slug}>{t.name}</option>)}
                </select>
              </div>
              <div className="col-md-3 d-flex gap-1">
                <button type="button" onClick={() => setShowMoreFilters((v) => !v)} className="btn btn-sm btn-outline-secondary rounded-pill" title="Price, beds & amenities">
                  <SlidersHorizontal size={13} />
                </button>
                <button type="button" onClick={handleSaveSearch} className="btn btn-sm btn-outline-primary rounded-pill flex-fill fw-6">
                  <BellPlus size={13} className="me-1" /> Alert
                </button>
                <button type="button" onClick={resetFilters} className="btn btn-sm btn-light border rounded-pill">
                  Reset
                </button>
              </div>
            </div>
            {showMoreFilters && (
              <div className="row g-2 mt-2 pt-2 border-top align-items-end">
                <div className="col-md-2 col-6">
                  <label className="form-label small fw-6 mb-1">Min Price</label>
                  <input type="number" className="form-control form-control-sm" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="$0" />
                </div>
                <div className="col-md-2 col-6">
                  <label className="form-label small fw-6 mb-1">Max Price</label>
                  <input type="number" className="form-control form-control-sm" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any" />
                </div>
                <div className="col-md-2 col-12">
                  <label className="form-label small fw-6 mb-1">Min Beds</label>
                  <select className="form-select form-select-sm" value={beds} onChange={(e) => setBeds(e.target.value)}>
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                    <option value="5">5+</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-6 mb-1">Amenities</label>
                  <div className="d-flex flex-wrap gap-1">
                    {amenities.slice(0, 6).map((am) => (
                      <button
                        key={am.id}
                        type="button"
                        onClick={() => toggleAmenity(am.slug)}
                        className={`btn btn-sm rounded-pill py-0 px-2 ${selectedAmenities.includes(am.slug) ? "btn-primary" : "btn-light border"}`}
                        style={{ fontSize: 11 }}
                      >
                        {am.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {saveMsg && <div className="small text-success mt-2 fw-6">{saveMsg}</div>}
          </div>
          {cards}
        </div>
        <div className={`col-xl-5 col-lg-6 ${mobilePane === "list" ? "d-none d-lg-block" : ""}`}>
          <div style={{ position: "sticky", top: 96 }}>
            <InteractivePropertyMap
              properties={filtered}
              highlightedId={hoveredId}
              height="calc(100vh - 150px)"
            />
          </div>
        </div>
      </div>

      {/* Floating Mobile Map / List Toggle */}
      <button
        type="button"
        onClick={() => setMobilePane((p) => (p === "list" ? "map" : "list"))}
        className="btn btn-dark rounded-pill px-4 py-2 fw-6 d-inline-flex d-lg-none align-items-center gap-2 hl-mobile-map-toggle"
      >
        {mobilePane === "list" ? (
          <><Map size={16} /> Show Map ({filtered.length})</>
        ) : (
          <><List size={16} /> Show List ({filtered.length})</>
        )}
      </button>
    </div>
  );
}

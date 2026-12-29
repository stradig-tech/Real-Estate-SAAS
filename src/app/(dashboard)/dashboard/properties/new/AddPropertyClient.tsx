"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import type { AmenityItem, CityLocation, PropertyTypeItem } from "@/types/domain";

const SAMPLE_PHOTOS = [
  "/images/home/house-1.jpg",
  "/images/home/house-2.jpg",
  "/images/home/house-3.jpg",
  "/images/home/house-4.jpg",
  "/images/home/house-10.jpg",
  "/images/home/house-14.jpg",
  "/images/home/house-18.jpg",
  "/images/home/house-24.jpg",
];

export function AddPropertyClient({
  propertyTypes,
  cities,
  amenities,
}: {
  propertyTypes: PropertyTypeItem[];
  cities: CityLocation[];
  amenities: AmenityItem[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [purpose, setPurpose] = useState<"FOR_SALE" | "FOR_RENT">("FOR_SALE");
  const [propertyTypeSlug, setPropertyTypeSlug] = useState(propertyTypes[0]?.slug || "villa");
  const [citySlug, setCitySlug] = useState(cities[0]?.slug || "los-angeles");
  const [price, setPrice] = useState("950000");
  const [address, setAddress] = useState("");
  const [state, setState] = useState("California");
  const [zipCode, setZipCode] = useState("90068");
  const [bedrooms, setBedrooms] = useState("3");
  const [bathrooms, setBathrooms] = useState("2");
  const [areaSqft, setAreaSqft] = useState("2150");
  const [garages, setGarages] = useState("2");
  const [yearBuilt, setYearBuilt] = useState("2025");
  const [galleryVariant, setGalleryVariant] = useState("V1_MOSAIC");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(["air-conditioning", "fiber-wifi"]);
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>(["/images/home/house-1.jpg", "/images/home/house-2.jpg"]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleItem = (list: string[], setList: (v: string[]) => void, value: string) =>
    setList(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);

  const submit = async (saveAsDraft: boolean) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    const cityObj = cities.find((c) => c.slug === citySlug);
    const res = await fetch("/api/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        purpose,
        propertyTypeSlug,
        citySlug,
        price: Number(price),
        pricePeriod: purpose === "FOR_RENT" ? "MONTH" : "TOTAL",
        address,
        state: cityObj?.state || state,
        zipCode,
        latitude: (cityObj?.latitude || 34.0522) + (Math.random() - 0.5) * 0.04,
        longitude: (cityObj?.longitude || -118.2437) + (Math.random() - 0.5) * 0.04,
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        areaSqft: Number(areaSqft),
        garages: Number(garages),
        yearBuilt: Number(yearBuilt),
        galleryVariant,
        images: selectedPhotos.length ? selectedPhotos : ["/images/home/house-1.jpg"],
        amenities: selectedAmenities,
        saveAsDraft,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Could not create listing.");
    } else {
      setSuccess(`Listing "${data.property.title}" saved as ${data.property.status}!`);
      setTimeout(() => {
        router.push("/dashboard/properties");
        router.refresh();
      }, 900);
    }
  };

  return (
    <div className="d-flex flex-column gap-4" style={{ maxWidth: 960 }}>
      <div>
        <h3 className="fw-8 mb-1">Add New Property</h3>
        <p className="small text-muted mb-0">
          Complete listing wizard replacing the template&apos;s form-less static page—backed by real validation and SaaS quota checks.
        </p>
      </div>

      {error && <div className="alert alert-danger small">{error}</div>}
      {success && <div className="alert alert-success small d-flex align-items-center gap-2"><CheckCircle2 size={16} /> {success}</div>}

      <div className="hl-card">
        <h5 className="fw-7 mb-3">1. Select Listing Photos</h5>
        <div className="d-flex flex-wrap gap-2">
          {SAMPLE_PHOTOS.map((url) => {
            const active = selectedPhotos.includes(url);
            return (
              <button
                key={url}
                type="button"
                onClick={() => toggleItem(selectedPhotos, setSelectedPhotos, url)}
                className={`p-1 rounded-3 border bg-white ${active ? "border-primary shadow-sm" : "opacity-50"}`}
                style={{ borderWidth: active ? 3 : 1 }}
              >
                <img src={url} alt="Property option" style={{ width: 96, height: 72, objectFit: "cover", borderRadius: 6 }} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="hl-card">
        <h5 className="fw-7 mb-3">2. Core Information</h5>
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label small fw-6">Title *</label>
            <input className="form-control" required placeholder="e.g. Sunset Modern Glass Villa" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="col-12">
            <label className="form-label small fw-6">Description *</label>
            <textarea className="form-control" rows={4} required placeholder="Highlight architectural features, views, neighborhood..." value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-6">Purpose</label>
            <select className="form-select" value={purpose} onChange={(e) => setPurpose(e.target.value as typeof purpose)}>
              <option value="FOR_SALE">For Sale</option>
              <option value="FOR_RENT">For Rent</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-6">Property Type</label>
            <select className="form-select" value={propertyTypeSlug} onChange={(e) => setPropertyTypeSlug(e.target.value)}>
              {propertyTypes.map((pt) => <option key={pt.id} value={pt.slug}>{pt.name}</option>)}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-6">City</label>
            <select className="form-select" value={citySlug} onChange={(e) => setCitySlug(e.target.value)}>
              {cities.map((c) => <option key={c.id} value={c.slug}>{c.name}, {c.state}</option>)}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-6">Full Street Address *</label>
            <input className="form-control" required placeholder="123 Palm Ave" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-6">State</label>
            <input className="form-control" value={state} onChange={(e) => setState(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-6">Zip Code</label>
            <input className="form-control" value={zipCode} onChange={(e) => setZipCode(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="hl-card">
        <h5 className="fw-7 mb-3">3. Pricing, Specs & Gallery Variant</h5>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label small fw-6">Price (USD) *</label>
            <input type="number" className="form-control" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <div className="col-md-2 col-6">
            <label className="form-label small fw-6">Beds</label>
            <input type="number" className="form-control" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} />
          </div>
          <div className="col-md-2 col-6">
            <label className="form-label small fw-6">Baths</label>
            <input type="number" className="form-control" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} />
          </div>
          <div className="col-md-2 col-6">
            <label className="form-label small fw-6">Area (sqft)</label>
            <input type="number" className="form-control" value={areaSqft} onChange={(e) => setAreaSqft(e.target.value)} />
          </div>
          <div className="col-md-2 col-6">
            <label className="form-label small fw-6">Garages</label>
            <input type="number" className="form-control" value={garages} onChange={(e) => setGarages(e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-6">Year Built</label>
            <input type="number" className="form-control" value={yearBuilt} onChange={(e) => setYearBuilt(e.target.value)} />
          </div>
          <div className="col-md-8">
            <label className="form-label small fw-6">Detail Page Gallery Style (Template v1–v4)</label>
            <select className="form-select" value={galleryVariant} onChange={(e) => setGalleryVariant(e.target.value)}>
              <option value="V1_MOSAIC">v1 — Bento Mosaic Grid</option>
              <option value="V2_CAROUSEL">v2 — Wide Hero Carousel</option>
              <option value="V3_MASONRY">v3 — Asymmetric Masonry</option>
              <option value="V4_STAGE_THUMBS">v4 — Main Stage + Thumbnails</option>
            </select>
          </div>
        </div>
      </div>

      <div className="hl-card">
        <h5 className="fw-7 mb-3">4. Amenities</h5>
        <div className="d-flex flex-wrap gap-2">
          {amenities.map((am) => {
            const active = selectedAmenities.includes(am.slug);
            return (
              <button
                key={am.id}
                type="button"
                onClick={() => toggleItem(selectedAmenities, setSelectedAmenities, am.slug)}
                className={`btn btn-sm rounded-pill px-3 ${active ? "btn-primary" : "btn-light border"}`}
              >
                {am.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="d-flex flex-wrap gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => submit(false)}
          className="tf-btn primary border-0 px-5 py-3 fw-6"
        >
          {loading ? "Saving..." : "Submit & Publish Listing"}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => submit(true)}
          className="btn btn-outline-secondary rounded-pill px-4 py-3 fw-6"
        >
          Save as Draft
        </button>
      </div>
    </div>
  );
}

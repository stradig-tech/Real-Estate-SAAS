"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import type { AmenityItem, CityLocation, Property, PropertyTypeItem } from "@/types/domain";

const SAMPLE_PHOTOS = [
  "/images/home/house-1.jpg",
  "/images/home/house-2.jpg",
  "/images/home/house-3.jpg",
  "/images/home/house-4.jpg",
  "/images/home/house-6.jpg",
  "/images/home/house-10.jpg",
  "/images/home/house-14.jpg",
  "/images/home/house-18.jpg",
  "/images/home/house-24.jpg",
  "/images/home/house-30.jpg",
];

export function EditPropertyClient({
  property,
  propertyTypes,
  cities,
  amenities,
}: {
  property: Property;
  propertyTypes: PropertyTypeItem[];
  cities: CityLocation[];
  amenities: AmenityItem[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(property.title);
  const [description, setDescription] = useState(property.description);
  const [purpose, setPurpose] = useState(property.purpose);
  const [status, setStatus] = useState(property.status);
  const [propertyTypeSlug, setPropertyTypeSlug] = useState(property.propertyTypeSlug);
  const [citySlug, setCitySlug] = useState(property.citySlug);
  const [price, setPrice] = useState(String(property.price));
  const [address, setAddress] = useState(property.address);
  const [state, setState] = useState(property.state);
  const [zipCode, setZipCode] = useState(property.zipCode);
  const [bedrooms, setBedrooms] = useState(String(property.bedrooms));
  const [bathrooms, setBathrooms] = useState(String(property.bathrooms));
  const [areaSqft, setAreaSqft] = useState(String(property.areaSqft));
  const [garages, setGarages] = useState(String(property.garages));
  const [yearBuilt, setYearBuilt] = useState(String(property.yearBuilt));
  const [videoUrl, setVideoUrl] = useState(property.videoUrl || "");
  const [virtualTourUrl, setVirtualTourUrl] = useState(property.virtualTourUrl || "");
  const [galleryVariant, setGalleryVariant] = useState(property.galleryVariant);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(property.amenities);
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>(property.images);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggleItem = (list: string[], setList: (v: string[]) => void, value: string) =>
    setList(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);
    const res = await fetch(`/api/properties/${property.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        purpose,
        status,
        propertyTypeSlug,
        citySlug,
        price: Number(price),
        address,
        state,
        zipCode,
        bedrooms: Number(bedrooms),
        bathrooms: Number(bathrooms),
        areaSqft: Number(areaSqft),
        garages: Number(garages),
        yearBuilt: Number(yearBuilt),
        videoUrl,
        virtualTourUrl,
        galleryVariant,
        images: selectedPhotos.length ? selectedPhotos : property.images,
        amenities: selectedAmenities,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) setError(data.error || "Unable to update listing.");
    else {
      setSuccess("Property updated successfully!");
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSave} className="d-flex flex-column gap-4" style={{ maxWidth: 960 }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h3 className="fw-8 mb-1">Edit Property</h3>
          <p className="small text-muted mb-0">{property.title}</p>
        </div>
        <div className="d-flex gap-2">
          <Link href={`/properties/${property.slug}`} className="btn btn-sm btn-outline-primary rounded-pill px-3">
            Preview Listing
          </Link>
          <Link href="/dashboard/properties" className="btn btn-sm btn-light border rounded-pill px-3">
            Back
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-danger small mb-0">{error}</div>}
      {success && (
        <div className="alert alert-success small mb-0 d-flex align-items-center gap-2">
          <CheckCircle2 size={16} /> {success}
        </div>
      )}

      <div className="hl-card">
        <h5 className="fw-7 mb-3">Photos</h5>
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
                <img src={url} alt="Option" style={{ width: 90, height: 68, objectFit: "cover", borderRadius: 6 }} />
              </button>
            );
          })}
        </div>
      </div>

      <div className="hl-card">
        <h5 className="fw-7 mb-3">Listing Details</h5>
        <div className="row g-3">
          <div className="col-md-8">
            <label className="form-label small fw-6">Title *</label>
            <input className="form-control" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-6">Lifecycle Status</label>
            <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              <option value="DRAFT">Draft</option>
              <option value="PENDING_REVIEW">Pending Review</option>
              <option value="PUBLISHED">Published</option>
              <option value="UNDER_OFFER">Under Offer</option>
              <option value="SOLD">Sold</option>
              <option value="RENTED">Rented</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
          <div className="col-12">
            <label className="form-label small fw-6">Description *</label>
            <textarea className="form-control" rows={4} required value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-6">Purpose</label>
            <select className="form-select" value={purpose} onChange={(e) => setPurpose(e.target.value as typeof purpose)}>
              <option value="FOR_SALE">For Sale</option>
              <option value="FOR_RENT">For Rent</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-6">Type</label>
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
            <label className="form-label small fw-6">Address *</label>
            <input className="form-control" required value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-6">State</label>
            <input className="form-control" value={state} onChange={(e) => setState(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-6">Zip Code</label>
            <input className="form-control" value={zipCode} onChange={(e) => setZipCode(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-6">Price (USD)</label>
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
          <div className="col-md-3 col-6">
            <label className="form-label small fw-6">Area (sqft)</label>
            <input type="number" className="form-control" value={areaSqft} onChange={(e) => setAreaSqft(e.target.value)} />
          </div>
          <div className="col-md-2 col-6">
            <label className="form-label small fw-6">Garages</label>
            <input type="number" className="form-control" value={garages} onChange={(e) => setGarages(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-6">Year Built</label>
            <input type="number" className="form-control" value={yearBuilt} onChange={(e) => setYearBuilt(e.target.value)} />
          </div>
          <div className="col-md-9">
            <label className="form-label small fw-6">Gallery Style</label>
            <select className="form-select" value={galleryVariant} onChange={(e) => setGalleryVariant(e.target.value as typeof galleryVariant)}>
              <option value="V1_MOSAIC">v1 — Bento Mosaic Grid</option>
              <option value="V2_CAROUSEL">v2 — Wide Hero Carousel</option>
              <option value="V3_MASONRY">v3 — Asymmetric Masonry</option>
              <option value="V4_STAGE_THUMBS">v4 — Main Stage + Thumbnails</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-6">Video Embed URL</label>
            <input className="form-control" placeholder="https://www.youtube.com/embed/..." value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-6">360° Virtual Tour URL</label>
            <input className="form-control" placeholder="https://my.matterport.com/..." value={virtualTourUrl} onChange={(e) => setVirtualTourUrl(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="hl-card">
        <h5 className="fw-7 mb-3">Amenities</h5>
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

      <button type="submit" disabled={saving} className="tf-btn primary border-0 px-5 py-3 fw-6 align-self-start">
        {saving ? "Saving Changes..." : "Save Changes"}
      </button>
    </form>
  );
}

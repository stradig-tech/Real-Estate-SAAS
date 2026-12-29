"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bath, BedDouble, Heart, MapPin, Maximize2, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/format";

export interface EnrichedPropertyCardData {
  id: string;
  slug: string;
  title: string;
  purpose: "FOR_SALE" | "FOR_RENT";
  price: number;
  currency: string;
  pricePeriod: "TOTAL" | "MONTH" | "YEAR";
  address: string;
  cityName: string;
  propertyTypeName: string;
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  isFeatured: boolean;
  images: string[];
  agent: {
    name: string;
    slug: string;
    avatarUrl: string;
    isVerified: boolean;
  } | null;
}

interface PropertyCardProps {
  property: EnrichedPropertyCardData;
  layout?: "grid" | "list";
  initialSaved?: boolean;
  isHighlighted?: boolean;
  onHover?: (id: string | null) => void;
}

export function PropertyCard({ property, layout = "grid", initialSaved = false, isHighlighted = false, onHover }: PropertyCardProps) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [toggling, setToggling] = useState(false);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setToggling(true);
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId: property.id }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setSaved(Boolean(data.saved));
      }
    } finally {
      setToggling(false);
    }
  };

  const image = property.images[0] || "/images/home/house-1.jpg";

  if (layout === "list") {
    return (
      <article
        className={`homelengo-box list-style-1 d-md-flex ${isHighlighted ? "is-highlighted" : ""}`}
        onMouseEnter={() => onHover?.(property.id)}
        onMouseLeave={() => onHover?.(null)}
      >
        <div className="position-relative flex-shrink-0" style={{ width: "100%", maxWidth: 300 }}>
          <Link href={`/properties/${property.slug}`} className="d-block h-100 images-style">
            <img src={image} alt={property.title} />
          </Link>
          <div className="position-absolute top-0 start-0 p-2 d-flex gap-1 flex-wrap">
            {property.isFeatured && <span className="hl-badge hl-badge-primary">Featured</span>}
            <span className="hl-badge hl-badge-dark">
              {property.purpose === "FOR_SALE" ? "For Sale" : "For Rent"}
            </span>
          </div>
          <button
            type="button"
            onClick={toggleFavorite}
            disabled={toggling}
            className={`hl-fav-btn ${saved ? "active" : ""}`}
            aria-label={saved ? "Remove from favorites" : "Save property"}
          >
            <Heart size={17} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>

        <div className="p-3 p-md-4 d-flex flex-column justify-content-between flex-grow-1">
          <div>
            <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
              <span className="small fw-6 text-primary">{property.propertyTypeName}</span>
              <span className="h5 fw-8 mb-0 text-dark">
                {formatPrice(property.price, property.currency, property.pricePeriod)}
              </span>
            </div>
            <h5 className="fw-7 mb-2">
              <Link href={`/properties/${property.slug}`} className="text-dark text-decoration-none">
                {property.title}
              </Link>
            </h5>
            <p className="small text-muted d-flex align-items-center gap-1 mb-3">
              <MapPin size={14} /> {property.address}
            </p>
            <div className="d-flex flex-wrap gap-3 small text-muted mb-3">
              <span className="d-flex align-items-center gap-1">
                <BedDouble size={15} /> Beds: <strong className="text-dark">{property.bedrooms}</strong>
              </span>
              <span className="d-flex align-items-center gap-1">
                <Bath size={15} /> Baths: <strong className="text-dark">{property.bathrooms}</strong>
              </span>
              <span className="d-flex align-items-center gap-1">
                <Maximize2 size={15} /> Sqft: <strong className="text-dark">{property.areaSqft.toLocaleString()}</strong>
              </span>
            </div>
          </div>

          <div className="pt-3 border-top d-flex align-items-center justify-content-between">
            {property.agent ? (
              <Link
                href={`/agents/${property.agent.slug}`}
                className="d-flex align-items-center gap-2 text-decoration-none text-dark"
              >
                <img
                  src={property.agent.avatarUrl}
                  alt={property.agent.name}
                  style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover" }}
                />
                <span className="small fw-6 d-flex align-items-center gap-1">
                  {property.agent.name}
                  {property.agent.isVerified && <ShieldCheck size={14} className="text-primary" />}
                </span>
              </Link>
            ) : <span />}
            <Link href={`/properties/${property.slug}`} className="btn btn-sm btn-outline-primary rounded-pill px-3">
              View Details
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`homelengo-box h-100 d-flex flex-column ${isHighlighted ? "is-highlighted" : ""}`}
      onMouseEnter={() => onHover?.(property.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="position-relative">
        <Link href={`/properties/${property.slug}`} className="d-block images-style">
          <img src={image} alt={property.title} />
        </Link>
        <div className="position-absolute top-0 start-0 p-3 d-flex gap-1 flex-wrap">
          {property.isFeatured && <span className="hl-badge hl-badge-primary">Featured</span>}
          <span className="hl-badge hl-badge-dark">
            {property.purpose === "FOR_SALE" ? "For Sale" : "For Rent"}
          </span>
        </div>
        <button
          type="button"
          onClick={toggleFavorite}
          disabled={toggling}
          className={`hl-fav-btn ${saved ? "active" : ""}`}
          aria-label={saved ? "Remove from favorites" : "Save property"}
        >
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>
        <div
          className="position-absolute bottom-0 start-0 end-0 px-3 py-2 text-white small d-flex align-items-center gap-1"
          style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.68) 100%)" }}
        >
          <MapPin size={13} />
          <span className="text-truncate">{property.address}</span>
        </div>
      </div>

      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="small text-primary fw-6 mb-1">{property.propertyTypeName}</div>
        <h6 className="fw-7 mb-2" style={{ lineHeight: 1.35 }}>
          <Link href={`/properties/${property.slug}`} className="text-dark text-decoration-none">
            {property.title}
          </Link>
        </h6>
        <div className="d-flex flex-wrap gap-3 small text-muted pb-3 mb-3 border-bottom">
          <span className="d-flex align-items-center gap-1">
            <BedDouble size={14} /> <strong className="text-dark">{property.bedrooms}</strong> Beds
          </span>
          <span className="d-flex align-items-center gap-1">
            <Bath size={14} /> <strong className="text-dark">{property.bathrooms}</strong> Baths
          </span>
          <span className="d-flex align-items-center gap-1">
            <Maximize2 size={14} /> <strong className="text-dark">{property.areaSqft.toLocaleString()}</strong> sqft
          </span>
        </div>

        <div className="mt-auto d-flex align-items-center justify-content-between gap-2">
          {property.agent ? (
            <Link
              href={`/agents/${property.agent.slug}`}
              className="d-flex align-items-center gap-2 text-decoration-none text-dark min-w-0"
            >
              <img
                src={property.agent.avatarUrl}
                alt={property.agent.name}
                style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
              />
              <span className="small fw-6 text-truncate">{property.agent.name}</span>
            </Link>
          ) : (
            <span />
          )}
          <div className="fw-8 text-dark" style={{ fontSize: 16 }}>
            {formatPrice(property.price, property.currency, property.pricePeriod)}
          </div>
        </div>
      </div>
    </article>
  );
}

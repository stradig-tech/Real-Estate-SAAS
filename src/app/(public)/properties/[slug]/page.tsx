import { notFound } from "next/navigation";
import Link from "next/link";
import { Bath, BedDouble, Calendar, Car, CheckCircle2, FileText, MapPin, Maximize2, ShieldCheck } from "lucide-react";
import { enrichProperty, readDb, updateDb } from "@/lib/store";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { MortgageCalculator } from "@/components/property/MortgageCalculator";
import { InteractivePropertyMap } from "@/components/map/InteractivePropertyMap";
import { PropertyGalleryLightbox } from "@/components/property/PropertyGalleryLightbox";
import { PropertyContactAndBooking, PropertyReviewsSection } from "./PropertyDetailInteractions";

export const dynamic = "force-dynamic";

export default async function PropertyDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ gallery?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const db = readDb();
  const raw = db.properties.find((p) => p.slug === slug || p.id === slug);
  if (!raw) notFound();

  const currentUser = await getCurrentUser();
  if (raw.status !== "PUBLISHED") {
    const canView =
      currentUser &&
      (isAdminRole(currentUser.role) ||
        raw.agentUserId === currentUser.id ||
        (currentUser.role === "AGENCY_OWNER" && currentUser.organizationId === raw.organizationId));
    if (!canView) notFound();
  }

  // Safely increment view count on published listing views
  if (raw.status === "PUBLISHED") {
    updateDb((state) => {
      const target = state.properties.find((p) => p.id === raw.id);
      if (target) target.viewsCount += 1;
    });
  }

  const property = enrichProperty(raw, db);
  const reviews = db.reviews.filter((r) => r.propertyId === property.id);
  const galleryStyle = sp.gallery || property.galleryVariant;
  const amenityLabels = property.amenities.map(
    (slugItem) => db.amenities.find((a) => a.slug === slugItem)?.name || slugItem
  );

  // JSON-LD RealEstateListing structured data for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.description,
    url: `/properties/${property.slug}`,
    image: property.images,
    offers: {
      "@type": "Offer",
      price: property.price,
      priceCurrency: property.currency,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: property.address,
      addressRegion: property.state,
      postalCode: property.zipCode,
      addressCountry: property.country,
    },
  };

  return (
    <div className="bg-light pb-5 hl-detail-page-pad">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Property Header */}
      <div className="bg-white border-bottom py-4">
        <div className="container">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                <span className="hl-badge hl-badge-primary">
                  {property.purpose === "FOR_SALE" ? "For Sale" : "For Rent"}
                </span>
                {property.isFeatured && <span className="hl-badge hl-badge-warning">Featured</span>}
                <span className="small text-muted">{property.propertyTypeName}</span>
                {property.organization?.isVerified && (
                  <span className="small text-success fw-6 d-inline-flex align-items-center gap-1">
                    <ShieldCheck size={14} /> Verified Listing
                  </span>
                )}
              </div>
              <h1 className="h2 fw-8 mb-2">{property.title}</h1>
              <div className="text-muted small d-flex align-items-center gap-1">
                <MapPin size={15} className="text-primary" /> {property.address}
              </div>
            </div>
            <div className="text-md-end">
              <div className="h2 fw-8 text-primary mb-1">
                {formatPrice(property.price, property.currency, property.pricePeriod)}
              </div>
              <div className="small text-muted">
                ${Math.round(property.price / Math.max(1, property.areaSqft)).toLocaleString()} / sqft
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gallery Switcher Preview Bar */}
      <div className="container pt-3">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div className="small text-muted">
            <Link href="/properties" className="text-decoration-none">Properties</Link> /{" "}
            <span>{property.cityName}</span> / <span className="text-dark fw-6">{property.title}</span>
          </div>
          <div className="d-flex gap-1 align-items-center">
            <span className="small text-muted me-1">Gallery Layout:</span>
            {["V1_MOSAIC", "V2_CAROUSEL", "V3_MASONRY", "V4_STAGE_THUMBS"].map((g, i) => (
              <Link
                key={g}
                href={`/properties/${property.slug}?gallery=${g}`}
                className={`btn btn-sm rounded-pill py-0 px-2 ${
                  galleryStyle === g ? "btn-primary" : "btn-outline-secondary"
                }`}
                style={{ fontSize: 11 }}
              >
                v{i + 1}
              </Link>
            ))}
          </div>
        </div>

        {/* Dynamic Gallery Variants with Fullscreen Lightbox */}
        <PropertyGalleryLightbox title={property.title} images={property.images} variant={galleryStyle} />
      </div>

      {/* Main Detail Grid */}
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-8 d-flex flex-column gap-4">
            {/* Overview Specs */}
            <div className="hl-card">
              <h5 className="fw-7 mb-3">Overview</h5>
              <div className="row g-3">
                {[
                  { icon: BedDouble, label: "Bedrooms", value: property.bedrooms },
                  { icon: Bath, label: "Bathrooms", value: property.bathrooms },
                  { icon: Maximize2, label: "Living Area", value: `${property.areaSqft.toLocaleString()} sqft` },
                  { icon: Car, label: "Garages", value: property.garages },
                  { icon: Calendar, label: "Year Built", value: property.yearBuilt },
                  { icon: ShieldCheck, label: "Type", value: property.propertyTypeName },
                ].map((spec) => (
                  <div key={spec.label} className="col-md-4 col-6">
                    <div className="d-flex align-items-center gap-3 p-2 rounded-3 bg-light">
                      <div className="hl-kpi-icon" style={{ width: 44, height: 44 }}>
                        <spec.icon size={19} />
                      </div>
                      <div>
                        <div className="text-muted" style={{ fontSize: 12 }}>{spec.label}</div>
                        <div className="fw-7 small">{spec.value}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="hl-card">
              <h5 className="fw-7 mb-3">Description</h5>
              <p className="text-muted mb-0" style={{ lineHeight: 1.8 }}>
                {property.description}
              </p>
            </div>

            {/* Amenities */}
            <div className="hl-card">
              <h5 className="fw-7 mb-3">Amenities & Features</h5>
              <div className="row g-2">
                {amenityLabels.map((label) => (
                  <div key={label} className="col-md-4 col-6 small d-flex align-items-center gap-2 py-1">
                    <CheckCircle2 size={15} className="text-primary flex-shrink-0" />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Floor Plans */}
            {property.floorPlans.length > 0 && (
              <div className="hl-card">
                <h5 className="fw-7 mb-3">Floor Plans</h5>
                <div className="d-flex flex-column gap-3">
                  {property.floorPlans.map((fp) => (
                    <div key={fp.id} className="border rounded-3 p-3">
                      <div className="d-flex justify-content-between flex-wrap gap-2 mb-2">
                        <strong>{fp.title}</strong>
                        <span className="small text-muted">
                          {fp.bedrooms} Beds · {fp.bathrooms} Baths · {fp.areaSqft} sqft
                        </span>
                      </div>
                      <p className="small text-muted mb-2">{fp.description}</p>
                      <img src={fp.imageUrl} alt={fp.title} className="w-100 rounded-2" style={{ maxHeight: 280, objectFit: "contain", background: "#f8fafc" }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* File Attachments */}
            {property.attachments.length > 0 && (
              <div className="hl-card">
                <h5 className="fw-7 mb-3">Documents & Attachments</h5>
                <div className="d-flex flex-wrap gap-3">
                  {property.attachments.map((att) => (
                    <a
                      key={att.label}
                      href={att.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-light border rounded-3 d-inline-flex align-items-center gap-2 px-3 py-2 text-decoration-none"
                    >
                      <FileText size={16} className="text-primary" />
                      <span className="small fw-6 text-dark">{att.label}</span>
                      <span className="badge bg-white text-muted border">{att.sizeLabel}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Video */}
            {property.videoUrl && (
              <div className="hl-card">
                <h5 className="fw-7 mb-3">Property Video Tour</h5>
                <div className="ratio ratio-16x9 rounded-3 overflow-hidden">
                  <iframe src={property.videoUrl} title={property.title} allowFullScreen />
                </div>
              </div>
            )}

            {/* 360 Virtual Tour */}
            {property.virtualTourUrl && (
              <div className="hl-card">
                <h5 className="fw-7 mb-3">360° Virtual Tour</h5>
                <div className="ratio ratio-16x9 rounded-3 overflow-hidden">
                  <iframe src={property.virtualTourUrl} title={`${property.title} 360 Tour`} allowFullScreen />
                </div>
              </div>
            )}

            {/* Map Location */}
            <div className="hl-card">
              <h5 className="fw-7 mb-3">Location</h5>
              <InteractivePropertyMap properties={[property]} height={340} />
            </div>

            {/* Working Mortgage Calculator */}
            <MortgageCalculator defaultPrice={property.purpose === "FOR_SALE" ? property.price : 450000} />

            {/* Reviews */}
            <PropertyReviewsSection propertyId={property.id} initialReviews={reviews} />
          </div>

          <div className="col-lg-4" id="contact-agent-card">
            <PropertyContactAndBooking
              propertyId={property.id}
              agentName={property.agent?.name || "Homelengo Advisor"}
              agentPhone={property.agent?.phone || "+1 (333) 345-6868"}
              agentEmail={property.agent?.email || "hello@homelengo.com"}
              agentAvatar={property.agent?.avatarUrl || "/images/agents/agent-1.jpg"}
              currentUserName={currentUser?.name}
              currentUserEmail={currentUser?.email}
            />
          </div>
        </div>
      </div>

      {/* Sticky Mobile Bottom Action Bar */}
      <div className="hl-mobile-sticky-cta d-flex d-lg-none align-items-center justify-content-between gap-3">
        <div>
          <div className="text-muted" style={{ fontSize: 11 }}>{property.purpose === "FOR_SALE" ? "Asking Price" : "Monthly Rent"}</div>
          <div className="fw-8 text-primary" style={{ fontSize: 18 }}>
            {formatPrice(property.price, property.currency, property.pricePeriod)}
          </div>
        </div>
        <a
          href="#contact-agent-card"
          className="tf-btn primary px-4 py-2 text-decoration-none fw-6 small flex-shrink-0"
        >
          Contact / Schedule Viewing
        </a>
      </div>
    </div>
  );
}

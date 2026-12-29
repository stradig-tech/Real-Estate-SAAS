import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getEnrichedProperties, readDb, updateDb } from "@/lib/store";
import { getCurrentUser, isAgentRole } from "@/lib/auth";
import { slugify } from "@/lib/format";

const createPropertySchema = z.object({
  title: z.string().min(4).max(160),
  description: z.string().min(10).max(5000),
  purpose: z.enum(["FOR_SALE", "FOR_RENT"]),
  propertyTypeSlug: z.string().min(1),
  citySlug: z.string().min(1),
  price: z.coerce.number().positive(),
  pricePeriod: z.enum(["TOTAL", "MONTH", "YEAR"]).default("TOTAL"),
  address: z.string().min(4),
  neighborhood: z.string().optional(),
  zipCode: z.string().default("00000"),
  state: z.string().min(2),
  country: z.string().default("United States"),
  latitude: z.coerce.number().default(34.0522),
  longitude: z.coerce.number().default(-118.2437),
  bedrooms: z.coerce.number().int().min(0).default(2),
  bathrooms: z.coerce.number().int().min(0).default(2),
  rooms: z.coerce.number().int().min(1).default(4),
  garages: z.coerce.number().int().min(0).default(1),
  areaSqft: z.coerce.number().positive().default(1200),
  yearBuilt: z.coerce.number().int().min(1800).max(2035).default(2024),
  videoUrl: z.string().optional(),
  virtualTourUrl: z.string().optional(),
  galleryVariant: z.enum(["V1_MOSAIC", "V2_CAROUSEL", "V3_MASONRY", "V4_STAGE_THUMBS"]).default("V1_MOSAIC"),
  images: z.array(z.string()).min(1).default(["/images/home/house-1.jpg"]),
  amenities: z.array(z.string()).default([]),
  saveAsDraft: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const purpose = searchParams.get("purpose");
  const type = searchParams.get("type");
  const city = searchParams.get("city");
  const q = searchParams.get("q")?.toLowerCase().trim();
  const minPrice = Number(searchParams.get("minPrice") || 0);
  const maxPrice = Number(searchParams.get("maxPrice") || 0);
  const beds = Number(searchParams.get("beds") || 0);
  const baths = Number(searchParams.get("baths") || 0);
  const amenity = searchParams.get("amenities");
  const sort = searchParams.get("sort") || "featured";
  const featured = searchParams.get("featured");

  const db = readDb();
  let list = getEnrichedProperties(db, false);

  if (purpose === "FOR_SALE" || purpose === "FOR_RENT") {
    list = list.filter((p) => p.purpose === purpose);
  }
  if (type && type !== "all") {
    list = list.filter((p) => p.propertyTypeSlug === type);
  }
  if (city && city !== "all") {
    list = list.filter((p) => p.citySlug === city || p.cityName.toLowerCase().includes(city.toLowerCase()));
  }
  if (q) {
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.cityName.toLowerCase().includes(q) ||
        (p.neighborhood?.toLowerCase().includes(q) ?? false) ||
        p.description.toLowerCase().includes(q)
    );
  }
  if (minPrice > 0) list = list.filter((p) => p.price >= minPrice);
  if (maxPrice > 0) list = list.filter((p) => p.price <= maxPrice);
  if (beds > 0) list = list.filter((p) => p.bedrooms >= beds);
  if (baths > 0) list = list.filter((p) => p.bathrooms >= baths);
  if (featured === "true") list = list.filter((p) => p.isFeatured);
  if (amenity) {
    const required = amenity.split(",").filter(Boolean);
    list = list.filter((p) => required.every((a) => p.amenities.includes(a)));
  }

  if (sort === "price_asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price_desc") list.sort((a, b) => b.price - a.price);
  else if (sort === "newest") list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  else list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.viewsCount - a.viewsCount);

  return NextResponse.json({ properties: list, total: list.length });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  if (!isAgentRole(user.role)) {
    return NextResponse.json({ error: "Upgrade to an Agent or Agency account to publish properties." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = createPropertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid property payload." }, { status: 400 });
    }

    const data = parsed.data;
    const now = new Date().toISOString();

    const result = updateDb((db) => {
      const orgId = user.organizationId || db.organizations[0]?.id || "org-crestview";
      const org = db.organizations.find((o) => o.id === orgId);
      const plan = db.plans.find((p) => p.id === org?.planId);

      // Atomic SaaS Quota check for non-draft submissions
      if (!data.saveAsDraft && plan && user.role !== "SUPER_ADMIN") {
        const activeCount = db.properties.filter(
          (p) => p.organizationId === orgId && (p.status === "PUBLISHED" || p.status === "PENDING_REVIEW")
        ).length;
        if (activeCount >= plan.maxActiveListings) {
          return {
            error: `Listing quota reached (${activeCount}/${plan.maxActiveListings}) for your ${plan.name} plan. Upgrade to publish more listings.`,
            status: 402,
          };
        }
      }

      const status = data.saveAsDraft
        ? "DRAFT"
        : org?.autoApprove || user.role === "SUPER_ADMIN"
        ? "PUBLISHED"
        : "PENDING_REVIEW";

      const shouldFeature = Boolean(data.isFeatured && org && org.featuredCredits > 0);
      if (shouldFeature && org) {
        org.featuredCredits -= 1;
      }

      const id = `prop-${Date.now()}`;
      const property = {
        id,
        organizationId: orgId,
        agentUserId: user.id,
        propertyTypeSlug: data.propertyTypeSlug,
        citySlug: data.citySlug,
        title: data.title,
        slug: `${slugify(data.title)}-${id.slice(-4)}`,
        description: data.description,
        purpose: data.purpose,
        status: status as "DRAFT" | "PENDING_REVIEW" | "PUBLISHED",
        price: data.price,
        currency: "USD",
        pricePeriod: data.purpose === "FOR_RENT" && data.pricePeriod === "TOTAL" ? "MONTH" : data.pricePeriod,
        address: data.address,
        neighborhood: data.neighborhood,
        zipCode: data.zipCode,
        state: data.state,
        country: data.country,
        latitude: data.latitude,
        longitude: data.longitude,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        rooms: data.rooms,
        garages: data.garages,
        areaSqft: data.areaSqft,
        yearBuilt: data.yearBuilt,
        videoUrl: data.videoUrl,
        virtualTourUrl: data.virtualTourUrl,
        galleryVariant: data.galleryVariant,
        isFeatured: shouldFeature,
        images: data.images,
        attachments: [],
        floorPlans: [],
        amenities: data.amenities,
        viewsCount: 0,
        publishedAt: status === "PUBLISHED" ? now : undefined,
        createdAt: now,
        updatedAt: now,
      };

      db.properties.unshift(property);
      db.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actorName: user.name,
        action: `PROPERTY_${status}`,
        entityType: "Property",
        entityId: property.id,
        summary: `${user.name} submitted "${property.title}" (${status}).`,
        createdAt: now,
      });

      return { property };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status || 400 });
    }

    return NextResponse.json({ property: result.property }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create property." }, { status: 500 });
  }
}

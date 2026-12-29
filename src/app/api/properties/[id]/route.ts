import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { enrichProperty, readDb, updateDb } from "@/lib/store";
import type { PropertyStatus } from "@/types/domain";

const updatePropertySchema = z.object({
  title: z.string().min(4).max(160).optional(),
  description: z.string().min(10).max(5000).optional(),
  purpose: z.enum(["FOR_SALE", "FOR_RENT"]).optional(),
  propertyTypeSlug: z.string().min(1).optional(),
  citySlug: z.string().min(1).optional(),
  price: z.coerce.number().positive().optional(),
  pricePeriod: z.enum(["TOTAL", "MONTH", "YEAR"]).optional(),
  address: z.string().min(4).optional(),
  neighborhood: z.string().optional(),
  zipCode: z.string().optional(),
  state: z.string().optional(),
  bedrooms: z.coerce.number().int().min(0).optional(),
  bathrooms: z.coerce.number().int().min(0).optional(),
  garages: z.coerce.number().int().min(0).optional(),
  areaSqft: z.coerce.number().positive().optional(),
  yearBuilt: z.coerce.number().int().min(1800).max(2035).optional(),
  videoUrl: z.string().optional(),
  virtualTourUrl: z.string().optional(),
  galleryVariant: z.enum(["V1_MOSAIC", "V2_CAROUSEL", "V3_MASONRY", "V4_STAGE_THUMBS"]).optional(),
  images: z.array(z.string()).min(1).optional(),
  amenities: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  rejectionReason: z.string().max(500).optional(),
  status: z
    .enum([
      "DRAFT",
      "PENDING_REVIEW",
      "PUBLISHED",
      "UNDER_OFFER",
      "SOLD",
      "RENTED",
      "EXPIRED",
      "REJECTED",
      "ARCHIVED",
    ])
    .optional(),
});

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const user = await getCurrentUser();
  const db = readDb();
  const prop = db.properties.find((p) => p.id === id || p.slug === id);
  if (!prop) return NextResponse.json({ error: "Property not found." }, { status: 404 });

  if (prop.status !== "PUBLISHED") {
    const canView =
      user &&
      (isAdminRole(user.role) ||
        prop.agentUserId === user.id ||
        (user.role === "AGENCY_OWNER" && user.organizationId === prop.organizationId));
    if (!canView) {
      return NextResponse.json({ error: "Property not found." }, { status: 404 });
    }
  }

  return NextResponse.json({ property: enrichProperty(prop, db) });
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = updatePropertySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const res = updateDb((db) => {
    const prop = db.properties.find((p) => p.id === id);
    if (!prop) return { error: "Property not found.", status: 404 };

    const isOwner =
      prop.agentUserId === user.id ||
      (user.organizationId && prop.organizationId === user.organizationId && user.role === "AGENCY_OWNER");
    if (!isOwner && !isAdminRole(user.role)) {
      return { error: "You do not have permission to edit this listing.", status: 403 };
    }

    const now = new Date().toISOString();
    if (data.status) {
      const nextStatus = data.status as PropertyStatus;
      if ((nextStatus === "PUBLISHED" || nextStatus === "REJECTED") && !isAdminRole(user.role)) {
        const org = db.organizations.find((o) => o.id === prop.organizationId);
        if (!(nextStatus === "PUBLISHED" && org?.autoApprove)) {
          return { error: "Only moderators/admins can approve or reject listings.", status: 403 };
        }
      }
      prop.status = nextStatus;
      if (nextStatus === "PUBLISHED" && !prop.publishedAt) prop.publishedAt = now;
    }

    if (data.title !== undefined) prop.title = data.title.trim();
    if (data.description !== undefined) prop.description = data.description;
    if (data.purpose !== undefined) prop.purpose = data.purpose;
    if (data.propertyTypeSlug !== undefined) prop.propertyTypeSlug = data.propertyTypeSlug;
    if (data.citySlug !== undefined) {
      prop.citySlug = data.citySlug;
      const city = db.cities.find((c) => c.slug === data.citySlug);
      if (city) {
        prop.state = data.state ?? city.state;
      }
    }
    if (data.price !== undefined) prop.price = data.price;
    if (data.pricePeriod !== undefined) prop.pricePeriod = data.pricePeriod;
    if (data.address !== undefined) prop.address = data.address;
    if (data.neighborhood !== undefined) prop.neighborhood = data.neighborhood;
    if (data.zipCode !== undefined) prop.zipCode = data.zipCode;
    if (data.state !== undefined) prop.state = data.state;
    if (data.bedrooms !== undefined) prop.bedrooms = data.bedrooms;
    if (data.bathrooms !== undefined) prop.bathrooms = data.bathrooms;
    if (data.garages !== undefined) prop.garages = data.garages;
    if (data.areaSqft !== undefined) prop.areaSqft = data.areaSqft;
    if (data.yearBuilt !== undefined) prop.yearBuilt = data.yearBuilt;
    if (data.videoUrl !== undefined) prop.videoUrl = data.videoUrl;
    if (data.virtualTourUrl !== undefined) prop.virtualTourUrl = data.virtualTourUrl;
    if (data.galleryVariant !== undefined) prop.galleryVariant = data.galleryVariant;
    if (data.images !== undefined) prop.images = data.images;
    if (data.amenities !== undefined) prop.amenities = data.amenities;
    if (data.rejectionReason !== undefined && isAdminRole(user.role)) prop.rejectionReason = data.rejectionReason;
    if (data.isFeatured !== undefined && isAdminRole(user.role)) prop.isFeatured = data.isFeatured;

    prop.updatedAt = now;

    db.auditLogs.unshift({
      id: `log-${crypto.randomUUID().slice(0, 8)}`,
      actorName: user.name,
      action: "PROPERTY_UPDATE",
      entityType: "Property",
      entityId: prop.id,
      summary: `Updated "${prop.title}" (status: ${prop.status}).`,
      createdAt: now,
    });

    return { property: prop };
  });

  if ("error" in res) return NextResponse.json({ error: res.error }, { status: res.status });
  return NextResponse.json({ property: res.property });
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { id } = await context.params;

  const res = updateDb((db) => {
    const idx = db.properties.findIndex((p) => p.id === id);
    if (idx === -1) return { error: "Property not found.", status: 404 };
    const prop = db.properties[idx];
    const isOwner =
      prop.agentUserId === user.id ||
      (user.organizationId && prop.organizationId === user.organizationId && user.role === "AGENCY_OWNER");
    if (!isOwner && !isAdminRole(user.role)) {
      return { error: "Forbidden.", status: 403 };
    }
    db.properties.splice(idx, 1);
    db.savedProperties = db.savedProperties.filter((s) => s.propertyId !== id);
    return { ok: true };
  });

  if ("error" in res) return NextResponse.json({ error: res.error }, { status: res.status });
  return NextResponse.json({ ok: true });
}

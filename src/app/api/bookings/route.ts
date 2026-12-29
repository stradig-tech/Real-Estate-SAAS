import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/store";
import type { TourStatus } from "@/types/domain";

const bookingSchema = z.object({
  propertyId: z.string().min(1),
  visitorName: z.string().min(2),
  visitorEmail: z.string().email(),
  visitorPhone: z.string().optional(),
  tourType: z.enum(["IN_PERSON", "VIDEO"]).default("IN_PERSON"),
  scheduledFor: z.string().min(4),
  notes: z.string().optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  const orgMemberIds =
    user.role === "AGENCY_OWNER" && user.organizationId
      ? db.users.filter((u) => u.organizationId === user.organizationId).map((u) => u.id)
      : [user.id];

  const list = isAdminRole(user.role)
    ? db.tourBookings
    : db.tourBookings.filter((b) => orgMemberIds.includes(b.agentUserId) || b.buyerUserId === user.id);
  return NextResponse.json({ bookings: list });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid viewing request." }, { status: 400 });

  const now = new Date().toISOString();
  const res = updateDb((db) => {
    const prop = db.properties.find((p) => p.id === parsed.data.propertyId);
    if (!prop) return { error: "Property not found." };
    const booking = {
      id: `tour-${crypto.randomUUID().slice(0, 8)}`,
      propertyId: prop.id,
      buyerUserId: user?.id,
      agentUserId: prop.agentUserId,
      visitorName: parsed.data.visitorName,
      visitorEmail: parsed.data.visitorEmail,
      visitorPhone: parsed.data.visitorPhone,
      tourType: parsed.data.tourType,
      scheduledFor: parsed.data.scheduledFor,
      status: "REQUESTED" as TourStatus,
      notes: parsed.data.notes,
      createdAt: now,
    };
    db.tourBookings.unshift(booking);
    return { booking };
  });

  if ("error" in res) return NextResponse.json({ error: res.error }, { status: 404 });
  return NextResponse.json({ booking: res.booking }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  let body: { id?: string; status?: TourStatus };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const updated = updateDb((db) => {
    const item = db.tourBookings.find((b) => b.id === body.id);
    if (!item) return null;
    const sameOrg =
      user.role === "AGENCY_OWNER" &&
      user.organizationId &&
      db.users.find((u) => u.id === item.agentUserId)?.organizationId === user.organizationId;
    if (item.agentUserId !== user.id && item.buyerUserId !== user.id && !sameOrg && !isAdminRole(user.role)) return null;
    if (body.status) item.status = body.status;
    return item;
  });

  if (!updated) return NextResponse.json({ error: "Booking not found or forbidden." }, { status: 404 });
  return NextResponse.json({ booking: updated });
}

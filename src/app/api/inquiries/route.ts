import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/store";
import type { InquiryStatus } from "@/types/domain";

const inquirySchema = z.object({
  propertyId: z.string().min(1),
  senderName: z.string().min(2),
  senderEmail: z.string().email(),
  senderPhone: z.string().optional(),
  message: z.string().min(5).max(2000),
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
    ? db.inquiries
    : db.inquiries.filter((i) => orgMemberIds.includes(i.agentUserId) || i.buyerUserId === user.id);
  return NextResponse.json({ inquiries: list });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid inquiry." }, { status: 400 });

  const now = new Date().toISOString();
  const res = updateDb((db) => {
    const property = db.properties.find((p) => p.id === parsed.data.propertyId);
    if (!property) return { error: "Property not found." };

    const inquiry = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      propertyId: property.id,
      buyerUserId: user?.id,
      agentUserId: property.agentUserId,
      senderName: parsed.data.senderName,
      senderEmail: parsed.data.senderEmail,
      senderPhone: parsed.data.senderPhone,
      message: parsed.data.message,
      status: "NEW" as InquiryStatus,
      createdAt: now,
    };
    db.inquiries.unshift(inquiry);

    if (user) {
      let conv = db.conversations.find(
        (c) => c.propertyId === property.id && c.buyerId === user.id && c.agentId === property.agentUserId
      );
      if (!conv) {
        conv = {
          id: `conv-${crypto.randomUUID().slice(0, 8)}`,
          propertyId: property.id,
          subject: property.title,
          buyerId: user.id,
          agentId: property.agentUserId,
          messages: [],
          updatedAt: now,
        };
        db.conversations.unshift(conv);
      }
      conv.messages.push({
        id: `msg-${crypto.randomUUID().slice(0, 8)}`,
        senderUserId: user.id,
        senderName: user.name,
        senderAvatar: user.avatarUrl,
        body: parsed.data.message,
        createdAt: now,
        isRead: false,
      });
      conv.updatedAt = now;
    }

    return { inquiry };
  });

  if ("error" in res) return NextResponse.json({ error: res.error }, { status: 404 });
  return NextResponse.json({ inquiry: res.inquiry }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  let body: { id?: string; status?: InquiryStatus; internalNotes?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const updated = updateDb((db) => {
    const item = db.inquiries.find((i) => i.id === body.id);
    if (!item) return null;
    const sameOrg =
      user.role === "AGENCY_OWNER" &&
      user.organizationId &&
      db.users.find((u) => u.id === item.agentUserId)?.organizationId === user.organizationId;
    if (item.agentUserId !== user.id && !sameOrg && !isAdminRole(user.role)) return null;
    if (body.status) item.status = body.status;
    if (typeof body.internalNotes === "string") item.internalNotes = body.internalNotes;
    return item;
  });

  if (!updated) return NextResponse.json({ error: "Inquiry not found or forbidden." }, { status: 404 });
  return NextResponse.json({ inquiry: updated });
}

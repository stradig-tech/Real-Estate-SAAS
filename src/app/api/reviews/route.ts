import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { updateDb } from "@/lib/store";

const reviewSchema = z.object({
  propertyId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().min(2).max(120),
  comment: z.string().min(5).max(1000),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to post a review." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid review fields." }, { status: 400 });

  const result = updateDb((db) => {
    const property = db.properties.find((p) => p.id === parsed.data.propertyId);
    if (!property) return { error: "Property not found." };

    const created = {
      id: `rev-item-${crypto.randomUUID().slice(0, 8)}`,
      propertyId: parsed.data.propertyId,
      userId: user.id,
      authorName: user.name,
      authorAvatar: user.avatarUrl,
      rating: parsed.data.rating,
      title: parsed.data.title,
      comment: parsed.data.comment,
      status: "APPROVED" as const,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(created);
    return { review: created };
  });

  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 404 });
  return NextResponse.json({ review: result.review }, { status: 201 });
}

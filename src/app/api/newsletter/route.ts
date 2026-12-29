import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { updateDb } from "@/lib/store";

const newsletterSchema = z.object({ email: z.string().email() });

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

  const email = parsed.data.email.toLowerCase();
  const result = updateDb((db) => {
    if (db.newsletterSubscribers.some((s) => s.email === email)) {
      return { duplicate: true };
    }
    db.newsletterSubscribers.unshift({ id: `nl-${Date.now()}`, email, createdAt: new Date().toISOString() });
    return { duplicate: false };
  });

  if (result.duplicate) {
    return NextResponse.json({ ok: true, message: "You are already subscribed to our newsletter." });
  }
  return NextResponse.json({ ok: true, message: "Subscribed! Welcome to Homelengo market insights." }, { status: 201 });
}

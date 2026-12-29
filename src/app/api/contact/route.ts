import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { updateDb } from "@/lib/store";

const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(2),
  message: z.string().min(5),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid contact form." }, { status: 400 });

  updateDb((db) => {
    db.contactSubmissions.unshift({
      id: `cnt-${Date.now()}`,
      ...parsed.data,
      createdAt: new Date().toISOString(),
    });
  });

  return NextResponse.json({ ok: true, message: "Thank you! Our team has received your message and will reply shortly." }, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/store";

const searchSchema = z.object({
  name: z.string().min(2).max(120),
  filters: z.record(z.string()),
  alertFrequency: z.enum(["INSTANT", "DAILY", "WEEKLY", "OFF"]).default("DAILY"),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  return NextResponse.json({ savedSearches: db.savedSearches.filter((s) => s.userId === user.id) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to save searches." }, { status: 401 });
  const body = await req.json();
  const parsed = searchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid saved search." }, { status: 400 });

  const item = updateDb((db) => {
    const created = {
      id: `ss-${Date.now()}`,
      userId: user.id,
      name: parsed.data.name,
      filters: parsed.data.filters,
      alertFrequency: parsed.data.alertFrequency,
      createdAt: new Date().toISOString(),
    };
    db.savedSearches.unshift(created);
    return created;
  });

  return NextResponse.json({ savedSearch: item }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required." }, { status: 400 });

  updateDb((db) => {
    db.savedSearches = db.savedSearches.filter((s) => !(s.id === id && s.userId === user.id));
  });
  return NextResponse.json({ ok: true });
}

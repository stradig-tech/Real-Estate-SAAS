import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/store";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ propertyIds: [] });
  const db = readDb();
  const propertyIds = db.savedProperties.filter((s) => s.userId === user.id).map((s) => s.propertyId);
  return NextResponse.json({ propertyIds });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to save properties." }, { status: 401 });
  const { propertyId } = await req.json();
  if (!propertyId) return NextResponse.json({ error: "propertyId required." }, { status: 400 });

  const saved = updateDb((db) => {
    const idx = db.savedProperties.findIndex((s) => s.userId === user.id && s.propertyId === propertyId);
    if (idx >= 0) {
      db.savedProperties.splice(idx, 1);
      return false;
    }
    db.savedProperties.push({ userId: user.id, propertyId, createdAt: new Date().toISOString() });
    return true;
  });

  return NextResponse.json({ saved, propertyId });
}

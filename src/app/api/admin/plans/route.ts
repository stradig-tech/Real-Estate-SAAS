import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/store";

export async function GET() {
  const db = readDb();
  return NextResponse.json({ plans: db.plans });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const { id, priceMonthlyCents, priceYearlyCents, maxActiveListings, maxFeaturedListings, maxTeamSeats, isPopular } =
    await req.json();

  const updated = updateDb((db) => {
    const plan = db.plans.find((p) => p.id === id);
    if (!plan) return null;
    if (typeof priceMonthlyCents === "number") plan.priceMonthlyCents = priceMonthlyCents;
    if (typeof priceYearlyCents === "number") plan.priceYearlyCents = priceYearlyCents;
    if (typeof maxActiveListings === "number") plan.maxActiveListings = maxActiveListings;
    if (typeof maxFeaturedListings === "number") plan.maxFeaturedListings = maxFeaturedListings;
    if (typeof maxTeamSeats === "number") plan.maxTeamSeats = maxTeamSeats;
    if (typeof isPopular === "boolean") plan.isPopular = isPopular;
    return plan;
  });

  if (!updated) return NextResponse.json({ error: "Plan not found." }, { status: 404 });
  return NextResponse.json({ plan: updated });
}

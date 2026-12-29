import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { updateDb } from "@/lib/store";

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  let body: { id?: string; isVerified?: boolean; autoApprove?: boolean; featuredCredits?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const updated = updateDb((db) => {
    const org = db.organizations.find((o) => o.id === body.id);
    if (!org) return null;
    if (typeof body.isVerified === "boolean") org.isVerified = body.isVerified;
    if (typeof body.autoApprove === "boolean") org.autoApprove = body.autoApprove;
    if (typeof body.featuredCredits === "number" && body.featuredCredits >= 0) {
      org.featuredCredits = body.featuredCredits;
    }
    return org;
  });

  if (!updated) return NextResponse.json({ error: "Organization not found." }, { status: 404 });
  return NextResponse.json({ organization: updated });
}

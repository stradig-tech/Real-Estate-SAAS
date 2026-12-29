import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { updateDb } from "@/lib/store";

/**
 * Subscription checkout handler.
 * When STRIPE_SECRET_KEY is configured, replace the simulated instant switch
 * with a Stripe Checkout Session creation returning `{ url: session.url }`.
 */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in to subscribe." }, { status: 401 });

  const { planId, interval = "MONTHLY" } = await req.json();
  if (!planId) return NextResponse.json({ error: "planId required." }, { status: 400 });

  const now = new Date();
  const periodEnd = new Date(now.getTime() + (interval === "YEARLY" ? 365 : 30) * 86400 * 1000);

  const res = updateDb((db) => {
    const plan = db.plans.find((p) => p.id === planId);
    if (!plan) return { error: "Plan not found." };

    let org = db.organizations.find((o) => o.id === user.organizationId);
    if (!org) {
      org = {
        id: `org-${Date.now()}`,
        name: `${user.name} Realty`,
        slug: `org-${Date.now()}`,
        type: "SOLO_AGENT",
        logoUrl: "/images/partner/partner1.svg",
        description: "Personal agent workspace.",
        phone: user.phone,
        email: user.email,
        address: "",
        isVerified: false,
        autoApprove: false,
        featuredCredits: plan.maxFeaturedListings,
        planId: plan.id,
        subscriptionStatus: "ACTIVE",
        billingInterval: interval,
        currentPeriodEnd: periodEnd.toISOString(),
        createdAt: now.toISOString(),
      };
      db.organizations.push(org);
      const dbUser = db.users.find((u) => u.id === user.id);
      if (dbUser) {
        dbUser.organizationId = org.id;
        if (dbUser.role === "BUYER_RENTER") dbUser.role = "AGENT";
      }
    } else {
      org.planId = plan.id;
      org.subscriptionStatus = "ACTIVE";
      org.billingInterval = interval;
      org.featuredCredits = Math.max(org.featuredCredits, plan.maxFeaturedListings);
      org.currentPeriodEnd = periodEnd.toISOString();
    }

    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      actorName: user.name,
      action: "SUBSCRIPTION_UPDATE",
      entityType: "Organization",
      entityId: org.id,
      summary: `Switched plan to ${plan.name} (${interval}).`,
      createdAt: now.toISOString(),
    });

    return { organization: org, plan };
  });

  if ("error" in res) return NextResponse.json({ error: res.error }, { status: 404 });

  return NextResponse.json({
    mode: process.env.STRIPE_SECRET_KEY ? "stripe-configured" : "local-sandbox",
    organization: res.organization,
    plan: res.plan,
    message: `Subscription activated on ${res.plan.name} (${interval}).`,
  });
}

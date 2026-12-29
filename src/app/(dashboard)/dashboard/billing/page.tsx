import { getCurrentUser } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { PricingClient } from "@/app/(public)/pricing/PricingClient";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const user = await getCurrentUser();
  const db = readDb();
  if (!user) return null;

  const org = user.organizationId ? db.organizations.find((o) => o.id === user.organizationId) : null;
  const plan = org ? db.plans.find((p) => p.id === org.planId) : null;
  const activeListings = org
    ? db.properties.filter((p) => p.organizationId === org.id && (p.status === "PUBLISHED" || p.status === "PENDING_REVIEW")).length
    : 0;
  const usagePct = plan ? Math.min(100, Math.round((activeListings / Math.max(1, plan.maxActiveListings)) * 100)) : 0;

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h3 className="fw-8 mb-1">Subscription & Billing</h3>
        <p className="small text-muted mb-0">
          Manage your organization&apos;s SaaS tier, listing quota meter, and featured placement credits.
        </p>
      </div>

      {org && plan && (
        <div className="hl-card p-4">
          <div className="row g-4 align-items-center">
            <div className="col-md-5">
              <div className="small text-muted">Organization</div>
              <h4 className="fw-8 mb-1">{org.name}</h4>
              <div className="d-flex gap-2">
                <span className="hl-badge hl-badge-primary">{plan.name} Plan</span>
                <span className="hl-badge hl-badge-success">{org.subscriptionStatus}</span>
              </div>
              <div className="small text-muted mt-2">
                Renews {formatDate(org.currentPeriodEnd)} · {org.billingInterval}
              </div>
            </div>
            <div className="col-md-4">
              <div className="d-flex justify-content-between small mb-1">
                <span className="fw-6">Active Listing Quota</span>
                <span className="fw-7">{activeListings} / {plan.maxActiveListings}</span>
              </div>
              <div className="progress rounded-pill" style={{ height: 10 }}>
                <div className="progress-bar bg-primary" style={{ width: `${usagePct}%` }} />
              </div>
            </div>
            <div className="col-md-3 text-md-end">
              <div className="small text-muted">Featured Boost Credits</div>
              <div className="h3 fw-8 text-primary mb-0">{org.featuredCredits}</div>
            </div>
          </div>
        </div>
      )}

      <PricingClient
        plans={[...db.plans].sort((a, b) => a.sortOrder - b.sortOrder)}
        activePlanId={org?.planId}
      />
    </div>
  );
}

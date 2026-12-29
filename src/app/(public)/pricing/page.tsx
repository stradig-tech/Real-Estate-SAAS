import { PageBanner } from "@/components/layout/PageBanner";
import { readDb } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";
import { PricingClient } from "./PricingClient";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const db = readDb();
  const user = await getCurrentUser();
  const activeOrg = user?.organizationId
    ? db.organizations.find((o) => o.id === user.organizationId)
    : undefined;

  return (
    <>
      <PageBanner title="SaaS Plans & Pricing" breadcrumb="Pricing" image="/images/page-title/page-title-6.jpg" />
      <section className="hl-section">
        <div className="container">
          <div className="text-center mx-auto mb-4" style={{ maxWidth: 680 }}>
            <div className="hl-section-title-sub">Built For Agents & Brokerages</div>
            <h2 className="fw-8 mb-2">Transparent Subscription Tiers</h2>
            <p className="text-muted">
              Every plan includes interactive map search, verified lead CRM, viewing appointments, and instant quota upgrades.
              No placeholder hotel perks—real estate SaaS entitlements synced live with your workspace.
            </p>
          </div>
          <PricingClient
            plans={[...db.plans].sort((a, b) => a.sortOrder - b.sortOrder)}
            activePlanId={activeOrg?.planId}
          />
        </div>
      </section>
    </>
  );
}

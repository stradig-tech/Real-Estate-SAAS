import Link from "next/link";
import { Building2, Clock, CreditCard, DollarSign, Palette, Users } from "lucide-react";
import { getPublishedRevision, readDb } from "@/lib/store";
import { formatDate, formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default function AdminOverviewPage() {
  const db = readDb();
  const published = getPublishedRevision(db);
  const pendingCount = db.properties.filter((p) => p.status === "PENDING_REVIEW").length;

  const mrr = db.organizations.reduce((sum, org) => {
    const plan = db.plans.find((p) => p.id === org.planId);
    if (!plan || org.subscriptionStatus === "CANCELED") return sum;
    return sum + (org.billingInterval === "YEARLY" ? plan.priceYearlyCents / 1200 : plan.priceMonthlyCents / 100);
  }, 0);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h3 className="fw-8 mb-1">Platform Overview</h3>
          <p className="small text-muted mb-0">
            Live SaaS revenue, active marketplace inventory, and published CMS revision status.
          </p>
        </div>
        <Link href="/admin/cms" className="hl-card py-2 px-3 text-decoration-none d-flex align-items-center gap-3">
          <Palette size={20} className="text-primary" />
          <div>
            <div className="text-muted" style={{ fontSize: 11 }}>Live Site Revision</div>
            <div className="fw-8 small text-dark">
              v{published.versionNumber} · {published.activeHomeVariant}
            </div>
          </div>
        </Link>
      </div>

      <div className="row g-3">
        {[
          { icon: DollarSign, label: "Estimated MRR", value: formatPrice(Math.round(mrr)) },
          { icon: Building2, label: "Total Listings", value: db.properties.length },
          { icon: Clock, label: "Moderation Queue", value: pendingCount },
          { icon: Users, label: "Registered Users", value: db.users.length },
        ].map((kpi) => (
          <div key={kpi.label} className="col-xl-3 col-md-6">
            <div className="hl-kpi-card">
              <div className="hl-kpi-icon"><kpi.icon size={24} /></div>
              <div>
                <div className="small text-muted">{kpi.label}</div>
                <div className="h3 fw-8 mb-0">{kpi.value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="hl-card h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-7 mb-0">Subscribed Organizations</h5>
              <Link href="/admin/plans" className="small fw-6 text-primary text-decoration-none d-inline-flex align-items-center gap-1">
                <CreditCard size={14} /> Manage Plans
              </Link>
            </div>
            <div className="d-flex flex-column gap-3">
              {db.organizations.map((org) => {
                const plan = db.plans.find((p) => p.id === org.planId);
                return (
                  <div key={org.id} className="d-flex justify-content-between align-items-center border-bottom pb-2">
                    <div>
                      <div className="fw-7 small">{org.name}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>{org.email}</div>
                    </div>
                    <div className="text-end">
                      <span className="hl-badge hl-badge-primary">{plan?.name}</span>
                      <div className="text-muted" style={{ fontSize: 11 }}>{org.subscriptionStatus}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="hl-card h-100">
            <h5 className="fw-7 mb-3">Recent Audit Log</h5>
            <div className="d-flex flex-column gap-2">
              {db.auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="border-bottom pb-2 small">
                  <div className="d-flex justify-content-between">
                    <span className="fw-7">{log.action}</span>
                    <span className="text-muted" style={{ fontSize: 11 }}>{formatDate(log.createdAt)}</span>
                  </div>
                  <div className="text-muted">{log.summary}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

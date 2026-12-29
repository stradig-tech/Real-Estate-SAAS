import Link from "next/link";
import { Building2, Clock, Heart, MessageSquare, Star } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { formatPrice } from "@/lib/format";
import { AnalyticsChartClient } from "./AnalyticsChartClient";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const user = await getCurrentUser();
  const db = readDb();
  if (!user) return null;

  const isAdmin = user.role === "SUPER_ADMIN" || user.role === "MODERATOR";
  const myProps = isAdmin
    ? db.properties
    : db.properties.filter((p) => p.agentUserId === user.id || (user.organizationId && p.organizationId === user.organizationId));
  const pendingProps = myProps.filter((p) => p.status === "PENDING_REVIEW");
  const myFavs = db.savedProperties.filter((s) => s.userId === user.id);
  const myInquiries = isAdmin
    ? db.inquiries
    : db.inquiries.filter((i) => i.agentUserId === user.id || i.buyerUserId === user.id);
  const org = user.organizationId ? db.organizations.find((o) => o.id === user.organizationId) : null;
  const plan = org ? db.plans.find((p) => p.id === org.planId) : null;

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <h3 className="fw-8 mb-1">Welcome back, {user.name}</h3>
          <p className="small text-muted mb-0">
            Live overview of your properties, buyer inquiries, saved favorites, and subscription quota.
          </p>
        </div>
        {plan && (
          <Link href="/dashboard/billing" className="hl-card py-2 px-3 text-decoration-none d-flex align-items-center gap-3">
            <div>
              <div className="small text-muted">Active Plan</div>
              <div className="fw-8 text-primary">{plan.name} Tier</div>
            </div>
            <div className="border-start ps-3">
              <div className="small text-muted">Listing Quota</div>
              <div className="fw-8 text-dark">{myProps.length} / {plan.maxActiveListings}</div>
            </div>
          </Link>
        )}
      </div>

      {/* KPI Strip */}
      <div className="row g-3">
        {[
          { icon: Building2, label: "Active Listings", val: myProps.filter((p) => p.status === "PUBLISHED").length },
          { icon: Clock, label: "Pending Approval", val: pendingProps.length },
          { icon: Heart, label: "Saved Favorites", val: myFavs.length },
          { icon: MessageSquare, label: "Buyer Inquiries", val: myInquiries.length },
        ].map((kpi) => (
          <div key={kpi.label} className="col-xl-3 col-md-6">
            <div className="hl-kpi-card">
              <div className="hl-kpi-icon"><kpi.icon size={24} /></div>
              <div>
                <div className="small text-muted">{kpi.label}</div>
                <div className="h3 fw-8 mb-0">{kpi.val}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-xl-8">
          <div className="hl-card h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-7 mb-0">Listing Views & Inquiry Velocity</h5>
              <span className="hl-badge hl-badge-success">12 Months Live</span>
            </div>
            <AnalyticsChartClient />
          </div>
        </div>

        <div className="col-xl-4">
          <div className="hl-card h-100">
            <h5 className="fw-7 mb-3">Recent Inquiries</h5>
            {myInquiries.length === 0 ? (
              <div className="small text-muted">No inquiries yet.</div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {myInquiries.slice(0, 4).map((inq) => (
                  <div key={inq.id} className="border-bottom pb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong className="small">{inq.senderName}</strong>
                      <span className="hl-badge hl-badge-info">{inq.status.replace("_", " ")}</span>
                    </div>
                    <p className="small text-muted mb-0 text-truncate">{inq.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Listings Table */}
      <div className="hl-card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-7 mb-0">Recent Properties</h5>
          <Link href="/dashboard/properties" className="small fw-6 text-primary text-decoration-none">
            Manage All →
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table hl-table mb-0">
            <thead>
              <tr>
                <th>Listing</th>
                <th>Price</th>
                <th>Status</th>
                <th>Views</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {myProps.slice(0, 5).map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <img src={p.images[0]} alt={p.title} style={{ width: 64, height: 48, borderRadius: 8, objectFit: "cover" }} />
                      <div>
                        <div className="fw-7 small">{p.title}</div>
                        <div className="text-muted" style={{ fontSize: 12 }}>{p.address}</div>
                      </div>
                    </div>
                  </td>
                  <td className="fw-7">{formatPrice(p.price, p.currency, p.pricePeriod)}</td>
                  <td>
                    <span className={`hl-badge ${p.status === "PUBLISHED" ? "hl-badge-success" : p.status === "PENDING_REVIEW" ? "hl-badge-warning" : "hl-badge-muted"}`}>
                      {p.status.replace("_", " ")}
                    </span>
                  </td>
                  <td>{p.viewsCount}</td>
                  <td className="text-end">
                    <Link href={`/properties/${p.slug}`} className="btn btn-sm btn-outline-primary rounded-pill px-3">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Reviews Preview */}
      <div className="hl-card">
        <h5 className="fw-7 mb-3">Recent Platform Reviews</h5>
        <div className="row g-3">
          {db.reviews.slice(0, 2).map((r) => (
            <div key={r.id} className="col-md-6">
              <div className="p-3 bg-light rounded-3 h-100">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <strong className="small">{r.authorName}</strong>
                  <span className="text-warning d-inline-flex gap-1">
                    {Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={13} fill="currentColor" />)}
                  </span>
                </div>
                <p className="small text-muted mb-0">{r.comment}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

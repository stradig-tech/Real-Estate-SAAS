import Link from "next/link";
import { Building2, MapPin, ShieldCheck } from "lucide-react";
import { PageBanner } from "@/components/layout/PageBanner";
import { readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function AgenciesPage() {
  const db = readDb();

  return (
    <>
      <PageBanner title="Partner Brokerages & Agencies" breadcrumb="Agencies" image="/images/page-title/page-title-3.jpg" />
      <section className="hl-section">
        <div className="container">
          <div className="row g-4">
            {db.organizations.map((org) => {
              const count = db.properties.filter((p) => p.organizationId === org.id && p.status === "PUBLISHED").length;
              const members = db.users.filter((u) => u.organizationId === org.id).length;
              const plan = db.plans.find((p) => p.id === org.planId);
              return (
                <div key={org.id} className="col-lg-6">
                  <div className="hl-card h-100 p-4 d-flex flex-column gap-3">
                    <div className="d-flex align-items-center gap-3">
                      <div className="bg-light rounded-3 p-3 border">
                        <img src={org.logoUrl} alt={org.name} style={{ height: 36, width: "auto" }} />
                      </div>
                      <div>
                        <h4 className="fw-8 mb-1 d-flex align-items-center gap-2">
                          {org.name}
                          {org.isVerified && <ShieldCheck size={18} className="text-primary" />}
                        </h4>
                        <div className="small text-muted d-flex align-items-center gap-1">
                          <MapPin size={13} /> {org.address || "Multi-city brokerage"}
                        </div>
                      </div>
                    </div>
                    <p className="small text-muted mb-0">{org.description}</p>
                    <div className="d-flex flex-wrap gap-3 small pt-2 border-top">
                      <span className="d-flex align-items-center gap-1">
                        <Building2 size={14} className="text-primary" /> <strong>{count}</strong> Active Listings
                      </span>
                      <span><strong>{members}</strong> Team Members</span>
                      {plan && <span className="hl-badge hl-badge-info">{plan.name} Tier</span>}
                    </div>
                    <div className="mt-auto">
                      <Link href="/properties" className="btn btn-outline-primary rounded-pill px-4 fw-6">
                        Browse Listings
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

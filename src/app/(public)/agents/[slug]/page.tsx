import { notFound } from "next/navigation";
import { Mail, Phone, ShieldCheck } from "lucide-react";
import { enrichProperty, readDb } from "@/lib/store";
import { PropertyCard } from "@/components/property/PropertyCard";

export const dynamic = "force-dynamic";

export default async function AgentProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = readDb();
  const agent = db.users.find((u) => u.slug === slug && u.role !== "BUYER_RENTER");
  if (!agent) notFound();

  const org = db.organizations.find((o) => o.id === agent.organizationId);
  const listings = db.properties
    .filter((p) => p.agentUserId === agent.id && p.status === "PUBLISHED")
    .map((p) => enrichProperty(p, db));

  return (
    <div className="bg-light py-5">
      <div className="container">
        <div className="hl-card mb-4 p-4">
          <div className="row align-items-center g-4">
            <div className="col-md-3 text-center">
              <img
                src={agent.avatarUrl}
                alt={agent.name}
                className="rounded-4 shadow-sm"
                style={{ width: 200, height: 220, objectFit: "cover" }}
              />
            </div>
            <div className="col-md-9">
              <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                <h1 className="h2 fw-8 mb-0">{agent.name}</h1>
                {agent.isVerified && (
                  <span className="hl-badge hl-badge-info d-inline-flex align-items-center gap-1">
                    <ShieldCheck size={13} /> Verified Agent
                  </span>
                )}
              </div>
              <div className="text-primary fw-6 mb-2">
                {agent.title} {org ? `· ${org.name}` : ""}
              </div>
              {agent.licenseNumber && (
                <div className="small text-muted mb-3">License: {agent.licenseNumber}</div>
              )}
              <p className="text-muted mb-3">{agent.bio}</p>
              <div className="d-flex flex-wrap gap-2">
                <a href={`tel:${agent.phone}`} className="tf-btn primary px-4 py-2 text-decoration-none d-inline-flex align-items-center gap-2">
                  <Phone size={15} /> {agent.phone}
                </a>
                <a href={`mailto:${agent.email}`} className="btn btn-outline-primary rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2">
                  <Mail size={15} /> {agent.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        <h3 className="fw-8 mb-3">Active Listings ({listings.length})</h3>
        <div className="row g-4">
          {listings.map((p) => (
            <div key={p.id} className="col-lg-4 col-md-6">
              <PropertyCard property={p} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

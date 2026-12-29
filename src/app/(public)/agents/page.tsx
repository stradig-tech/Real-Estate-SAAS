import Link from "next/link";
import { Mail, Phone, ShieldCheck } from "lucide-react";
import { PageBanner } from "@/components/layout/PageBanner";
import { readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function AgentsPage() {
  const db = readDb();
  const agents = db.users.filter((u) => u.role === "AGENT" || u.role === "AGENCY_OWNER");

  return (
    <>
      <PageBanner title="Our Real Estate Agents" breadcrumb="Agents" image="/images/page-title/page-title-2.jpg" />
      <section className="hl-section">
        <div className="container">
          <div className="row g-4">
            {agents.map((agent) => {
              const listingCount = db.properties.filter(
                (p) => p.agentUserId === agent.id && p.status === "PUBLISHED"
              ).length;
              const org = db.organizations.find((o) => o.id === agent.organizationId);
              return (
                <div key={agent.id} className="col-lg-3 col-md-6">
                  <div className="hl-card p-0 overflow-hidden h-100 d-flex flex-column">
                    <Link href={`/agents/${agent.slug}`} className="d-block">
                      <img
                        src={agent.avatarUrl}
                        alt={agent.name}
                        className="w-100"
                        style={{ height: 280, objectFit: "cover" }}
                      />
                    </Link>
                    <div className="p-3 d-flex flex-column flex-grow-1">
                      <Link href={`/agents/${agent.slug}`} className="fw-8 text-dark text-decoration-none d-flex align-items-center gap-1 mb-1">
                        {agent.name}
                        {agent.isVerified && <ShieldCheck size={15} className="text-primary" />}
                      </Link>
                      <div className="small text-muted mb-1">{agent.title}</div>
                      {org && <div className="small text-primary fw-6 mb-2">{org.name}</div>}
                      <div className="small text-muted mb-3">{listingCount} active listings</div>
                      <div className="mt-auto d-flex gap-2">
                        <a href={`tel:${agent.phone}`} className="btn btn-sm btn-light border rounded-pill flex-fill d-inline-flex align-items-center justify-content-center gap-1">
                          <Phone size={13} /> Call
                        </a>
                        <a href={`mailto:${agent.email}`} className="btn btn-sm btn-outline-primary rounded-pill flex-fill d-inline-flex align-items-center justify-content-center gap-1">
                          <Mail size={13} /> Email
                        </a>
                      </div>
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

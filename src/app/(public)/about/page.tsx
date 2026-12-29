import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { PageBanner } from "@/components/layout/PageBanner";

export default function AboutPage() {
  return (
    <>
      <PageBanner title="About Homelengo" breadcrumb="About Us" image="/images/page-title/page-title-7.jpg" />
      <section className="hl-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img src="/images/banner/img-w-text1.jpg" alt="Homelengo team" className="w-100 rounded-4 shadow" />
            </div>
            <div className="col-lg-6">
              <div className="hl-section-title-sub">Our Mission</div>
              <h2 className="fw-8 mb-3">Reimagining Real Estate Discovery & SaaS Operations</h2>
              <p className="text-muted mb-4">
                Homelengo unites an effortless homebuyer discovery experience with multi-tenant brokerage tools,
                subscription billing, verified lead CRM, and a dynamic Visual CMS studio.
              </p>
              <div className="d-flex flex-column gap-2 mb-4 small">
                {["Verified properties & licensed agent profiles", "Real-time map exploration across prime metros", "Integrated lead pipeline & viewing scheduler", "No-code Visual CMS with draft preview & rollback"].map((item) => (
                  <div key={item} className="d-flex align-items-center gap-2">
                    <CheckCircle2 size={16} className="text-primary" /> <span>{item}</span>
                  </div>
                ))}
              </div>
              <Link href="/properties" className="tf-btn primary px-4 py-3 text-decoration-none fw-6">
                Explore Properties
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

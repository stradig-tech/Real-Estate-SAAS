import { PageBanner } from "@/components/layout/PageBanner";

export default function TermsPage() {
  return (
    <>
      <PageBanner title="Terms of Service" breadcrumb="Terms" />
      <section className="hl-section">
        <div className="container" style={{ maxWidth: 840 }}>
          <div className="hl-card p-4 p-md-5">
            <h4 className="fw-8 mb-3">Platform Usage & Listing Accuracy</h4>
            <p className="text-muted">Agents and agencies agree to publish accurate property details, authorized media, and licensed contact credentials. Homelengo reserves the right to moderate or suspend non-compliant listings.</p>
            <h4 className="fw-8 mb-3 mt-4">Subscriptions & Billing</h4>
            <p className="text-muted mb-0">Paid SaaS plans renew monthly or annually per your selection. Active listing quotas and featured boost credits reset per billing cycle and may be upgraded or canceled at any time.</p>
          </div>
        </div>
      </section>
    </>
  );
}

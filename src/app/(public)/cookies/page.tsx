import { PageBanner } from "@/components/layout/PageBanner";

export default function CookiesPage() {
  return (
    <>
      <PageBanner title="Cookie Policy" breadcrumb="Cookies" />
      <section className="hl-section">
        <div className="container" style={{ maxWidth: 840 }}>
          <div className="hl-card p-4 p-md-5">
            <h4 className="fw-8 mb-3">Essential Cookies</h4>
            <p className="text-muted mb-0">Homelengo uses strictly necessary HTTP-only cookies for secure authentication sessions (`hl_session`) and admin CMS draft preview state (`hl_cms_draft`). No third-party ad-tracking cookies are set by default.</p>
          </div>
        </div>
      </section>
    </>
  );
}

import { PageBanner } from "@/components/layout/PageBanner";

const faqs = [
  { q: "How does Homelengo's SaaS subscription work for agents and agencies?", a: "Independent agents and multi-seat agencies pick a monthly or annual tier on /pricing. Active listing quotas, featured boost credits, and team seat limits update automatically in the dashboard." },
  { q: "Can I switch the active homepage layout without touching code?", a: "Yes! Super Admins can switch live between Home 01 through Home 06 in /admin/cms, reorder or toggle sections, customize colors/fonts/menus/SEO, preview drafts privately, and roll back to any previous snapshot." },
  { q: "How are inquiries and property viewings handled?", a: "Buyers submit inquiries or request In-Person/Video property viewings directly on listing pages. Requests flow straight into the agent's dashboard CRM and threaded two-pane inbox." },
  { q: "What database powers production deployments?", a: "The included Prisma schema targets PostgreSQL 16 + PostGIS with Redis/BullMQ workers. Locally, Homelengo seamlessly persists to a local JSON store so you can explore every workflow immediately." },
];

export default function FaqPage() {
  return (
    <>
      <PageBanner title="Frequently Asked Questions" breadcrumb="FAQs" image="/images/page-title/page-title-4.jpg" />
      <section className="hl-section">
        <div className="container" style={{ maxWidth: 820 }}>
          <div className="d-flex flex-column gap-3">
            {faqs.map((item) => (
              <details key={item.q} className="hl-card p-4" open>
                <summary className="fw-7 fs-6" style={{ cursor: "pointer" }}>{item.q}</summary>
                <p className="small text-muted mt-3 mb-0">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

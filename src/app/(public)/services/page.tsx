import Link from "next/link";
import { PageBanner } from "@/components/layout/PageBanner";

const services = [
  { icon: "/images/service/home-1.png", title: "Buy A New Home", desc: "Search verified listings with map bounds, saved search alerts, and mortgage calculators.", href: "/properties?purpose=FOR_SALE" },
  { icon: "/images/service/home-2.png", title: "Rent A Home", desc: "Flexible residential and commercial rentals with direct messaging and instant viewing requests.", href: "/properties?purpose=FOR_RENT" },
  { icon: "/images/service/home-3.png", title: "Sell & Scale With SaaS", desc: "Brokerage subscriptions, team seats, featured listing boosts, and analytics dashboards.", href: "/pricing" },
];

export default function ServicesPage() {
  return (
    <>
      <PageBanner title="Our Services" breadcrumb="Services" image="/images/page-title/page-title-3.jpg" />
      <section className="hl-section">
        <div className="container">
          <div className="row g-4">
            {services.map((s) => (
              <div key={s.title} className="col-lg-4">
                <div className="hl-card text-center p-4 h-100">
                  <img src={s.icon} alt={s.title} style={{ height: 72 }} className="mb-3" />
                  <h4 className="fw-7 mb-2">{s.title}</h4>
                  <p className="small text-muted mb-4">{s.desc}</p>
                  <Link href={s.href} className="btn btn-outline-primary rounded-pill px-4 fw-6">
                    Explore
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

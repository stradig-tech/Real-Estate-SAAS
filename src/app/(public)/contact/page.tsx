import { Mail, MapPin, Phone } from "lucide-react";
import { PageBanner } from "@/components/layout/PageBanner";
import { getPublishedRevision, readDb } from "@/lib/store";
import { ContactFormClient } from "./ContactFormClient";

export const dynamic = "force-dynamic";

export default function ContactPage() {
  const rev = getPublishedRevision(readDb());
  const theme = rev.themeTokens;

  return (
    <>
      <PageBanner title="Contact Us" breadcrumb="Contact" image="/images/page-title/page-title-5.jpg" />
      <section className="hl-section">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-8">
              <ContactFormClient />
            </div>
            <div className="col-lg-4">
              <div className="hl-card p-4 h-100">
                <h5 className="fw-8 mb-3">Office Information</h5>
                <div className="d-flex flex-column gap-3 small">
                  <div className="d-flex gap-3">
                    <MapPin size={18} className="text-primary flex-shrink-0" />
                    <div>
                      <div className="fw-7">Headquarters</div>
                      <div className="text-muted">{theme.contactAddress}</div>
                    </div>
                  </div>
                  <div className="d-flex gap-3">
                    <Phone size={18} className="text-primary flex-shrink-0" />
                    <div>
                      <div className="fw-7">Phone</div>
                      <div className="text-muted">{theme.contactPhone}</div>
                    </div>
                  </div>
                  <div className="d-flex gap-3">
                    <Mail size={18} className="text-primary flex-shrink-0" />
                    <div>
                      <div className="fw-7">Email</div>
                      <div className="text-muted">{theme.contactEmail}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

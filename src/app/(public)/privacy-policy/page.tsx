import { PageBanner } from "@/components/layout/PageBanner";

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageBanner title="Privacy Policy" breadcrumb="Privacy Policy" />
      <section className="hl-section">
        <div className="container" style={{ maxWidth: 840 }}>
          <div className="hl-card p-4 p-md-5">
            <h4 className="fw-8 mb-3">1. Information We Collect</h4>
            <p className="text-muted">We collect account details, saved searches, property inquiries, viewing requests, and listing media required to operate the Homelengo real estate marketplace.</p>
            <h4 className="fw-8 mb-3 mt-4">2. Multi-Tenant Data Protection</h4>
            <p className="text-muted">Agency leads, drafts, and billing records are logically isolated per organization. Passwords are hashed using bcrypt/Argon2id and session cookies are HTTP-only and HMAC signed.</p>
            <h4 className="fw-8 mb-3 mt-4">3. Your Controls</h4>
            <p className="text-muted mb-0">You may update your profile, remove saved searches, or request account deletion anytime via Account Settings or our support desk.</p>
          </div>
        </div>
      </section>
    </>
  );
}

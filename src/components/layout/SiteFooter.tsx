"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import type { SiteRevision } from "@/types/domain";

interface SiteFooterProps {
  revision: SiteRevision;
}

export function SiteFooter({ revision }: SiteFooterProps) {
  const { themeTokens, menus } = revision;
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", msg: data.error || "Subscription failed." });
      } else {
        setStatus({ type: "ok", msg: data.message });
        setEmail("");
      }
    } catch {
      setStatus({ type: "err", msg: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="footer" style={{ background: "var(--hl-on-surface)", color: "#cbd5e1" }}>
      <div className="container py-5">
        <div className="row g-4 pb-4 border-bottom" style={{ borderColor: "rgba(255,255,255,0.12)" }}>
          <div className="col-lg-4 col-md-6">
            <Link href="/" className="d-inline-block mb-3">
              <img src={themeTokens.logoLightUrl} alt={themeTokens.brandName} style={{ height: 42 }} />
            </Link>
            <p className="small mb-3" style={{ color: "#94a3b8", maxWidth: 320 }}>
              Modern real estate marketplace and brokerage SaaS platform connecting buyers, renters, agents, and agencies.
            </p>
            <div className="d-flex flex-column gap-2 small">
              <span className="d-flex align-items-center gap-2">
                <MapPin size={15} className="text-primary" /> {themeTokens.contactAddress}
              </span>
              <span className="d-flex align-items-center gap-2">
                <Phone size={15} className="text-primary" /> {themeTokens.contactPhone}
              </span>
              <span className="d-flex align-items-center gap-2">
                <Mail size={15} className="text-primary" /> {themeTokens.contactEmail}
              </span>
            </div>
          </div>

          <div className="col-lg-2 col-md-3 col-6">
            <h6 className="text-white fw-7 mb-3">{menus.footerCol1Title}</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              {menus.footerCol1.map((item) => (
                <li key={item.href + item.label}>
                  <Link href={item.href} className="text-decoration-none" style={{ color: "#94a3b8" }}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-lg-2 col-md-3 col-6">
            <h6 className="text-white fw-7 mb-3">{menus.footerCol2Title}</h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              {menus.footerCol2.map((item) => (
                <li key={item.href + item.label}>
                  <Link href={item.href} className="text-decoration-none" style={{ color: "#94a3b8" }}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-lg-4 col-md-12">
            <h6 className="text-white fw-7 mb-3">Newsletter</h6>
            <p className="small mb-3" style={{ color: "#94a3b8" }}>
              Weekly market insights, new verified listings, and SaaS product updates.
            </p>
            <form onSubmit={handleSubscribe} className="d-flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="form-control rounded-pill border-0 px-3"
                style={{ background: "rgba(255,255,255,0.1)", color: "#fff" }}
              />
              <button
                type="submit"
                disabled={loading}
                className="tf-btn primary border-0 px-3 d-inline-flex align-items-center justify-content-center"
                aria-label="Subscribe"
              >
                <Send size={16} />
              </button>
            </form>
            {status && (
              <div
                className={`small mt-2 ${status.type === "ok" ? "text-success" : "text-danger"}`}
              >
                {status.msg}
              </div>
            )}
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-4 small" style={{ color: "#94a3b8" }}>
          <div>© {new Date().getFullYear()} {themeTokens.brandName}. All Rights Reserved.</div>
          <div className="d-flex gap-4">
            <Link href="/terms" className="text-decoration-none" style={{ color: "#94a3b8" }}>
              Terms of Service
            </Link>
            <Link href="/privacy-policy" className="text-decoration-none" style={{ color: "#94a3b8" }}>
              Privacy Policy
            </Link>
            <Link href="/cookies" className="text-decoration-none" style={{ color: "#94a3b8" }}>
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

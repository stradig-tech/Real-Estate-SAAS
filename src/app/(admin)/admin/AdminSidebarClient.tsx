"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  ShieldCheck,
  X,
} from "lucide-react";

export function AdminSidebarClient({
  adminName,
  brandName = "Homelengo",
  logoLightUrl = "/images/logo/logo-footer@2x.png",
}: {
  adminName: string;
  brandName?: string;
  logoLightUrl?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const links = [
    { href: "/admin", label: "Overview & MRR", icon: LayoutDashboard },
    { href: "/admin/cms", label: "Visual CMS Studio", icon: Palette },
    { href: "/admin/moderation", label: "Listing Moderation", icon: ShieldCheck },
    { href: "/admin/users", label: "Agencies & Verification", icon: Building2 },
    { href: "/admin/plans", label: "SaaS Plans & Quotas", icon: CreditCard },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  return (
    <>
      <div className="hl-dash-mobile-bar">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="btn btn-sm btn-outline-light d-inline-flex align-items-center gap-2 border-0"
          aria-label="Open admin menu"
        >
          <Menu size={20} />
          <span className="fw-6 small">Admin</span>
        </button>
        <Link href="/admin">
          <img src={logoLightUrl} alt={brandName} style={{ height: 28, width: "auto", maxWidth: 140, objectFit: "contain" }} />
        </Link>
        <span className="badge bg-primary" style={{ fontSize: 10 }}>CMS</span>
      </div>

      {mobileOpen && (
        <div className="hl-dash-mobile-backdrop d-lg-none" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`hl-dash-sidebar ${mobileOpen ? "is-mobile-open" : ""}`}>
        <div className="d-flex align-items-center justify-content-between px-2 pb-4 mb-3 border-bottom" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <Link href="/admin" className="d-flex align-items-center gap-2 text-decoration-none">
            <img src={logoLightUrl} alt={brandName} style={{ height: 34, width: "auto", maxWidth: 170, objectFit: "contain" }} />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="btn btn-sm text-white d-lg-none border-0 p-1"
            aria-label="Close admin menu"
          >
            <X size={20} />
          </button>
        </div>

      <div className="small text-uppercase fw-7 px-3 mb-2" style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.06em" }}>
        Super Admin Portal
      </div>

      <nav className="flex-grow-1">
        {links.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={`hl-dash-nav-item ${active ? "active" : ""}`}>
              <item.icon size={17} /> {item.label}
            </Link>
          );
        })}
        <div className="mt-3 pt-3 border-top" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <Link href="/dashboard" className="hl-dash-nav-item">
            <LayoutDashboard size={17} /> Agent Workspace
          </Link>
          <Link href="/" className="hl-dash-nav-item">
            <ExternalLink size={17} /> View Live Site
          </Link>
        </div>
      </nav>

      <div className="pt-3 mt-3 border-top" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
        <div className="small px-2 mb-2" style={{ color: "#94a3b8" }}>
          Signed in as <strong className="text-white">{adminName}</strong>
        </div>
        <button type="button" onClick={handleLogout} className="hl-dash-nav-item text-danger">
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </aside>
    </>
  );
}

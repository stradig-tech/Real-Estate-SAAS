"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  Calendar,
  CreditCard,
  ExternalLink,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Shield,
  Star,
  User,
  Users,
  X,
} from "lucide-react";
import type { UserRole } from "@/types/domain";

export function DashboardSidebarClient({
  userName,
  userEmail,
  userAvatar,
  userRole,
  brandName,
  logoLightUrl = "/images/logo/logo-footer@2x.png",
}: {
  userName: string;
  userEmail: string;
  userAvatar: string;
  userRole: UserRole;
  brandName: string;
  logoLightUrl?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAgent = userRole !== "BUYER_RENTER";
  const isAdmin = userRole === "SUPER_ADMIN" || userRole === "MODERATOR";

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
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    ...(isAgent
      ? [
          { href: "/dashboard/properties", label: "My Properties", icon: Building2 },
          { href: "/dashboard/properties/new", label: "Add Property", icon: PlusCircle },
          { href: "/dashboard/inquiries", label: "Leads CRM", icon: Users },
          { href: "/dashboard/team", label: "Agency Team", icon: Users },
        ]
      : []),
    { href: "/dashboard/bookings", label: "Property Viewings", icon: Calendar },
    { href: "/dashboard/messages", label: "Messages Inbox", icon: MessageSquare },
    { href: "/dashboard/favorites", label: "Saved Favorites", icon: Heart },
    { href: "/dashboard/saved-searches", label: "Saved Searches", icon: Bell },
    { href: "/dashboard/reviews", label: "Reviews", icon: Star },
    ...(isAgent ? [{ href: "/dashboard/billing", label: "Subscription & Quota", icon: CreditCard }] : []),
    { href: "/dashboard/profile", label: "Account Settings", icon: User },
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
          aria-label="Open dashboard menu"
        >
          <Menu size={20} />
          <span className="fw-6 small">Menu</span>
        </button>
        <Link href="/">
          <img src={logoLightUrl} alt={brandName} style={{ height: 28, width: "auto", maxWidth: 140, objectFit: "contain" }} />
        </Link>
        <img src={userAvatar} alt={userName} style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover" }} />
      </div>

      {mobileOpen && (
        <div className="hl-dash-mobile-backdrop d-lg-none" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`hl-dash-sidebar ${mobileOpen ? "is-mobile-open" : ""}`}>
        <div className="d-flex align-items-center justify-content-between px-2 pb-4 mb-3 border-bottom" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <Link href="/" className="d-flex align-items-center gap-2">
            <img src={logoLightUrl} alt={brandName} style={{ height: 34, width: "auto", maxWidth: 170, objectFit: "contain" }} />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="btn btn-sm text-white d-lg-none border-0 p-1"
            aria-label="Close dashboard menu"
          >
            <X size={20} />
          </button>
        </div>

      <div className="d-flex align-items-center gap-3 px-2 py-2 mb-4 rounded-3" style={{ background: "rgba(255,255,255,0.06)" }}>
        <img src={userAvatar} alt={userName} style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }} />
        <div className="min-w-0">
          <div className="text-white fw-7 small text-truncate">{userName}</div>
          <div className="text-truncate" style={{ fontSize: 11, color: "#94a3b8" }}>{userEmail}</div>
        </div>
      </div>

      <div className="small text-uppercase fw-7 px-3 mb-2" style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.06em" }}>
        Workspace
      </div>
      <nav className="flex-grow-1">
        {links.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : item.href === "/dashboard/properties"
              ? pathname === "/dashboard/properties" || pathname.includes("/edit")
              : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={`hl-dash-nav-item ${active ? "active" : ""}`}>
              <item.icon size={17} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {isAdmin && (
          <div className="mt-3 pt-3 border-top" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            <div className="small text-uppercase fw-7 px-3 mb-2" style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.06em" }}>
              Platform Admin
            </div>
            <Link href="/admin" className={`hl-dash-nav-item ${pathname === "/admin" ? "active" : ""}`}>
              <Shield size={17} />
              <span>Admin Overview</span>
            </Link>
            <Link href="/admin/cms" className={`hl-dash-nav-item ${pathname.startsWith("/admin/cms") ? "active" : ""}`}>
              <ExternalLink size={17} />
              <span>Visual CMS Studio</span>
            </Link>
          </div>
        )}
      </nav>

      <div className="pt-3 mt-3 border-top" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
        <Link href="/" className="hl-dash-nav-item">
          <ExternalLink size={16} /> View Live Site
        </Link>
        <button type="button" onClick={handleLogout} className="hl-dash-nav-item text-danger">
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </aside>
    </>
  );
}

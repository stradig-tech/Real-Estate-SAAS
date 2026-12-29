"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Shield,
  User as UserIcon,
  X,
} from "lucide-react";
import type { MenuItem, ThemeTokens, User } from "@/types/domain";

interface SiteHeaderProps {
  theme: ThemeTokens;
  menus: MenuItem[];
  currentUser: Omit<User, "passwordHash"> | null;
  headerVariant?: "standard" | "overlay" | "compact-search";
}

export function SiteHeader({ theme, menus, currentUser, headerVariant }: SiteHeaderProps) {
  const pathname = usePathname();
  // Only allow transparent overlay header on homepage "/" so inner pages never get covered
  const rawVariant = headerVariant ?? theme.headerVariant;
  const variant = rawVariant === "overlay" && pathname !== "/" ? "standard" : rawVariant;

  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setUserMenuOpen(false);
        setMobileOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    router.push(`/properties?q=${encodeURIComponent(quickQuery.trim())}`);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUserMenuOpen(false);
    router.refresh();
  };

  const isOverlayLightText = variant === "overlay" && !scrolled;
  const logoSrc = isOverlayLightText ? theme.logoLightUrl : theme.logoDarkUrl;

  // Customers only see a direct Home link pointing to the active live homepage configured in Admin CMS
  const visibleMenus = menus.map((item) =>
    item.href === "/" || item.label.trim().toLowerCase() === "home"
      ? { ...item, children: undefined }
      : item
  );

  const isItemActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        className={`main-header ${
          variant === "overlay"
            ? `hl-overlay ${scrolled ? "is-scrolled" : ""}`
            : `hl-sticky ${scrolled ? "is-scrolled" : ""}`
        }`}
      >
        <div className="container-fluid px-lg-5 px-3">
          <div className="d-flex align-items-center justify-content-between gap-3" style={{ height: 74 }}>
            {/* Left: Brand Logo */}
            <Link href="/" className="d-flex align-items-center text-decoration-none flex-shrink-0">
              <img
                src={logoSrc}
                alt={theme.brandName}
                style={{ height: 38, width: "auto" }}
              />
            </Link>

            {/* Center: Modern Floating Pill Nav */}
            <nav className="d-none d-lg-flex justify-content-center flex-grow-1" aria-label="Primary Navigation">
              <ul className={`hl-nav-pill-group ${isOverlayLightText ? "is-overlay" : ""}`}>
                {visibleMenus.map((item) => {
                  const active = isItemActive(item.href);
                  return (
                    <li key={item.id} className={item.children?.length ? "hl-nav-dropdown" : ""}>
                      <Link
                        href={item.href}
                        className={`hl-nav-link ${active ? "is-active" : ""}`}
                      >
                        {item.label}
                        {item.children?.length ? (
                          <ChevronDown size={13} style={{ opacity: 0.7 }} />
                        ) : null}
                      </Link>
                      {item.children?.length ? (
                        <ul>
                          {item.children.map((sub) => (
                            <li key={sub.id}>
                              <Link href={sub.href}>
                                <span>{sub.label}</span>
                                <ArrowUpRight size={13} style={{ opacity: 0.45 }} />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Right: Actions */}
            <div className="d-flex align-items-center gap-2 flex-shrink-0">
              {variant === "compact-search" && (
                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  className="hl-header-btn hl-header-btn-ghost px-3"
                  aria-label="Open quick property search"
                >
                  <Search size={15} />
                  <span className="d-none d-xl-inline">Search</span>
                </button>
              )}

              {currentUser ? (
                <div className="position-relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((v) => !v)}
                    className={`hl-header-btn hl-header-btn-ghost ps-1 pe-3 ${isOverlayLightText ? "is-overlay" : ""}`}
                  >
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.name}
                      style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover" }}
                    />
                    <span className="d-none d-md-inline">{currentUser.name}</span>
                    <ChevronDown size={13} style={{ opacity: 0.7 }} />
                  </button>

                  {userMenuOpen && (
                    <div
                      className="position-absolute end-0 mt-2 bg-white border p-2"
                      style={{
                        minWidth: 230,
                        zIndex: 150,
                        borderRadius: 16,
                        boxShadow: "0 20px 50px rgba(15, 23, 42, 0.14)",
                        borderColor: "rgba(15,23,42,0.08)",
                      }}
                    >
                      <div className="px-3 py-2 mb-1 border-bottom">
                        <div className="fw-7 small text-dark">{currentUser.name}</div>
                        <div className="text-muted" style={{ fontSize: 11.5 }}>
                          {currentUser.role.replace("_", " ")}
                        </div>
                      </div>
                      <Link
                        href="/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-dark text-decoration-none small fw-6"
                      >
                        <LayoutDashboard size={15} className="text-muted" /> Dashboard
                      </Link>
                      {(currentUser.role === "SUPER_ADMIN" || currentUser.role === "MODERATOR") && (
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-primary fw-6 text-decoration-none small"
                        >
                          <Shield size={15} /> Admin & Visual CMS
                        </Link>
                      )}
                      <Link
                        href="/dashboard/profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-dark text-decoration-none small fw-6"
                      >
                        <UserIcon size={15} className="text-muted" /> Account Settings
                      </Link>
                      <div className="border-top mt-1 pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-100 border-0 bg-transparent d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-danger small fw-6"
                          style={{ cursor: "pointer" }}
                        >
                          <LogOut size={15} /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className={`hl-header-btn hl-header-btn-ghost d-none d-sm-inline-flex ${
                    isOverlayLightText ? "is-overlay" : ""
                  }`}
                >
                  <UserIcon size={15} /> Sign In
                </Link>
              )}

              <Link
                href={currentUser ? "/dashboard/properties/new" : "/register?role=AGENT"}
                className="hl-header-btn hl-header-btn-primary d-none d-sm-inline-flex"
              >
                <Plus size={16} strokeWidth={2.5} /> Submit Property
              </Link>

              <button
                type="button"
                className="btn d-lg-none border-0 p-2 rounded-circle"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                style={{ color: isOverlayLightText ? "#fff" : "var(--hl-on-surface)" }}
              >
                <Menu size={22} />
              </button>
            </div>
          </div>
        </div>

        {/* Search Popup Bar (used by Home 06 compact explorer) */}
        {searchOpen && (
          <div className="border-top bg-white py-3 shadow-sm">
            <div className="container">
              <form onSubmit={handleQuickSearch} className="d-flex gap-2">
                <input
                  type="text"
                  className="form-control rounded-pill px-4"
                  placeholder="Search by city, address, neighborhood, or keyword..."
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  autoFocus
                />
                <button type="submit" className="hl-header-btn hl-header-btn-primary px-4">
                  Search
                </button>
                <button
                  type="button"
                  className="btn btn-light rounded-circle border"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                >
                  <X size={18} />
                </button>
              </form>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="position-fixed top-0 start-0 w-100 h-100" style={{ zIndex: 1050 }}>
          <div
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{ background: "rgba(15,23,42,0.52)", backdropFilter: "blur(4px)" }}
            onClick={() => setMobileOpen(false)}
          />
          <nav
            className="position-relative bg-white h-100 p-4 overflow-auto shadow-lg"
            style={{ width: 310, maxWidth: "85vw" }}
            aria-label="Mobile Navigation"
          >
            <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
              <img src={theme.logoDarkUrl} alt={theme.brandName} style={{ height: 34 }} />
              <button
                type="button"
                className="btn btn-light rounded-circle p-2 border"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="d-flex flex-column gap-1 mb-4">
              {visibleMenus.map((item) => (
                <div key={item.id} className="border-bottom py-2">
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`fw-7 text-decoration-none d-block py-1 ${
                      isItemActive(item.href) ? "text-primary" : "text-dark"
                    }`}
                  >
                    {item.label}
                  </Link>
                  {item.children?.length ? (
                    <div className="ps-3 d-flex flex-column gap-1 mt-1">
                      {item.children.map((sub) => (
                        <Link
                          key={sub.id}
                          href={sub.href}
                          onClick={() => setMobileOpen(false)}
                          className="small text-muted text-decoration-none py-1"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="d-grid gap-2">
              {currentUser ? (
                <>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="hl-header-btn hl-header-btn-ghost w-100">
                    Dashboard
                  </Link>
                  {(currentUser.role === "SUPER_ADMIN" || currentUser.role === "MODERATOR") && (
                    <Link href="/admin" onClick={() => setMobileOpen(false)} className="hl-header-btn bg-dark text-white w-100 border-0">
                      Admin & Visual CMS
                    </Link>
                  )}
                </>
              ) : (
                <Link href="/login" onClick={() => setMobileOpen(false)} className="hl-header-btn hl-header-btn-ghost w-100">
                  Sign In / Register
                </Link>
              )}
              <Link
                href={currentUser ? "/dashboard/properties/new" : "/register?role=AGENT"}
                onClick={() => setMobileOpen(false)}
                className="hl-header-btn hl-header-btn-primary w-100"
              >
                <Plus size={16} /> Submit Property
              </Link>
            </div>

            <div className="mt-4 pt-3 border-top small text-muted">
              <div className="mb-1">{theme.contactPhone}</div>
              <div>{theme.contactEmail}</div>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

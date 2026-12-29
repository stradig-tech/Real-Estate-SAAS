"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  Globe,
  History,
  Layout,
  Menu,
  Monitor,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type { HomeVariant, SectionBlock, SiteRevision } from "@/types/domain";
import { HOME_VARIANT_META, formatDate } from "@/lib/format";

type TabKey = "home" | "sections" | "theme" | "menus" | "seo" | "history";

export function VisualCmsStudioClient({
  initialPublished,
  initialDraft,
  initialRevisions,
}: {
  initialPublished: SiteRevision;
  initialDraft: SiteRevision;
  initialRevisions: SiteRevision[];
}) {
  const [tab, setTab] = useState<TabKey>("home");
  const [published, setPublished] = useState(initialPublished);
  const [draft, setDraft] = useState(initialDraft);
  const [revisions, setRevisions] = useState(initialRevisions);
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewKey, setPreviewKey] = useState(1);
  const [saving, setSaving] = useState(false);
  const [releaseLabel, setReleaseLabel] = useState("");
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    initialDraft.sectionsByHome[initialDraft.activeHomeVariant]?.[0]?.id ?? null
  );
  const [uploadingLogo, setUploadingLogo] = useState<"logoDarkUrl" | "logoLightUrl" | null>(null);

  const handleLogoUpload = async (slot: "logoDarkUrl" | "logoLightUrl", file: File | null) => {
    if (!file) return;
    setUploadingLogo(slot);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("slot", slot === "logoDarkUrl" ? "logo-dark" : "logo-light");
      const res = await fetch("/api/admin/upload-logo", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        notify(false, data.error || "Logo upload failed.");
        return;
      }
      const nextTheme = { ...draft.themeTokens, [slot]: data.url };
      const nextDraft = { ...draft, themeTokens: nextTheme };
      setDraft(nextDraft);
      await saveDraft(nextDraft);
      notify(true, "Logo uploaded to draft! Click Publish Live to apply everywhere.");
    } finally {
      setUploadingLogo(null);
    }
  };

  const activeSections = draft.sectionsByHome[draft.activeHomeVariant] || [];

  const notify = (ok: boolean, msg: string) => {
    setToast({ ok, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const saveDraft = async (override?: Partial<SiteRevision>) => {
    setSaving(true);
    try {
      const payload = {
        activeHomeVariant: override?.activeHomeVariant ?? draft.activeHomeVariant,
        themeTokens: override?.themeTokens ?? draft.themeTokens,
        menus: override?.menus ?? draft.menus,
        seoDefaults: override?.seoDefaults ?? draft.seoDefaults,
        homeVariant: override?.activeHomeVariant ?? draft.activeHomeVariant,
        sections:
          override?.sectionsByHome?.[override.activeHomeVariant ?? draft.activeHomeVariant] ??
          activeSections,
      };
      const res = await fetch("/api/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) notify(false, data.error || "Failed to save draft.");
      else {
        setDraft(data.draft);
        setPreviewKey((k) => k + 1);
        notify(true, `Draft saved (v${data.draft.versionNumber}). Preview updated!`);
      }
    } finally {
      setSaving(false);
    }
  };

  const publishNow = async () => {
    setSaving(true);
    try {
      await fetch("/api/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activeHomeVariant: draft.activeHomeVariant,
          themeTokens: draft.themeTokens,
          menus: draft.menus,
          seoDefaults: draft.seoDefaults,
          homeVariant: draft.activeHomeVariant,
          sections: activeSections,
          label: releaseLabel || `Live update — ${draft.activeHomeVariant}`,
        }),
      });
      const res = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "publish",
          label: releaseLabel || `Live update — ${draft.activeHomeVariant}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) notify(false, data.error || "Publish failed.");
      else {
        setPublished(data.published);
        setDraft(data.published);
        setRevisions(data.revisions);
        setReleaseLabel("");
        setPreviewKey((k) => k + 1);
        notify(true, `Published v${data.published.versionNumber} live across the site!`);
      }
    } finally {
      setSaving(false);
    }
  };

  const rollbackTo = async (revisionId: string, versionNumber: number) => {
    setSaving(true);
    try {
      const res = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "rollback", revisionId }),
      });
      const data = await res.json();
      if (!res.ok) notify(false, data.error || "Rollback failed.");
      else {
        setPublished(data.published);
        setDraft(data.published);
        setRevisions(data.revisions);
        setPreviewKey((k) => k + 1);
        notify(true, `Rolled back live site to v${versionNumber}!`);
      }
    } finally {
      setSaving(false);
    }
  };

  const discardDraft = async () => {
    if (!confirm("Discard all unpublished draft changes and revert preview to the live published version?")) return;
    setSaving(true);
    try {
      const res = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "discard" }),
      });
      const data = await res.json();
      if (res.ok) {
        setPublished(data.published);
        setDraft(data.published);
        setRevisions(data.revisions);
        setPreviewKey((k) => k + 1);
        notify(true, "Unpublished draft discarded.");
      }
    } finally {
      setSaving(false);
    }
  };

  const addSection = (type: SectionBlock["type"], label: string) => {
    const newSec: SectionBlock = {
      id: `sec-${Date.now()}`,
      type,
      label,
      enabled: true,
      subtitle: "Featured Section",
      title: label,
      description: "Edit this section description in the CMS Studio.",
      backgroundImage: "/images/banner/banner.png",
      surface: "white",
      limit: 6,
    };
    updateSections([...activeSections, newSec]);
    setSelectedSectionId(newSec.id);
    notify(true, `Added "${label}" section. Click Save Draft to preview.`);
  };

  const updateSections = (next: SectionBlock[]) => {
    setDraft((prev) => ({
      ...prev,
      sectionsByHome: {
        ...prev.sectionsByHome,
        [prev.activeHomeVariant]: next,
      },
    }));
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= activeSections.length) return;
    const copy = [...activeSections];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    updateSections(copy);
  };

  const updateSectionField = (id: string, field: keyof SectionBlock, value: unknown) => {
    updateSections(activeSections.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  };

  const selectedSection = activeSections.find((s) => s.id === selectedSectionId) ?? null;
  const previewWidth = device === "desktop" ? "100%" : device === "tablet" ? "768px" : "390px";
  const isDirty = draft.id !== published.id || draft.status === "DRAFT";

  return (
    <div className="d-flex flex-column gap-3">
      {/* Studio Top Bar */}
      <div className="hl-card p-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h4 className="fw-8 mb-0 d-flex align-items-center gap-2">
            <Palette size={20} className="text-primary" /> Dynamic Visual CMS Studio
            {isDirty ? (
              <span className="hl-badge hl-badge-warning">Unpublished Draft</span>
            ) : (
              <span className="hl-badge hl-badge-success">Live v{published.versionNumber}</span>
            )}
          </h4>
          <div className="small text-muted">
            Switch homepages, reorder sections, edit copy/images/menus/colors/fonts/SEO, preview drafts & roll back anytime.
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <input
            className="form-control form-control-sm rounded-pill px-3"
            style={{ width: 210 }}
            placeholder="Release note (optional)"
            value={releaseLabel}
            onChange={(e) => setReleaseLabel(e.target.value)}
          />
          <button type="button" disabled={saving} onClick={() => saveDraft()} className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-6 d-inline-flex align-items-center gap-1">
            <Save size={14} /> Save Draft
          </button>
          {isDirty && (
            <button type="button" disabled={saving} onClick={discardDraft} className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-6">
              Discard Draft
            </button>
          )}
          <a
            href="/api/draft?redirect=/"
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm btn-light border rounded-pill px-3 fw-6 d-inline-flex align-items-center gap-1 text-decoration-none"
          >
            <Eye size={14} /> Open Full Preview
          </a>
          <button type="button" disabled={saving} onClick={publishNow} className="tf-btn primary border-0 px-4 py-2 small fw-6 d-inline-flex align-items-center gap-1">
            <UploadCloud size={15} /> Publish Live
          </button>
        </div>
      </div>

      {toast && (
        <div className={`alert py-2 small mb-0 d-flex align-items-center gap-2 ${toast.ok ? "alert-success" : "alert-danger"}`}>
          {toast.ok && <CheckCircle2 size={16} />} {toast.msg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="d-flex flex-wrap gap-2">
        {[
          { k: "home", label: "Home Design", icon: Layout },
          { k: "sections", label: "Sections & Copy", icon: Layout },
          { k: "theme", label: "Colors & Fonts", icon: Palette },
          { k: "menus", label: "Menus & Links", icon: Menu },
          { k: "seo", label: "SEO Settings", icon: Globe },
          { k: "history", label: `Versions (${revisions.length})`, icon: History },
        ].map((item) => (
          <button
            key={item.k}
            type="button"
            onClick={() => setTab(item.k as TabKey)}
            className={`btn btn-sm rounded-pill px-3 fw-6 d-inline-flex align-items-center gap-1 ${
              tab === item.k ? "btn-primary" : "btn-white bg-white border"
            }`}
          >
            <item.icon size={14} /> {item.label}
          </button>
        ))}
      </div>

      {/* Main Split-Pane Editor + Live Preview */}
      <div className="hl-cms-studio">
        <div className="hl-card p-3 overflow-auto" style={{ maxHeight: "calc(100vh - 200px)" }}>
          {tab === "home" && (
            <div className="d-flex flex-column gap-3">
              <div className="fw-7 small text-muted text-uppercase">Choose Active Homepage (Home 01 – 06)</div>
              {(Object.keys(HOME_VARIANT_META) as HomeVariant[]).map((key) => {
                const meta = HOME_VARIANT_META[key];
                const active = draft.activeHomeVariant === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      const nextDraft: SiteRevision = {
                        ...draft,
                        activeHomeVariant: key,
                        themeTokens: {
                          ...draft.themeTokens,
                          headerVariant: meta.headerVariant,
                          showFooter: meta.showFooter,
                        },
                      };
                      setDraft(nextDraft);
                      setSelectedSectionId(nextDraft.sectionsByHome[key]?.[0]?.id ?? null);
                      saveDraft(nextDraft);
                    }}
                    className={`w-100 text-start p-2 rounded-3 border bg-white d-flex gap-3 align-items-center ${
                      active ? "border-primary shadow-sm" : ""
                    }`}
                    style={{ borderWidth: active ? 2 : 1 }}
                  >
                    <img src={meta.previewImage} alt={meta.label} style={{ width: 84, height: 60, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} />
                    <div className="min-w-0">
                      <div className="fw-7 small d-flex align-items-center gap-2">
                        {meta.label.split("—")[0]}
                        {active && <span className="hl-badge hl-badge-primary">Selected</span>}
                      </div>
                      <div className="text-muted" style={{ fontSize: 11 }}>{meta.tagline}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === "sections" && (
            <div className="d-flex flex-column gap-3">
              <div className="small text-muted">
                Toggle visibility, reorder sections, or click any block to edit its heading, description, image & CTA.
              </div>
              <div className="d-flex flex-column gap-2">
                {activeSections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className={`p-2 rounded-3 border ${selectedSectionId === sec.id ? "border-primary bg-light" : "bg-white"}`}
                  >
                    <div className="d-flex align-items-center justify-content-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedSectionId(sec.id)}
                        className="btn btn-sm p-0 border-0 text-start flex-grow-1 fw-7 text-dark text-truncate"
                      >
                        {idx + 1}. {sec.label}
                      </button>
                      <div className="d-flex align-items-center gap-1">
                        <button type="button" onClick={() => moveSection(idx, -1)} disabled={idx === 0} className="btn btn-sm btn-light p-1 border" aria-label="Move up">
                          <ArrowUp size={12} />
                        </button>
                        <button type="button" onClick={() => moveSection(idx, 1)} disabled={idx === activeSections.length - 1} className="btn btn-sm btn-light p-1 border" aria-label="Move down">
                          <ArrowDown size={12} />
                        </button>
                        <div className="form-check form-switch mb-0 ms-1">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            checked={sec.enabled}
                            onChange={(e) => updateSectionField(sec.id, "enabled", e.target.checked)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {selectedSection && (
                <div className="border-top pt-3 d-flex flex-column gap-2">
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="fw-8 small text-primary">Editing: {selectedSection.label}</div>
                    <button
                      type="button"
                      onClick={() => {
                        updateSections(activeSections.filter((s) => s.id !== selectedSection.id));
                        setSelectedSectionId(null);
                      }}
                      className="btn btn-sm btn-outline-danger py-0 px-2 rounded-pill"
                      style={{ fontSize: 11 }}
                    >
                      Remove
                    </button>
                  </div>
                  <div>
                    <label className="form-label small fw-6 mb-1">Subtitle / Eyebrow</label>
                    <input
                      className="form-control form-control-sm"
                      value={selectedSection.subtitle || ""}
                      onChange={(e) => updateSectionField(selectedSection.id, "subtitle", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-6 mb-1">Heading Title</label>
                    <input
                      className="form-control form-control-sm"
                      value={selectedSection.title || ""}
                      onChange={(e) => updateSectionField(selectedSection.id, "title", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-6 mb-1">Description</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows={3}
                      value={selectedSection.description || ""}
                      onChange={(e) => updateSectionField(selectedSection.id, "description", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-6 mb-1">Image URL (or Quick Pick)</label>
                    <input
                      className="form-control form-control-sm mb-2"
                      placeholder="/images/slider/slider-1.jpg"
                      value={selectedSection.backgroundImage || ""}
                      onChange={(e) => updateSectionField(selectedSection.id, "backgroundImage", e.target.value)}
                    />
                    <div className="d-flex flex-wrap gap-1">
                      {["/images/slider/slider-5-1.jpg", "/images/slider/slider-5.jpg", "/images/slider/slider-5-2.jpg", "/images/slider/slider-5-3.jpg", "/images/page-title/page-title-4.jpg", "/images/page-title/page-title-1.jpg"].map((imgUrl) => (
                        <button
                          key={imgUrl}
                          type="button"
                          onClick={() => updateSectionField(selectedSection.id, "backgroundImage", imgUrl)}
                          className={`p-0 border rounded overflow-hidden ${selectedSection.backgroundImage === imgUrl ? "border-primary" : ""}`}
                          title={imgUrl}
                        >
                          <img src={imgUrl} alt="" style={{ width: 44, height: 30, objectFit: "cover", display: "block" }} />
                        </button>
                      ))}
                    </div>
                  </div>
                  {selectedSection.rotatingWords && (
                    <div>
                      <label className="form-label small fw-6 mb-1">Rotating Words (comma-separated)</label>
                      <input
                        className="form-control form-control-sm"
                        value={selectedSection.rotatingWords.join(", ")}
                        onChange={(e) =>
                          updateSectionField(
                            selectedSection.id,
                            "rotatingWords",
                            e.target.value.split(",").map((w) => w.trim()).filter(Boolean)
                          )
                        }
                      />
                    </div>
                  )}
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small fw-6 mb-1">Surface</label>
                      <select
                        className="form-select form-select-sm"
                        value={selectedSection.surface || "white"}
                        onChange={(e) => updateSectionField(selectedSection.id, "surface", e.target.value)}
                      >
                        <option value="white">White</option>
                        <option value="soft">Soft Brand Tint</option>
                        <option value="rounded-soft">Rounded Tint Box</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-6 mb-1">Item Limit</label>
                      <input
                        type="number"
                        className="form-control form-control-sm"
                        value={selectedSection.limit || 6}
                        onChange={(e) => updateSectionField(selectedSection.id, "limit", Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="border-top pt-3">
                <div className="small fw-7 mb-2">+ Add Section Block</div>
                <div className="d-flex flex-wrap gap-1">
                  {[
                    { type: "cta_banner", label: "CTA Banner" },
                    { type: "testimonials", label: "Testimonials" },
                    { type: "partners", label: "Partner Logos" },
                    { type: "latest_blog", label: "Latest Blog" },
                    { type: "featured_properties", label: "Featured Grid" },
                  ].map((opt) => (
                    <button
                      key={opt.type}
                      type="button"
                      onClick={() => addSection(opt.type as SectionBlock["type"], opt.label)}
                      className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2"
                      style={{ fontSize: 11 }}
                    >
                      + {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "theme" && (
            <div className="d-flex flex-column gap-3">
              {/* Brand Logo Uploader */}
              <div className="border rounded-3 p-3 bg-light d-flex flex-column gap-3">
                <div className="fw-8 small text-dark">Brand Logos (Global Site-Wide)</div>

                <div>
                  <label className="form-label small fw-6 mb-1">Primary Logo (Light Header &amp; Mobile Menu)</label>
                  <div className="d-flex align-items-center gap-2 mb-2 p-2 bg-white border rounded-3">
                    <img
                      src={draft.themeTokens.logoDarkUrl}
                      alt="Primary logo preview"
                      style={{ height: 34, maxWidth: 150, objectFit: "contain" }}
                    />
                  </div>
                  <div className="d-flex gap-2 mb-1">
                    <label className="btn btn-sm btn-primary rounded-pill px-3 fw-6 mb-0" style={{ cursor: "pointer" }}>
                      {uploadingLogo === "logoDarkUrl" ? "Uploading..." : "Upload Logo"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="d-none"
                        onChange={(e) => {
                          handleLogoUpload("logoDarkUrl", e.target.files?.[0] ?? null);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary rounded-pill px-2"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          themeTokens: { ...draft.themeTokens, logoDarkUrl: "/images/logo/logo@2x.png" },
                        })
                      }
                    >
                      Reset
                    </button>
                  </div>
                  <input
                    className="form-control form-control-sm"
                    placeholder="/images/logo/logo@2x.png"
                    value={draft.themeTokens.logoDarkUrl}
                    onChange={(e) =>
                      setDraft({ ...draft, themeTokens: { ...draft.themeTokens, logoDarkUrl: e.target.value } })
                    }
                  />
                </div>

                <div className="border-top pt-2">
                  <label className="form-label small fw-6 mb-1">Light / White Logo (Footer, Dark Hero &amp; Sidebars)</label>
                  <div className="d-flex align-items-center gap-2 mb-2 p-2 border rounded-3" style={{ background: "#161e2d" }}>
                    <img
                      src={draft.themeTokens.logoLightUrl}
                      alt="Light logo preview"
                      style={{ height: 34, maxWidth: 150, objectFit: "contain" }}
                    />
                  </div>
                  <div className="d-flex gap-2 mb-1">
                    <label className="btn btn-sm btn-primary rounded-pill px-3 fw-6 mb-0" style={{ cursor: "pointer" }}>
                      {uploadingLogo === "logoLightUrl" ? "Uploading..." : "Upload White Logo"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="d-none"
                        onChange={(e) => {
                          handleLogoUpload("logoLightUrl", e.target.files?.[0] ?? null);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary rounded-pill px-2"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          themeTokens: { ...draft.themeTokens, logoLightUrl: "/images/logo/logo@2x-white.png" },
                        })
                      }
                    >
                      Reset
                    </button>
                  </div>
                  <input
                    className="form-control form-control-sm"
                    placeholder="/images/logo/logo@2x-white.png"
                    value={draft.themeTokens.logoLightUrl}
                    onChange={(e) =>
                      setDraft({ ...draft, themeTokens: { ...draft.themeTokens, logoLightUrl: e.target.value } })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-6 mb-1">Brand Name</label>
                <input
                  className="form-control form-control-sm"
                  value={draft.themeTokens.brandName}
                  onChange={(e) => setDraft({ ...draft, themeTokens: { ...draft.themeTokens, brandName: e.target.value } })}
                />
              </div>
              <div className="row g-2">
                {[
                  { k: "primaryColor", label: "Primary Color" },
                  { k: "primaryHoverColor", label: "Primary Hover" },
                  { k: "primarySoftColor", label: "Soft Background" },
                  { k: "onSurfaceColor", label: "Dark Ink / Sidebar" },
                ].map((c) => (
                  <div key={c.k} className="col-6">
                    <label className="form-label small fw-6 mb-1">{c.label}</label>
                    <div className="d-flex gap-2 align-items-center">
                      <input
                        type="color"
                        className="form-control form-control-color p-1"
                        style={{ width: 42, height: 34 }}
                        value={(draft.themeTokens as unknown as Record<string, string>)[c.k]}
                        onChange={(e) =>
                          setDraft({ ...draft, themeTokens: { ...draft.themeTokens, [c.k]: e.target.value } })
                        }
                      />
                      <input
                        className="form-control form-control-sm"
                        value={(draft.themeTokens as unknown as Record<string, string>)[c.k]}
                        onChange={(e) =>
                          setDraft({ ...draft, themeTokens: { ...draft.themeTokens, [c.k]: e.target.value } })
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <label className="form-label small fw-6 mb-1">Heading Font</label>
                  <select
                    className="form-select form-select-sm"
                    value={draft.themeTokens.headingFont}
                    onChange={(e) =>
                      setDraft({ ...draft, themeTokens: { ...draft.themeTokens, headingFont: e.target.value as typeof draft.themeTokens.headingFont } })
                    }
                  >
                    <option value="Manrope">Manrope</option>
                    <option value="Poppins">Poppins</option>
                    <option value="Rubik">Rubik</option>
                    <option value="Inter">Inter</option>
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label small fw-6 mb-1">Body Font</label>
                  <select
                    className="form-select form-select-sm"
                    value={draft.themeTokens.bodyFont}
                    onChange={(e) =>
                      setDraft({ ...draft, themeTokens: { ...draft.themeTokens, bodyFont: e.target.value as typeof draft.themeTokens.bodyFont } })
                    }
                  >
                    <option value="Rubik">Rubik</option>
                    <option value="Manrope">Manrope</option>
                    <option value="Poppins">Poppins</option>
                    <option value="Inter">Inter</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label small fw-6 mb-1">Corner Radius Scale</label>
                <select
                  className="form-select form-select-sm"
                  value={draft.themeTokens.borderRadiusScale}
                  onChange={(e) =>
                    setDraft({ ...draft, themeTokens: { ...draft.themeTokens, borderRadiusScale: e.target.value as typeof draft.themeTokens.borderRadiusScale } })
                  }
                >
                  <option value="sharp">Sharp (6px)</option>
                  <option value="rounded">Rounded — Homelengo Default (16px / Pill)</option>
                  <option value="pill">Extra Soft (24px / Pill)</option>
                </select>
              </div>
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="showFooterSwitch"
                  checked={draft.themeTokens.showFooter}
                  onChange={(e) => setDraft({ ...draft, themeTokens: { ...draft.themeTokens, showFooter: e.target.checked } })}
                />
                <label className="form-check-label small fw-6" htmlFor="showFooterSwitch">Show Global Footer</label>
              </div>
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="rtlSwitch"
                  checked={draft.themeTokens.rtlEnabled}
                  onChange={(e) => setDraft({ ...draft, themeTokens: { ...draft.themeTokens, rtlEnabled: e.target.checked } })}
                />
                <label className="form-check-label small fw-6" htmlFor="rtlSwitch">Enable RTL Layout Mode</label>
              </div>
              <div>
                <label className="form-label small fw-6 mb-1">Contact Phone</label>
                <input
                  className="form-control form-control-sm"
                  value={draft.themeTokens.contactPhone}
                  onChange={(e) => setDraft({ ...draft, themeTokens: { ...draft.themeTokens, contactPhone: e.target.value } })}
                />
              </div>
              <div>
                <label className="form-label small fw-6 mb-1">Contact Email</label>
                <input
                  className="form-control form-control-sm"
                  value={draft.themeTokens.contactEmail}
                  onChange={(e) => setDraft({ ...draft, themeTokens: { ...draft.themeTokens, contactEmail: e.target.value } })}
                />
              </div>
            </div>
          )}

          {tab === "menus" && (
            <div className="d-flex flex-column gap-3">
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-7 small">Header Navigation Links</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      menus: {
                        ...draft.menus,
                        header: [
                          ...draft.menus.header,
                          { id: `m-${Date.now()}`, label: "New Link", href: "/properties" },
                        ],
                      },
                    })
                  }
                  className="btn btn-sm btn-outline-primary rounded-pill"
                >
                  <Plus size={13} /> Add Item
                </button>
              </div>
              {draft.menus.header.map((item, idx) => (
                <div key={item.id} className="p-2 border rounded-3 bg-light d-flex flex-column gap-2">
                  <div className="d-flex gap-2">
                    <input
                      className="form-control form-control-sm"
                      value={item.label}
                      onChange={(e) => {
                        const next = [...draft.menus.header];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setDraft({ ...draft, menus: { ...draft.menus, header: next } });
                      }}
                    />
                    <input
                      className="form-control form-control-sm"
                      value={item.href}
                      onChange={(e) => {
                        const next = [...draft.menus.header];
                        next[idx] = { ...next[idx], href: e.target.value };
                        setDraft({ ...draft, menus: { ...draft.menus, header: next } });
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          menus: {
                            ...draft.menus,
                            header: draft.menus.header.filter((m) => m.id !== item.id),
                          },
                        })
                      }
                      className="btn btn-sm btn-outline-danger"
                      aria-label="Remove menu item"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}

              <div className="border-top pt-3 mt-2">
                <div className="fw-7 small mb-2">Footer Column 1</div>
                <input
                  className="form-control form-control-sm mb-2"
                  value={draft.menus.footerCol1Title}
                  onChange={(e) => setDraft({ ...draft, menus: { ...draft.menus, footerCol1Title: e.target.value } })}
                />
                {draft.menus.footerCol1.map((link, idx) => (
                  <div key={`fc1-${idx}`} className="d-flex gap-1 mb-1">
                    <input
                      className="form-control form-control-sm"
                      value={link.label}
                      onChange={(e) => {
                        const next = [...draft.menus.footerCol1];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setDraft({ ...draft, menus: { ...draft.menus, footerCol1: next } });
                      }}
                    />
                    <input
                      className="form-control form-control-sm"
                      value={link.href}
                      onChange={(e) => {
                        const next = [...draft.menus.footerCol1];
                        next[idx] = { ...next[idx], href: e.target.value };
                        setDraft({ ...draft, menus: { ...draft.menus, footerCol1: next } });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "seo" && (
            <div className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-6 mb-1">Default Site Title</label>
                <input
                  className="form-control form-control-sm"
                  value={draft.seoDefaults.siteTitle}
                  onChange={(e) => setDraft({ ...draft, seoDefaults: { ...draft.seoDefaults, siteTitle: e.target.value } })}
                />
              </div>
              <div>
                <label className="form-label small fw-6 mb-1">Title Template</label>
                <input
                  className="form-control form-control-sm"
                  value={draft.seoDefaults.titleTemplate}
                  onChange={(e) => setDraft({ ...draft, seoDefaults: { ...draft.seoDefaults, titleTemplate: e.target.value } })}
                />
              </div>
              <div>
                <label className="form-label small fw-6 mb-1">Meta Description</label>
                <textarea
                  className="form-control form-control-sm"
                  rows={3}
                  value={draft.seoDefaults.metaDescription}
                  onChange={(e) => setDraft({ ...draft, seoDefaults: { ...draft.seoDefaults, metaDescription: e.target.value } })}
                />
              </div>
              <div>
                <label className="form-label small fw-6 mb-1">OG Social Image URL</label>
                <input
                  className="form-control form-control-sm"
                  value={draft.seoDefaults.ogImageUrl}
                  onChange={(e) => setDraft({ ...draft, seoDefaults: { ...draft.seoDefaults, ogImageUrl: e.target.value } })}
                />
              </div>
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="robotsSwitch"
                  checked={draft.seoDefaults.robotsIndex}
                  onChange={(e) => setDraft({ ...draft, seoDefaults: { ...draft.seoDefaults, robotsIndex: e.target.checked } })}
                />
                <label className="form-check-label small fw-6" htmlFor="robotsSwitch">Allow Search Engine Indexing</label>
              </div>
              {/* Google SERP Preview */}
              <div className="border rounded-3 p-3 bg-light">
                <div className="text-muted mb-1" style={{ fontSize: 11 }}>Live Google SERP Preview</div>
                <div style={{ color: "#1a0dab", fontSize: 16, fontWeight: 600 }}>{draft.seoDefaults.siteTitle}</div>
                <div style={{ color: "#006621", fontSize: 12 }}>https://yourdomain.com/</div>
                <div className="text-muted" style={{ fontSize: 12 }}>{draft.seoDefaults.metaDescription}</div>
              </div>
            </div>
          )}

          {tab === "history" && (
            <div className="d-flex flex-column gap-2">
              <div className="small text-muted mb-1">
                Every publish creates an immutable snapshot. Roll back to any previous design in 1 click.
              </div>
              {revisions.map((rev) => (
                <div key={rev.id} className={`p-3 rounded-3 border ${rev.id === published.id ? "border-success bg-light" : "bg-white"}`}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <strong className="small">v{rev.versionNumber} · {rev.activeHomeVariant}</strong>
                    <span className={`hl-badge ${rev.id === published.id ? "hl-badge-success" : rev.status === "DRAFT" ? "hl-badge-warning" : "hl-badge-muted"}`}>
                      {rev.id === published.id ? "LIVE" : rev.status}
                    </span>
                  </div>
                  <div className="small text-dark mb-1">{rev.label}</div>
                  <div className="text-muted mb-2" style={{ fontSize: 11 }}>
                    {rev.createdByName} · {formatDate(rev.createdAt)}
                  </div>
                  {rev.id !== published.id && rev.status !== "DRAFT" && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => rollbackTo(rev.id, rev.versionNumber)}
                      className="btn btn-sm btn-outline-primary rounded-pill px-3 d-inline-flex align-items-center gap-1"
                    >
                      <RotateCcw size={13} /> Restore v{rev.versionNumber}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Responsive Preview Frame */}
        <div className="hl-cms-preview-frame">
          <div className="hl-cms-preview-toolbar">
            <div className="d-flex align-items-center gap-2 small fw-6 text-muted">
              <span>Draft Preview:</span>
              <code className="bg-white px-2 py-1 rounded border">{draft.activeHomeVariant}</code>
            </div>
            <div className="d-flex align-items-center gap-2">
              <div className="btn-group btn-group-sm">
                <button type="button" onClick={() => setDevice("desktop")} className={`btn ${device === "desktop" ? "btn-primary" : "btn-outline-secondary"}`} aria-label="Desktop preview">
                  <Monitor size={14} />
                </button>
                <button type="button" onClick={() => setDevice("tablet")} className={`btn ${device === "tablet" ? "btn-primary" : "btn-outline-secondary"}`} aria-label="Tablet preview">
                  <Tablet size={14} />
                </button>
                <button type="button" onClick={() => setDevice("mobile")} className={`btn ${device === "mobile" ? "btn-primary" : "btn-outline-secondary"}`} aria-label="Mobile preview">
                  <Smartphone size={14} />
                </button>
              </div>
              <button type="button" onClick={() => setPreviewKey((k) => k + 1)} className="btn btn-sm btn-light border" aria-label="Refresh preview">
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          <div className="flex-grow-1 bg-secondary bg-opacity-10 d-flex justify-content-center p-2 overflow-auto">
            <iframe
              key={previewKey}
              src="/api/draft?redirect=/"
              title="Live Draft Preview"
              style={{
                width: previewWidth,
                height: "100%",
                minHeight: 620,
                border: "1px solid #cbd5e1",
                borderRadius: 10,
                background: "#fff",
                transition: "width 0.2s ease",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

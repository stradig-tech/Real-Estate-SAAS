import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import {
  getDraftRevision,
  getOrCreateDraftRevision,
  getPublishedRevision,
  readDb,
  updateDb,
} from "@/lib/store";
import type { HomeVariant, SectionBlock, SiteRevision } from "@/types/domain";
import { HOME_VARIANT_META } from "@/lib/format";

export async function GET() {
  const user = await getCurrentUser();
  const db = readDb();
  const published = getPublishedRevision(db);
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ published });
  }
  const draft = getDraftRevision(db);
  return NextResponse.json({
    siteConfig: db.siteConfig,
    published,
    draft,
    revisions: [...db.revisions].sort((a, b) => b.versionNumber - a.versionNumber),
  });
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const updatedDraft = updateDb((db) => {
      const draft = getOrCreateDraftRevision(db, user.name);

      if (body.activeHomeVariant && body.activeHomeVariant in HOME_VARIANT_META) {
        const variant = body.activeHomeVariant as HomeVariant;
        draft.activeHomeVariant = variant;
        const meta = HOME_VARIANT_META[variant];
        draft.themeTokens.headerVariant = meta.headerVariant;
        draft.themeTokens.showFooter = meta.showFooter;
      }

      if (body.themeTokens) {
        draft.themeTokens = { ...draft.themeTokens, ...body.themeTokens };
      }

      if (body.menus) {
        draft.menus = { ...draft.menus, ...body.menus };
      }

      if (body.seoDefaults) {
        draft.seoDefaults = { ...draft.seoDefaults, ...body.seoDefaults };
      }

      if (body.sections && body.homeVariant) {
        draft.sectionsByHome[body.homeVariant as HomeVariant] = body.sections as SectionBlock[];
      }

      if (typeof body.label === "string" && body.label.trim()) {
        draft.label = body.label.trim();
      }

      return draft;
    });

    return NextResponse.json({ draft: updatedDraft });
  } catch {
    return NextResponse.json({ error: "Failed to save draft changes." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Super Admin access required." }, { status: 403 });
  }

  const body = await req.json();
  const action = body.action as "publish" | "rollback" | "discard";
  const now = new Date().toISOString();

  const res = updateDb((db) => {
    if (action === "publish") {
      const draft = getDraftRevision(db);
      const prevPublished = db.revisions.find((r) => r.id === db.siteConfig.publishedRevisionId);
      if (prevPublished && prevPublished.id !== draft.id) {
        prevPublished.status = "ARCHIVED";
      }
      draft.status = "PUBLISHED";
      draft.publishedAt = now;
      draft.createdByName = user.name;
      if (typeof body.label === "string" && body.label.trim()) {
        draft.label = body.label.trim();
      }
      db.siteConfig.publishedRevisionId = draft.id;
      db.siteConfig.draftRevisionId = draft.id;
      db.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actorName: user.name,
        action: "CMS_PUBLISH",
        entityType: "SiteRevision",
        entityId: draft.id,
        summary: `Published v${draft.versionNumber} (${draft.activeHomeVariant}) — ${draft.label}`,
        createdAt: now,
      });
      return { published: draft, revisions: [...db.revisions].sort((a, b) => b.versionNumber - a.versionNumber) };
    }

    if (action === "rollback") {
      const targetId = body.revisionId as string;
      const target = db.revisions.find((r) => r.id === targetId);
      if (!target) return { error: "Revision not found." };

      const prevPublished = db.revisions.find((r) => r.id === db.siteConfig.publishedRevisionId);
      if (prevPublished) prevPublished.status = "ARCHIVED";

      const maxVersion = db.revisions.reduce((m, r) => Math.max(m, r.versionNumber), 0);
      const restored: SiteRevision = {
        ...JSON.parse(JSON.stringify(target)),
        id: `rev-${Date.now()}`,
        versionNumber: maxVersion + 1,
        label: `Rollback to v${target.versionNumber} (${target.activeHomeVariant})`,
        status: "PUBLISHED",
        createdByName: user.name,
        publishedAt: now,
        createdAt: now,
      };
      db.revisions.push(restored);
      db.siteConfig.publishedRevisionId = restored.id;
      db.siteConfig.draftRevisionId = restored.id;
      db.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actorName: user.name,
        action: "CMS_ROLLBACK",
        entityType: "SiteRevision",
        entityId: restored.id,
        summary: `Rolled back live site to v${target.versionNumber} snapshot (saved as v${restored.versionNumber}).`,
        createdAt: now,
      });
      return { published: restored, revisions: [...db.revisions].sort((a, b) => b.versionNumber - a.versionNumber) };
    }

    if (action === "discard") {
      const publishedId = db.siteConfig.publishedRevisionId;
      db.revisions = db.revisions.filter((r) => r.status !== "DRAFT");
      db.siteConfig.draftRevisionId = publishedId;
      const published = getPublishedRevision(db);
      return { published, revisions: [...db.revisions].sort((a, b) => b.versionNumber - a.versionNumber) };
    }

    return { error: "Unknown CMS action." };
  });

  if ("error" in res) return NextResponse.json({ error: res.error }, { status: 400 });

  revalidatePath("/", "layout");
  return NextResponse.json(res);
}

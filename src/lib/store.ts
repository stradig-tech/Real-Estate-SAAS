import fs from "node:fs";
import path from "node:path";
import { createInitialDatabase } from "./seed-data";
import type { DatabaseState, HomeVariant, Property, SiteRevision } from "@/types/domain";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "homelengo-db.json");

let memoryCache: DatabaseState | null = null;

function ensureDbFile(): DatabaseState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed && Array.isArray(parsed.properties) && Array.isArray(parsed.revisions)) {
        memoryCache = parsed;
        return parsed;
      }
    }
    const seeded = createInitialDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(seeded, null, 2), "utf8");
    memoryCache = seeded;
    return seeded;
  } catch {
    if (!memoryCache) memoryCache = createInitialDatabase();
    return memoryCache;
  }
}

export function readDb(): DatabaseState {
  return ensureDbFile();
}

export function writeDb(state: DatabaseState): void {
  memoryCache = state;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Fallback gracefully in read-only environments
  }
}

export function updateDb<T>(mutator: (db: DatabaseState) => T): T {
  const db = readDb();
  const result = mutator(db);
  writeDb(db);
  return result;
}

export function getPublishedRevision(db: DatabaseState = readDb()): SiteRevision {
  return (
    db.revisions.find((r) => r.id === db.siteConfig.publishedRevisionId) ??
    db.revisions.find((r) => r.status === "PUBLISHED") ??
    db.revisions[0]
  );
}

export function getDraftRevision(db: DatabaseState = readDb()): SiteRevision {
  return (
    db.revisions.find((r) => r.id === db.siteConfig.draftRevisionId) ??
    getPublishedRevision(db)
  );
}

export function getOrCreateDraftRevision(db: DatabaseState, actorName: string): SiteRevision {
  const existing = db.revisions.find((r) => r.id === db.siteConfig.draftRevisionId);
  if (existing && existing.status === "DRAFT") {
    return existing;
  }
  const published = getPublishedRevision(db);
  const maxVersion = db.revisions.reduce((m, r) => Math.max(m, r.versionNumber), 0);
  const draft: SiteRevision = {
    ...JSON.parse(JSON.stringify(published)),
    id: `rev-${Date.now()}`,
    versionNumber: maxVersion + 1,
    label: `Draft v${maxVersion + 1}`,
    status: "DRAFT",
    publishedAt: undefined,
    createdByName: actorName,
    createdAt: new Date().toISOString(),
  };
  db.revisions.push(draft);
  db.siteConfig.draftRevisionId = draft.id;
  return draft;
}

export function getEnrichedProperties(db: DatabaseState = readDb(), includeNonPublished = false) {
  return db.properties
    .filter((p) => includeNonPublished || p.status === "PUBLISHED")
    .map((p) => enrichProperty(p, db));
}

export function enrichProperty(p: Property, db: DatabaseState) {
  const agent = db.users.find((u) => u.id === p.agentUserId);
  const organization = db.organizations.find((o) => o.id === p.organizationId);
  const city = db.cities.find((c) => c.slug === p.citySlug);
  const propertyType = db.propertyTypes.find((t) => t.slug === p.propertyTypeSlug);
  return {
    ...p,
    agent: agent
      ? {
          id: agent.id,
          name: agent.name,
          slug: agent.slug,
          avatarUrl: agent.avatarUrl,
          phone: agent.phone,
          email: agent.email,
          title: agent.title,
          isVerified: agent.isVerified,
        }
      : null,
    organization: organization
      ? {
          id: organization.id,
          name: organization.name,
          slug: organization.slug,
          logoUrl: organization.logoUrl,
          isVerified: organization.isVerified,
        }
      : null,
    cityName: city?.name ?? p.citySlug,
    propertyTypeName: propertyType?.name ?? p.propertyTypeSlug,
  };
}

export function getActiveSectionsForHome(revision: SiteRevision, overrideHome?: HomeVariant) {
  const variant = overrideHome ?? revision.activeHomeVariant;
  return {
    variant,
    sections: revision.sectionsByHome[variant] ?? revision.sectionsByHome.HOME_01,
  };
}

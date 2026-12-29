import crypto from "node:crypto";
import { cookies } from "next/headers";
import { readDb } from "./store";
import type { User } from "@/types/domain";

const SESSION_COOKIE = "hl_session";
const DRAFT_COOKIE = "hl_cms_draft";
const SECRET = process.env.SESSION_SECRET || "homelengo-local-dev-secret-change-in-production-2026";

function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

export function createSessionToken(userId: string) {
  const payload = Buffer.from(JSON.stringify({ userId, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token?: string | null): { userId: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, signature] = parts;
  const expected = sign(payload);
  try {
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { userId: string; exp: number };
    if (!parsed.userId || parsed.exp < Date.now()) return null;
    return { userId: parsed.userId };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<Omit<User, "passwordHash"> | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const verified = verifySessionToken(token);
  if (!verified) return null;
  const db = readDb();
  const user = db.users.find((u) => u.id === verified.userId);
  if (!user) return null;
  const { passwordHash: _removed, ...safeUser } = user;
  return safeUser;
}

export async function setSessionCookie(userId: string, secureOverride?: boolean) {
  const cookieStore = await cookies();
  const isSecure =
    secureOverride ??
    (process.env.FORCE_SECURE_COOKIES === "true" ||
      (process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://") ?? false));

  cookieStore.set(SESSION_COOKIE, createSessionToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isSecure,
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function isHttpsRequest(req: Request): boolean {
  const proto = req.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  try {
    return new URL(req.url).protocol === "https:";
  } catch {
    return false;
  }
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function isCmsDraftMode(): Promise<boolean> {
  const cookieStore = await cookies();
  return cookieStore.get(DRAFT_COOKIE)?.value === "1";
}

export async function setCmsDraftCookie(enabled: boolean) {
  const cookieStore = await cookies();
  if (enabled) {
    cookieStore.set(DRAFT_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 2,
    });
  } else {
    cookieStore.delete(DRAFT_COOKIE);
  }
}

export function isAdminRole(role?: string) {
  return role === "SUPER_ADMIN" || role === "MODERATOR";
}

export function isAgentRole(role?: string) {
  return role === "AGENT" || role === "AGENCY_OWNER" || role === "SUPER_ADMIN" || role === "MODERATOR";
}

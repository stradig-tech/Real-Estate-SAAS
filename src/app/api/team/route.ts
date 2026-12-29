import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/store";
import { slugify } from "@/lib/format";

const inviteSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  title: z.string().max(80).default("Real Estate Agent"),
  memberRole: z.enum(["AGENT", "MANAGER"]).default("AGENT"),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !user.organizationId) {
    return NextResponse.json({ members: [], maxSeats: 1 });
  }
  const db = readDb();
  const org = db.organizations.find((o) => o.id === user.organizationId);
  const plan = db.plans.find((p) => p.id === org?.planId);
  const members = db.users
    .filter((u) => u.organizationId === user.organizationId)
    .map(({ passwordHash: _, ...safe }) => safe);
  return NextResponse.json({ members, maxSeats: plan?.maxTeamSeats ?? 1, organization: org });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (!user.organizationId && !isAdminRole(user.role))) {
    return NextResponse.json({ error: "Agency workspace required." }, { status: 403 });
  }
  if (user.role !== "AGENCY_OWNER" && !isAdminRole(user.role)) {
    return NextResponse.json({ error: "Only Agency Owners can invite team members." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid member details." }, { status: 400 });

  const result = updateDb((db) => {
    const orgId = user.organizationId || db.organizations[0]?.id;
    const org = db.organizations.find((o) => o.id === orgId);
    const plan = db.plans.find((p) => p.id === org?.planId);
    const currentCount = db.users.filter((u) => u.organizationId === orgId).length;
    if (plan && currentCount >= plan.maxTeamSeats && !isAdminRole(user.role)) {
      return { error: `Team seat quota reached (${currentCount}/${plan.maxTeamSeats}) on ${plan.name}. Upgrade to add more agents.`, status: 402 };
    }
    if (db.users.some((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase())) {
      return { error: "A user with this email already exists.", status: 409 };
    }

    const newUser = {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      email: parsed.data.email.toLowerCase(),
      name: parsed.data.name.trim(),
      slug: `${slugify(parsed.data.name)}-${crypto.randomUUID().slice(0, 4)}`,
      passwordHash: bcrypt.hashSync("Password123!", 8),
      role: "AGENT" as const,
      avatarUrl: "/images/agents/agent-5.jpg",
      phone: "",
      title: parsed.data.title,
      bio: `Agent at ${org?.name || "Homelengo Partner Agency"}.`,
      isVerified: Boolean(org?.isVerified),
      organizationId: orgId,
      memberRole: parsed.data.memberRole,
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    db.auditLogs.unshift({
      id: `log-${crypto.randomUUID().slice(0, 8)}`,
      actorName: user.name,
      action: "TEAM_MEMBER_ADD",
      entityType: "User",
      entityId: newUser.id,
      summary: `Added ${newUser.name} (${newUser.email}) to ${org?.name}.`,
      createdAt: new Date().toISOString(),
    });
    const { passwordHash: _, ...safe } = newUser;
    return { member: safe };
  });

  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ member: result.member }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "AGENCY_OWNER" && !isAdminRole(user.role))) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  const memberId = req.nextUrl.searchParams.get("userId");
  if (!memberId || memberId === user.id) {
    return NextResponse.json({ error: "Cannot remove yourself or invalid user." }, { status: 400 });
  }

  const res = updateDb((db) => {
    const idx = db.users.findIndex(
      (u) => u.id === memberId && (isAdminRole(user.role) || u.organizationId === user.organizationId)
    );
    if (idx === -1) return { error: "Member not found." };
    db.users[idx].organizationId = undefined;
    db.users[idx].memberRole = undefined;
    return { ok: true };
  });

  if ("error" in res) return NextResponse.json({ error: res.error }, { status: 404 });
  return NextResponse.json({ ok: true });
}

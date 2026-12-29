import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { updateDb } from "@/lib/store";
import { isHttpsRequest, setSessionCookie } from "@/lib/auth";
import { slugify } from "@/lib/format";

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  role: z.enum(["BUYER_RENTER", "AGENT", "AGENCY_OWNER"]).default("BUYER_RENTER"),
  organizationName: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid registration details." },
        { status: 400 }
      );
    }

    const { name, email, password, role, organizationName } = parsed.data;
    const passwordHash = await bcrypt.hash(password, 8);
    const now = new Date().toISOString();

    const result = updateDb((db) => {
      const exists = db.users.some((u) => u.email.toLowerCase() === email.toLowerCase());
      if (exists) {
        return { error: "An account with this email already exists." };
      }

      let organizationId: string | undefined;
      if (role === "AGENT" || role === "AGENCY_OWNER") {
        const orgName = (organizationName || `${name} Real Estate`).trim();
        organizationId = `org-${crypto.randomUUID().slice(0, 8)}`;
        db.organizations.push({
          id: organizationId,
          name: orgName,
          slug: `${slugify(orgName)}-${crypto.randomUUID().slice(0, 4)}`,
          type: role === "AGENCY_OWNER" ? "AGENCY" : "SOLO_AGENT",
          logoUrl: "/images/partner/partner3.svg",
          description: `Real estate workspace for ${orgName}.`,
          phone: "",
          email: email.toLowerCase(),
          address: "",
          isVerified: false,
          autoApprove: false,
          featuredCredits: 1,
          planId: "plan-intro",
          subscriptionStatus: "TRIALING",
          billingInterval: "MONTHLY",
          currentPeriodEnd: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(),
          createdAt: now,
        });
      }

      const userId = `user-${crypto.randomUUID().slice(0, 8)}`;
      const newUser = {
        id: userId,
        email: email.toLowerCase(),
        name: name.trim(),
        slug: `${slugify(name)}-${crypto.randomUUID().slice(0, 4)}`,
        passwordHash,
        role,
        avatarUrl: "/images/avatar/avt-3.jpg",
        phone: "",
        title:
          role === "AGENCY_OWNER"
            ? "Brokerage Principal"
            : role === "AGENT"
            ? "Real Estate Agent"
            : "Buyer / Renter",
        bio: "",
        isVerified: false,
        organizationId,
        memberRole: organizationId ? ("OWNER" as const) : undefined,
        createdAt: now,
      };
      db.users.push(newUser);
      db.auditLogs.unshift({
        id: `log-${Date.now()}`,
        actorName: newUser.name,
        action: "USER_REGISTER",
        entityType: "User",
        entityId: userId,
        summary: `New ${role} account registered: ${newUser.email}`,
        createdAt: now,
      });

      const { passwordHash: _, ...safeUser } = newUser;
      return { user: safeUser };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    await setSessionCookie(result.user.id, isHttpsRequest(req));
    return NextResponse.json({ user: result.user }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}

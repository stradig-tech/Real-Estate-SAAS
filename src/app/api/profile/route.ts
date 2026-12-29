import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { updateDb } from "@/lib/store";

const profileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().max(40).optional(),
  title: z.string().max(80).optional(),
  bio: z.string().max(1000).optional(),
  licenseNumber: z.string().max(60).optional(),
  avatarUrl: z.string().max(300).optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(6).max(100).optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid profile data." }, { status: 400 });
  }

  const data = parsed.data;
  const result = updateDb((db) => {
    const dbUser = db.users.find((u) => u.id === user.id);
    if (!dbUser) return { error: "User not found.", status: 404 };

    if (data.newPassword) {
      if (!data.currentPassword || !bcrypt.compareSync(data.currentPassword, dbUser.passwordHash)) {
        return { error: "Current password is incorrect.", status: 400 };
      }
      dbUser.passwordHash = bcrypt.hashSync(data.newPassword, 8);
    }

    if (data.name !== undefined) dbUser.name = data.name.trim();
    if (data.phone !== undefined) dbUser.phone = data.phone.trim();
    if (data.title !== undefined) dbUser.title = data.title.trim();
    if (data.bio !== undefined) dbUser.bio = data.bio.trim();
    if (data.licenseNumber !== undefined) dbUser.licenseNumber = data.licenseNumber.trim();
    if (data.avatarUrl !== undefined && data.avatarUrl.startsWith("/")) dbUser.avatarUrl = data.avatarUrl;

    const { passwordHash: _, ...safeUser } = dbUser;
    return { user: safeUser };
  });

  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ user: result.user, message: "Profile updated successfully." });
}

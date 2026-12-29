import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdminRole, setCmsDraftCookie } from "@/lib/auth";

function getSafeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("://")) {
    return "/";
  }
  return raw;
}

export async function GET(req: NextRequest) {
  const disable = req.nextUrl.searchParams.get("disable") === "1";
  const safePath = getSafeRedirectPath(req.nextUrl.searchParams.get("redirect"));

  if (disable) {
    await setCmsDraftCookie(false);
    return NextResponse.redirect(new URL(safePath, req.url));
  }

  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  await setCmsDraftCookie(true);
  return NextResponse.redirect(new URL(safePath, req.url));
}

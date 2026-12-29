import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { getPublishedRevision, readDb } from "@/lib/store";
import { AdminSidebarClient } from "./AdminSidebarClient";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isAdminRole(user.role)) redirect("/dashboard");

  const rev = getPublishedRevision(readDb());

  return (
    <div className="hl-dash-shell">
      <AdminSidebarClient
        adminName={user.name}
        brandName={rev.themeTokens.brandName}
        logoLightUrl={rev.themeTokens.logoLightUrl}
      />
      <div className="hl-dash-main">
        <header className="hl-dash-topbar">
          <div className="fw-8 text-dark">Homelengo Super-Admin & Dynamic CMS</div>
          <Link href="/admin/cms" className="tf-btn primary px-3 py-2 text-decoration-none small fw-6">
            Open Visual CMS Studio
          </Link>
        </header>
        <main className="hl-dash-content">{children}</main>
      </div>
    </div>
  );
}

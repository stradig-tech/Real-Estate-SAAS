import Link from "next/link";
import { redirect } from "next/navigation";
import { PlusCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getPublishedRevision, readDb } from "@/lib/store";
import { DashboardSidebarClient } from "./DashboardSidebarClient";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const rev = getPublishedRevision(readDb());

  return (
    <div className="hl-dash-shell">
      <DashboardSidebarClient
        userName={user.name}
        userEmail={user.email}
        userAvatar={user.avatarUrl}
        userRole={user.role}
        brandName={rev.themeTokens.brandName}
        logoLightUrl={rev.themeTokens.logoLightUrl}
      />
      <div className="hl-dash-main">
        <header className="hl-dash-topbar">
          <div>
            <div className="fw-7 small text-dark">{user.title || "Homelengo Workspace"}</div>
            <div className="text-muted" style={{ fontSize: 12 }}>
              Role: <span className="hl-badge hl-badge-info">{user.role.replace("_", " ")}</span>
            </div>
          </div>
          <div className="d-flex align-items-center gap-2">
            {user.role !== "BUYER_RENTER" && (
              <Link href="/dashboard/properties/new" className="tf-btn primary px-3 py-2 text-decoration-none small fw-6 d-inline-flex align-items-center gap-2">
                <PlusCircle size={15} /> Submit Property
              </Link>
            )}
          </div>
        </header>
        <main className="hl-dash-content">{children}</main>
      </div>
    </div>
  );
}

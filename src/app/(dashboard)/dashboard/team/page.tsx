import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { TeamClient } from "./TeamClient";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const user = await getCurrentUser();
  const db = readDb();
  if (!user) return null;

  const orgId = user.organizationId || (isAdminRole(user.role) ? db.organizations[0]?.id : undefined);
  const org = db.organizations.find((o) => o.id === orgId);
  const plan = db.plans.find((p) => p.id === org?.planId);
  const members = db.users
    .filter((u) => orgId && u.organizationId === orgId)
    .map(({ passwordHash: _, ...safe }) => safe);

  return (
    <TeamClient
      initialMembers={members}
      maxSeats={plan?.maxTeamSeats ?? 1}
      currentUserId={user.id}
      canManage={user.role === "AGENCY_OWNER" || isAdminRole(user.role)}
      orgName={org?.name || "Personal Workspace"}
    />
  );
}

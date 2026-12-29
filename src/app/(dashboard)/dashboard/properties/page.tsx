import { getCurrentUser } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { MyPropertiesClient } from "./MyPropertiesClient";

export const dynamic = "force-dynamic";

export default async function MyPropertiesPage() {
  const user = await getCurrentUser();
  const db = readDb();
  if (!user) return null;

  const isAdmin = user.role === "SUPER_ADMIN" || user.role === "MODERATOR";
  const properties = isAdmin
    ? db.properties
    : db.properties.filter(
        (p) => p.agentUserId === user.id || (user.organizationId && p.organizationId === user.organizationId)
      );

  return <MyPropertiesClient initialProperties={properties} />;
}

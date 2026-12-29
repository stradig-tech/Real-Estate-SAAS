import { readDb } from "@/lib/store";
import { UsersAdminClient } from "./UsersAdminClient";

export const dynamic = "force-dynamic";

export default function AdminUsersPage() {
  const db = readDb();
  const planNames = Object.fromEntries(db.plans.map((p) => [p.id, p.name]));
  return <UsersAdminClient initialOrgs={db.organizations} planNames={planNames} />;
}

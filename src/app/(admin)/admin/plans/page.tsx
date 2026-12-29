import { readDb } from "@/lib/store";
import { PlansAdminClient } from "./PlansAdminClient";

export const dynamic = "force-dynamic";

export default function AdminPlansPage() {
  const db = readDb();
  return <PlansAdminClient initialPlans={[...db.plans].sort((a, b) => a.sortOrder - b.sortOrder)} />;
}

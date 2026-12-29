import { readDb } from "@/lib/store";
import { ModerationClient } from "./ModerationClient";

export const dynamic = "force-dynamic";

export default function ModerationPage() {
  const db = readDb();
  const sorted = [...db.properties].sort((a, b) =>
    a.status === "PENDING_REVIEW" ? -1 : b.status === "PENDING_REVIEW" ? 1 : 0
  );
  return <ModerationClient initialProperties={sorted} />;
}

import { getCurrentUser } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { SavedSearchesClient } from "./SavedSearchesClient";

export const dynamic = "force-dynamic";

export default async function SavedSearchesPage() {
  const user = await getCurrentUser();
  const db = readDb();
  if (!user) return null;
  const items = db.savedSearches.filter((s) => s.userId === user.id);
  return <SavedSearchesClient initial={items} />;
}

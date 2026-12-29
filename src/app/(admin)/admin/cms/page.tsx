import { getDraftRevision, getPublishedRevision, readDb } from "@/lib/store";
import { VisualCmsStudioClient } from "./VisualCmsStudioClient";

export const dynamic = "force-dynamic";

export default function VisualCmsPage() {
  const db = readDb();
  const published = getPublishedRevision(db);
  const draft = getDraftRevision(db);
  const revisions = [...db.revisions].sort((a, b) => b.versionNumber - a.versionNumber);

  return (
    <VisualCmsStudioClient
      initialPublished={published}
      initialDraft={draft}
      initialRevisions={revisions}
    />
  );
}

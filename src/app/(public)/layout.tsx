import { SiteHeader } from "@/components/layout/SiteHeader";
import { ConditionalFooter } from "@/components/layout/ConditionalFooter";
import { DraftPreviewBanner } from "@/components/layout/DraftPreviewBanner";
import { getDraftRevision, getPublishedRevision, readDb } from "@/lib/store";
import { getCurrentUser, isCmsDraftMode } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const db = readDb();
  const isDraft = await isCmsDraftMode();
  const revision = isDraft ? getDraftRevision(db) : getPublishedRevision(db);
  const currentUser = await getCurrentUser();

  return (
    <div className="d-flex flex-column min-vh-100">
      {isDraft && (
        <DraftPreviewBanner
          versionNumber={revision.versionNumber}
          homeVariant={revision.activeHomeVariant}
        />
      )}
      <SiteHeader
        theme={revision.themeTokens}
        menus={revision.menus.header}
        currentUser={currentUser}
      />
      <main className="flex-grow-1">{children}</main>
      <ConditionalFooter revision={revision} />
    </div>
  );
}

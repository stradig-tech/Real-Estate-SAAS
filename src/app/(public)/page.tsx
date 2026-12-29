import { HomeSectionRenderer } from "@/components/cms-sections/HomeSectionRenderer";
import { getActiveSectionsForHome, getDraftRevision, getPublishedRevision, readDb } from "@/lib/store";
import { getCurrentUser, isCmsDraftMode } from "@/lib/auth";
import { HOME_VARIANT_META } from "@/lib/format";
import type { HomeVariant } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ home?: string }>;
}) {
  const params = await searchParams;
  const db = readDb();
  const isDraft = await isCmsDraftMode();
  const revision = isDraft ? getDraftRevision(db) : getPublishedRevision(db);
  const currentUser = await getCurrentUser();
  const savedIds = currentUser
    ? db.savedProperties.filter((s) => s.userId === currentUser.id).map((s) => s.propertyId)
    : [];

  const override =
    params.home && params.home in HOME_VARIANT_META
      ? (params.home as HomeVariant)
      : undefined;

  const { sections } = getActiveSectionsForHome(revision, override);

  return <HomeSectionRenderer sections={sections} db={db} savedIds={savedIds} />;
}

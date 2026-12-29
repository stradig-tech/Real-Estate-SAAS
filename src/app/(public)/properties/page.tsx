import { getEnrichedProperties, readDb } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";
import { PropertyExplorerClient } from "./PropertyExplorerClient";

export const dynamic = "force-dynamic";

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const db = readDb();
  const properties = getEnrichedProperties(db, false);
  const currentUser = await getCurrentUser();
  const savedIds = currentUser
    ? db.savedProperties.filter((s) => s.userId === currentUser.id).map((s) => s.propertyId)
    : [];

  const layout =
    params.layout === "sidebar" || params.layout === "topmap" || params.layout === "halfmap"
      ? params.layout
      : "halfmap";
  const view = params.view === "list" ? "list" : "grid";

  return (
    <PropertyExplorerClient
      properties={properties}
      propertyTypes={db.propertyTypes}
      cities={db.cities}
      amenities={db.amenities}
      savedIds={savedIds}
      initialLayout={layout}
      initialView={view}
      initialFilters={params}
    />
  );
}

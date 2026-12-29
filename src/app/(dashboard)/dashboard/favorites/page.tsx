import { getCurrentUser } from "@/lib/auth";
import { enrichProperty, readDb } from "@/lib/store";
import { PropertyCard } from "@/components/property/PropertyCard";

export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const user = await getCurrentUser();
  const db = readDb();
  if (!user) return null;

  const savedIds = db.savedProperties.filter((s) => s.userId === user.id).map((s) => s.propertyId);
  const props = db.properties.filter((p) => savedIds.includes(p.id)).map((p) => enrichProperty(p, db));

  return (
    <div>
      <h3 className="fw-8 mb-1">Saved Favorites ({props.length})</h3>
      <p className="small text-muted mb-4">Quick access to homes you have bookmarked.</p>
      {props.length === 0 ? (
        <div className="hl-card text-center py-5 text-muted">
          No saved properties yet. Tap the heart icon on any listing to save it here.
        </div>
      ) : (
        <div className="row g-4">
          {props.map((p) => (
            <div key={p.id} className="col-xl-4 col-md-6">
              <PropertyCard property={p} initialSaved />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

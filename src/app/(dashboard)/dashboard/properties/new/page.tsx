import { readDb } from "@/lib/store";
import { AddPropertyClient } from "./AddPropertyClient";

export const dynamic = "force-dynamic";

export default function AddPropertyPage() {
  const db = readDb();
  return (
    <AddPropertyClient
      propertyTypes={db.propertyTypes}
      cities={db.cities}
      amenities={db.amenities}
    />
  );
}

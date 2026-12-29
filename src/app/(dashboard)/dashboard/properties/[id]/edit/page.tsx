import { notFound, redirect } from "next/navigation";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { EditPropertyClient } from "./EditPropertyClient";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const db = readDb();
  const property = db.properties.find((p) => p.id === id);
  if (!property) notFound();

  const canEdit =
    isAdminRole(user.role) ||
    property.agentUserId === user.id ||
    (user.role === "AGENCY_OWNER" && user.organizationId === property.organizationId);
  if (!canEdit) redirect("/dashboard/properties");

  return (
    <EditPropertyClient
      property={property}
      propertyTypes={db.propertyTypes}
      cities={db.cities}
      amenities={db.amenities}
    />
  );
}

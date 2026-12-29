import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { InquiriesClient } from "./InquiriesClient";

export const dynamic = "force-dynamic";

export default async function InquiriesPage() {
  const user = await getCurrentUser();
  const db = readDb();
  if (!user) return null;

  const inquiries = isAdminRole(user.role)
    ? db.inquiries
    : db.inquiries.filter((i) => i.agentUserId === user.id || i.buyerUserId === user.id);

  const propertyTitles = Object.fromEntries(db.properties.map((p) => [p.id, p.title]));
  return <InquiriesClient initial={inquiries} propertyTitles={propertyTitles} />;
}

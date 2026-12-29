import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { BookingsClient } from "./BookingsClient";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const user = await getCurrentUser();
  const db = readDb();
  if (!user) return null;

  const bookings = isAdminRole(user.role)
    ? db.tourBookings
    : db.tourBookings.filter((b) => b.agentUserId === user.id || b.buyerUserId === user.id);
  const propertyTitles = Object.fromEntries(db.properties.map((p) => [p.id, p.title]));
  return <BookingsClient initial={bookings} propertyTitles={propertyTitles} />;
}

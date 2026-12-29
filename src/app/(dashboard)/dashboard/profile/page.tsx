import { getCurrentUser } from "@/lib/auth";
import { ProfileClient } from "./ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return null;
  return <ProfileClient user={user} />;
}

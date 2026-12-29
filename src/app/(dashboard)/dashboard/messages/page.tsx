import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { readDb } from "@/lib/store";
import { MessagesInboxClient } from "./MessagesInboxClient";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const user = await getCurrentUser();
  const db = readDb();
  if (!user) return null;

  const conversations = isAdminRole(user.role)
    ? db.conversations
    : db.conversations.filter((c) => c.buyerId === user.id || c.agentId === user.id);

  return <MessagesInboxClient initialConversations={conversations} currentUserId={user.id} />;
}

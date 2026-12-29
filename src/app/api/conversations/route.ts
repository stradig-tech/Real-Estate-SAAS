import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, isAdminRole } from "@/lib/auth";
import { readDb, updateDb } from "@/lib/store";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const db = readDb();
  const orgMemberIds =
    user.role === "AGENCY_OWNER" && user.organizationId
      ? db.users.filter((u) => u.organizationId === user.organizationId).map((u) => u.id)
      : [user.id];

  const conversations = isAdminRole(user.role)
    ? db.conversations
    : db.conversations.filter((c) => c.buyerId === user.id || orgMemberIds.includes(c.agentId));
  return NextResponse.json({ conversations });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  let payload: { conversationId?: string; body?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!payload.conversationId || !payload.body?.trim()) {
    return NextResponse.json({ error: "Message body required." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const result = updateDb((db) => {
    const conv = db.conversations.find((c) => c.id === payload.conversationId);
    if (!conv) return null;
    const sameOrg =
      user.role === "AGENCY_OWNER" &&
      user.organizationId &&
      db.users.find((u) => u.id === conv.agentId)?.organizationId === user.organizationId;
    if (conv.buyerId !== user.id && conv.agentId !== user.id && !sameOrg && !isAdminRole(user.role)) return null;
    const msg = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      senderUserId: user.id,
      senderName: user.name,
      senderAvatar: user.avatarUrl,
      body: payload.body!.trim(),
      createdAt: now,
      isRead: false,
    };
    conv.messages.push(msg);
    conv.updatedAt = now;
    return conv;
  });

  if (!result) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  return NextResponse.json({ conversation: result });
}

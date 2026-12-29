"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";
import type { Conversation } from "@/types/domain";
import { formatRelativeTime } from "@/lib/format";

export function MessagesInboxClient({
  initialConversations,
  currentUserId,
}: {
  initialConversations: Conversation[];
  currentUserId: string;
}) {
  const [conversations, setConversations] = useState(initialConversations);
  const [activeId, setActiveId] = useState(initialConversations[0]?.id || "");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const active = conversations.find((c) => c.id === activeId);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    setSending(true);
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: active.id, body: draft }),
    });
    setSending(false);
    if (res.ok) {
      const data = await res.json();
      setConversations((prev) => prev.map((c) => (c.id === active.id ? data.conversation : c)));
      setDraft("");
    }
  };

  return (
    <div className="hl-card p-0 overflow-hidden" style={{ minHeight: 540 }}>
      <div className="row g-0 h-100" style={{ minHeight: 540 }}>
        <div className="col-md-4 border-end bg-light overflow-auto" style={{ maxHeight: 540 }}>
          <div className="p-3 border-bottom bg-white position-sticky top-0" style={{ zIndex: 2 }}>
            <h5 className="fw-8 mb-0">Messages Inbox</h5>
          </div>
          <div style={{ maxHeight: 240 }} className="d-md-none overflow-auto">
            {conversations.length === 0 ? (
              <div className="p-4 small text-muted">No conversations yet.</div>
            ) : (
              conversations.map((conv) => {
                const last = conv.messages[conv.messages.length - 1];
                return (
                  <button
                    key={`m-${conv.id}`}
                    type="button"
                    onClick={() => setActiveId(conv.id)}
                    className={`w-100 border-0 border-bottom text-start p-3 ${
                      conv.id === activeId ? "bg-white border-start border-4 border-primary" : "bg-transparent"
                    }`}
                  >
                    <div className="d-flex justify-content-between mb-1">
                      <strong className="small text-truncate">{conv.subject}</strong>
                      <span className="text-muted" style={{ fontSize: 11 }} suppressHydrationWarning>{formatRelativeTime(conv.updatedAt)}</span>
                    </div>
                    <div className="small text-muted text-truncate">{last?.body || "Empty thread"}</div>
                  </button>
                );
              })
            )}
          </div>
          <div className="d-none d-md-block">
          {conversations.length === 0 ? (
            <div className="p-4 small text-muted">No conversations yet.</div>
          ) : (
            conversations.map((conv) => {
              const last = conv.messages[conv.messages.length - 1];
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setActiveId(conv.id)}
                  className={`w-100 border-0 border-bottom text-start p-3 ${
                    conv.id === activeId ? "bg-white border-start border-4 border-primary" : "bg-transparent"
                  }`}
                >
                  <div className="d-flex justify-content-between mb-1">
                    <strong className="small text-truncate">{conv.subject}</strong>
                    <span className="text-muted" style={{ fontSize: 11 }} suppressHydrationWarning>{formatRelativeTime(conv.updatedAt)}</span>
                  </div>
                  <div className="small text-muted text-truncate">{last?.body || "Empty thread"}</div>
                </button>
              );
            })
          )}
          </div>
        </div>

        <div className="col-md-8 d-flex flex-column bg-white">
          {!active ? (
            <div className="m-auto text-muted small">Select a conversation thread to reply.</div>
          ) : (
            <>
              <div className="p-3 border-bottom">
                <div className="fw-7">{active.subject}</div>
                <div className="small text-muted">{active.messages.length} messages</div>
              </div>
              <div className="p-3 flex-grow-1 overflow-auto d-flex flex-column gap-3" style={{ maxHeight: 400 }}>
                {active.messages.map((m) => {
                  const mine = m.senderUserId === currentUserId;
                  return (
                    <div key={m.id} className={`d-flex flex-column ${mine ? "align-items-end" : "align-items-start"}`}>
                      <div
                        className={`p-3 rounded-4 small ${mine ? "bg-primary text-white" : "bg-light text-dark"}`}
                        style={{ maxWidth: "78%" }}
                      >
                        <div className="fw-7 mb-1" style={{ fontSize: 11, opacity: 0.85 }}>{m.senderName}</div>
                        <div>{m.body}</div>
                      </div>
                      <span className="text-muted mt-1" style={{ fontSize: 11 }} suppressHydrationWarning>{formatRelativeTime(m.createdAt)}</span>
                    </div>
                  );
                })}
              </div>
              <form onSubmit={handleSend} className="p-3 border-top d-flex gap-2">
                <input
                  className="form-control rounded-pill px-4"
                  placeholder="Write a reply..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <button type="submit" disabled={sending} className="tf-btn primary border-0 px-4 d-inline-flex align-items-center gap-1">
                  <Send size={15} /> Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

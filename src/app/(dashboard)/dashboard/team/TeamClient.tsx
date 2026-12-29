"use client";

import React, { useState } from "react";
import { CheckCircle2, Trash2, UserPlus } from "lucide-react";
import type { User } from "@/types/domain";

export function TeamClient({
  initialMembers,
  maxSeats,
  currentUserId,
  canManage,
  orgName,
}: {
  initialMembers: Omit<User, "passwordHash">[];
  maxSeats: number;
  currentUserId: string;
  canManage: boolean;
  orgName: string;
}) {
  const [members, setMembers] = useState(initialMembers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("Listing Specialist");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const res = await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, title, memberRole: "AGENT" }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) setMsg({ ok: false, text: data.error || "Unable to add member." });
    else {
      setMembers((prev) => [...prev, data.member]);
      setName("");
      setEmail("");
      setMsg({ ok: true, text: `Invited ${data.member.name} to ${orgName}! (Demo password: Password123!)` });
    }
  };

  const handleRemove = async (userId: string) => {
    if (!confirm("Remove this member from the agency workspace?")) return;
    const res = await fetch(`/api/team?userId=${encodeURIComponent(userId)}`, { method: "DELETE" });
    if (res.ok) setMembers((prev) => prev.filter((m) => m.id !== userId));
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h3 className="fw-8 mb-1">Agency Team — {orgName}</h3>
          <p className="small text-muted mb-0">
            Seat usage: <strong>{members.length} / {maxSeats}</strong> seats active on your plan.
          </p>
        </div>
      </div>

      {msg && (
        <div className={`alert small py-2 d-flex align-items-center gap-2 ${msg.ok ? "alert-success" : "alert-danger"}`}>
          {msg.ok && <CheckCircle2 size={15} />} {msg.text}
        </div>
      )}

      {canManage && (
        <form onSubmit={handleAdd} className="hl-card p-4">
          <h5 className="fw-7 mb-3 d-flex align-items-center gap-2">
            <UserPlus size={18} className="text-primary" /> Invite Agent Seat
          </h5>
          <div className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="form-label small fw-6">Agent Name *</label>
              <input className="form-control" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-6">Email *</label>
              <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-6">Role Title</label>
              <input className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="col-md-2">
              <button type="submit" disabled={loading} className="tf-btn primary border-0 w-100 py-2 fw-6">
                {loading ? "Adding..." : "Add Seat"}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="hl-card">
        <div className="table-responsive">
          <table className="table hl-table mb-0">
            <thead>
              <tr>
                <th>Member</th>
                <th>Role</th>
                <th>Email</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <img src={m.avatarUrl} alt={m.name} style={{ width: 42, height: 42, borderRadius: "50%", objectFit: "cover" }} />
                      <div>
                        <div className="fw-7 small">{m.name}</div>
                        <div className="text-muted" style={{ fontSize: 12 }}>{m.title}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="hl-badge hl-badge-info">{m.memberRole || m.role}</span></td>
                  <td className="small text-muted">{m.email}</td>
                  <td className="text-end">
                    {canManage && m.id !== currentUserId && (
                      <button type="button" onClick={() => handleRemove(m.id)} className="btn btn-sm btn-outline-danger rounded-circle p-2" aria-label="Remove member">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import type { User } from "@/types/domain";

const AVATARS = [
  "/images/agents/agent-1.jpg",
  "/images/agents/agent-2.jpg",
  "/images/agents/agent-3.jpg",
  "/images/agents/agent-4.jpg",
  "/images/avatar/avt-2.jpg",
  "/images/avatar/avt-5.jpg",
];

export function ProfileClient({ user }: { user: Omit<User, "passwordHash"> }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "");
  const [title, setTitle] = useState(user.title || "");
  const [bio, setBio] = useState(user.bio || "");
  const [licenseNumber, setLicenseNumber] = useState(user.licenseNumber || "");
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone,
        title,
        bio,
        licenseNumber,
        avatarUrl,
        ...(newPassword ? { currentPassword, newPassword } : {}),
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) setMsg({ ok: false, text: data.error || "Failed to update profile." });
    else {
      setCurrentPassword("");
      setNewPassword("");
      setMsg({ ok: true, text: data.message });
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSave} className="hl-card" style={{ maxWidth: 800 }}>
      <h4 className="fw-8 mb-4">Account Settings</h4>
      {msg && (
        <div className={`alert small py-2 d-flex align-items-center gap-2 ${msg.ok ? "alert-success" : "alert-danger"}`}>
          {msg.ok && <CheckCircle2 size={15} />} {msg.text}
        </div>
      )}

      <div className="d-flex flex-wrap align-items-center gap-4 mb-4 pb-4 border-bottom">
        <img src={avatarUrl} alt={name} style={{ width: 78, height: 78, borderRadius: "50%", objectFit: "cover" }} />
        <div>
          <div className="small fw-7 mb-2">Choose Avatar</div>
          <div className="d-flex flex-wrap gap-2">
            {AVATARS.map((url) => (
              <button
                key={url}
                type="button"
                onClick={() => setAvatarUrl(url)}
                className={`p-0 rounded-circle border-0 bg-transparent ${avatarUrl === url ? "ring" : "opacity-50"}`}
                style={{ outline: avatarUrl === url ? "3px solid var(--hl-primary)" : "none" }}
              >
                <img src={url} alt="Avatar choice" style={{ width: 38, height: 38, borderRadius: "50%", objectFit: "cover" }} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <label className="form-label small fw-6">Full Name</label>
          <input className="form-control" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-6">Phone</label>
          <input className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-6">Title / Role</label>
          <input className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-6">License Number</label>
          <input className="form-control" value={licenseNumber} onChange={(e) => setLicenseNumber(e.target.value)} />
        </div>
        <div className="col-12">
          <label className="form-label small fw-6">Bio</label>
          <textarea className="form-control" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>
      </div>

      <div className="border-top pt-4 mb-4">
        <h6 className="fw-7 mb-3">Change Password (Optional)</h6>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-6">Current Password</label>
            <input type="password" className="form-control" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-6">New Password (min 6 chars)</label>
            <input type="password" className="form-control" minLength={6} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
        </div>
      </div>

      <button type="submit" disabled={saving} className="tf-btn primary border-0 px-4 py-2 fw-6">
        {saving ? "Saving..." : "Save Profile Changes"}
      </button>
    </form>
  );
}

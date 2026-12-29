"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function ContactFormClient() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) setStatus({ ok: false, msg: data.error || "Unable to send message." });
    else {
      setStatus({ ok: true, msg: data.message });
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="hl-card p-4">
      <h4 className="fw-8 mb-3">Drop Us A Line</h4>
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label small fw-6">Full Name *</label>
          <input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-6">Email Address *</label>
          <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-6">Phone Number</label>
          <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-6">Subject *</label>
          <input className="form-control" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        </div>
        <div className="col-12">
          <label className="form-label small fw-6">Message *</label>
          <textarea className="form-control" rows={5} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        </div>
        <div className="col-12">
          <button type="submit" disabled={loading} className="tf-btn primary border-0 px-5 py-3 fw-6">
            {loading ? "Sending..." : "Send Message"}
          </button>
        </div>
      </div>
      {status && (
        <div className={`alert mt-3 mb-0 small d-flex align-items-center gap-2 ${status.ok ? "alert-success" : "alert-danger"}`}>
          {status.ok && <CheckCircle2 size={16} />} {status.msg}
        </div>
      )}
    </form>
  );
}

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, MessageSquare, Star, Video } from "lucide-react";
import type { Review } from "@/types/domain";

export function PropertyContactAndBooking({
  propertyId,
  agentName,
  agentPhone,
  agentEmail,
  agentAvatar,
  currentUserName,
  currentUserEmail,
}: {
  propertyId: string;
  agentName: string;
  agentPhone: string;
  agentEmail: string;
  agentAvatar: string;
  currentUserName?: string;
  currentUserEmail?: string;
}) {
  const [tab, setTab] = useState<"inquiry" | "tour">("inquiry");
  const [name, setName] = useState(currentUserName || "");
  const [email, setEmail] = useState(currentUserEmail || "");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("Hi, I'm interested in this property. Please share availability and disclosures.");
  const [tourType, setTourType] = useState<"IN_PERSON" | "VIDEO">("IN_PERSON");
  const [scheduledFor, setScheduledFor] = useState("2026-12-31T14:00");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          senderName: name,
          senderEmail: email,
          senderPhone: phone,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) setStatus({ ok: false, msg: data.error || "Could not send inquiry." });
      else setStatus({ ok: true, msg: "Inquiry sent! Check your dashboard inbox for replies." });
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          visitorName: name,
          visitorEmail: email,
          visitorPhone: phone,
          tourType,
          scheduledFor: new Date(scheduledFor).toISOString(),
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) setStatus({ ok: false, msg: data.error || "Could not schedule viewing." });
      else setStatus({ ok: true, msg: `Viewing requested (${tourType.replace("_", " ")}). The agent will confirm shortly.` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="hl-card" style={{ position: "sticky", top: 96 }}>
      <div className="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
        <img
          src={agentAvatar}
          alt={agentName}
          style={{ width: 58, height: 58, borderRadius: "50%", objectFit: "cover" }}
        />
        <div>
          <h6 className="fw-7 mb-0">{agentName}</h6>
          <div className="small text-muted">{agentPhone}</div>
          <div className="small text-primary">{agentEmail}</div>
        </div>
      </div>

      <div className="d-flex gap-2 mb-3">
        <button
          type="button"
          onClick={() => { setTab("inquiry"); setStatus(null); }}
          className={`btn btn-sm flex-fill rounded-pill fw-6 d-inline-flex align-items-center justify-content-center gap-1 ${
            tab === "inquiry" ? "btn-primary" : "btn-light border"
          }`}
        >
          <MessageSquare size={14} /> Inquiry
        </button>
        <button
          type="button"
          onClick={() => { setTab("tour"); setStatus(null); }}
          className={`btn btn-sm flex-fill rounded-pill fw-6 d-inline-flex align-items-center justify-content-center gap-1 ${
            tab === "tour" ? "btn-primary" : "btn-light border"
          }`}
        >
          <Calendar size={14} /> Schedule Viewing
        </button>
      </div>

      {tab === "inquiry" ? (
        <form onSubmit={handleInquiry} className="d-flex flex-column gap-3">
          <input className="form-control" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="form-control" required type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="form-control" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <textarea className="form-control" rows={4} required value={message} onChange={(e) => setMessage(e.target.value)} />
          <button type="submit" disabled={loading} className="tf-btn primary border-0 py-3 fw-6 w-100">
            {loading ? "Sending..." : "Send Inquiry"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleBooking} className="d-flex flex-column gap-3">
          <div className="d-flex gap-2">
            <button
              type="button"
              onClick={() => setTourType("IN_PERSON")}
              className={`btn btn-sm flex-fill rounded-3 py-2 fw-6 ${tourType === "IN_PERSON" ? "btn-outline-primary active" : "btn-light border"}`}
            >
              In-Person
            </button>
            <button
              type="button"
              onClick={() => setTourType("VIDEO")}
              className={`btn btn-sm flex-fill rounded-3 py-2 fw-6 d-inline-flex align-items-center justify-content-center gap-1 ${tourType === "VIDEO" ? "btn-outline-primary active" : "btn-light border"}`}
            >
              <Video size={14} /> Video Viewing
            </button>
          </div>
          <input className="form-control" required type="datetime-local" value={scheduledFor} onChange={(e) => setScheduledFor(e.target.value)} />
          <input className="form-control" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="form-control" required type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="form-control" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <textarea className="form-control" rows={2} placeholder="Any preferences or questions..." value={notes} onChange={(e) => setNotes(e.target.value)} />
          <button type="submit" disabled={loading} className="tf-btn primary border-0 py-3 fw-6 w-100">
            {loading ? "Scheduling..." : "Request Viewing"}
          </button>
        </form>
      )}

      {status && (
        <div className={`alert py-2 mt-3 mb-0 small d-flex align-items-center gap-2 ${status.ok ? "alert-success" : "alert-danger"}`}>
          {status.ok && <CheckCircle2 size={15} />} {status.msg}
        </div>
      )}
    </div>
  );
}

export function PropertyReviewsSection({
  propertyId,
  initialReviews,
}: {
  propertyId: string;
  initialReviews: Review[];
}) {
  const router = useRouter();
  const [reviews, setReviews] = useState(initialReviews);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ propertyId, rating, title, comment }),
    });
    setLoading(false);
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) {
      const data = await res.json();
      setReviews((prev) => [data.review, ...prev]);
      setTitle("");
      setComment("");
      setMsg("Review published! Thank you for sharing feedback.");
    }
  };

  return (
    <div className="hl-card">
      <h5 className="fw-7 mb-3">Guest Reviews ({reviews.length})</h5>
      <div className="d-flex flex-column gap-3 mb-4">
        {reviews.length === 0 ? (
          <div className="text-muted small">No reviews yet. Be the first to review this property!</div>
        ) : (
          reviews.map((rev) => (
            <div key={rev.id} className="border-bottom pb-3">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <div className="d-flex align-items-center gap-2">
                  <img
                    src={rev.authorAvatar}
                    alt={rev.authorName}
                    style={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }}
                  />
                  <div>
                    <div className="fw-7 small">{rev.authorName}</div>
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="d-flex gap-1 text-warning">
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} size={14} fill="currentColor" />
                  ))}
                </div>
              </div>
              <div className="fw-6 small mb-1">{rev.title}</div>
              <p className="small text-muted mb-0">{rev.comment}</p>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="bg-light p-3 rounded-3 d-flex flex-column gap-2">
        <div className="fw-7 small">Write a Review</div>
        <div className="d-flex align-items-center gap-2">
          <span className="small text-muted">Rating:</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              className="btn btn-sm p-0 border-0 text-warning"
            >
              <Star size={18} fill={n <= rating ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
        <input className="form-control form-control-sm" required placeholder="Short headline" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea className="form-control form-control-sm" required rows={3} placeholder="Share your experience viewing or living here..." value={comment} onChange={(e) => setComment(e.target.value)} />
        <button type="submit" disabled={loading} className="tf-btn primary border-0 py-2 px-4 align-self-start small fw-6">
          {loading ? "Posting..." : "Post Review"}
        </button>
        {msg && <div className="small text-success fw-6">{msg}</div>}
      </form>
    </div>
  );
}

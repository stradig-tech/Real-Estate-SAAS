"use client";

import React, { useState } from "react";
import type { TourBooking, TourStatus } from "@/types/domain";
import { formatDate } from "@/lib/format";

export function BookingsClient({
  initial,
  propertyTitles,
}: {
  initial: TourBooking[];
  propertyTitles: Record<string, string>;
}) {
  const [items, setItems] = useState(initial);

  const setStatus = async (id: string, status: TourStatus) => {
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) setItems((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  return (
    <div className="hl-card">
      <h4 className="fw-8 mb-1">Property Viewings ({items.length})</h4>
      <p className="small text-muted mb-4">Manage in-person and video property viewing appointments.</p>
      <div className="table-responsive">
        <table className="table hl-table mb-0">
          <thead>
            <tr>
              <th>Visitor</th>
              <th>Property</th>
              <th>Type</th>
              <th>Scheduled For</th>
              <th>Status</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((b) => (
              <tr key={b.id}>
                <td>
                  <div className="fw-7 small">{b.visitorName}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>{b.visitorEmail}</div>
                </td>
                <td className="small fw-6">{propertyTitles[b.propertyId] || "Property"}</td>
                <td><span className="hl-badge hl-badge-muted">{b.tourType.replace("_", " ")}</span></td>
                <td className="small">{formatDate(b.scheduledFor)}</td>
                <td>
                  <span className={`hl-badge ${b.status === "CONFIRMED" ? "hl-badge-success" : b.status === "CANCELED" ? "hl-badge-danger" : "hl-badge-warning"}`}>
                    {b.status}
                  </span>
                </td>
                <td className="text-end">
                  <div className="d-inline-flex gap-1">
                    {b.status !== "CONFIRMED" && (
                      <button type="button" onClick={() => setStatus(b.id, "CONFIRMED")} className="btn btn-sm btn-success rounded-pill px-3">
                        Confirm
                      </button>
                    )}
                    {b.status !== "CANCELED" && (
                      <button type="button" onClick={() => setStatus(b.id, "CANCELED")} className="btn btn-sm btn-outline-danger rounded-pill px-3">
                        Cancel
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

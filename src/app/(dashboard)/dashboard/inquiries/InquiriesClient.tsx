"use client";

import React, { useState } from "react";
import type { Inquiry, InquiryStatus } from "@/types/domain";

export function InquiriesClient({
  initial,
  propertyTitles,
}: {
  initial: Inquiry[];
  propertyTitles: Record<string, string>;
}) {
  const [items, setItems] = useState(initial);

  const updateStatus = async (id: string, status: InquiryStatus) => {
    const res = await fetch("/api/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
    }
  };

  return (
    <div className="hl-card">
      <h4 className="fw-8 mb-1">Leads & Inquiries CRM ({items.length})</h4>
      <p className="small text-muted mb-4">Track every buyer inquiry through your pipeline stages.</p>
      <div className="table-responsive">
        <table className="table hl-table mb-0">
          <thead>
            <tr>
              <th>Lead</th>
              <th>Property</th>
              <th>Message</th>
              <th>Pipeline Stage</th>
            </tr>
          </thead>
          <tbody>
            {items.map((inq) => (
              <tr key={inq.id}>
                <td>
                  <div className="fw-7 small">{inq.senderName}</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>{inq.senderEmail}</div>
                  {inq.senderPhone && <div className="text-muted" style={{ fontSize: 12 }}>{inq.senderPhone}</div>}
                </td>
                <td className="small fw-6">{propertyTitles[inq.propertyId] || "Property"}</td>
                <td className="small text-muted" style={{ maxWidth: 320 }}>{inq.message}</td>
                <td>
                  <select
                    className="form-select form-select-sm rounded-pill"
                    style={{ width: 170 }}
                    value={inq.status}
                    onChange={(e) => updateStatus(inq.id, e.target.value as InquiryStatus)}
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="QUALIFIED">Qualified</option>
                    <option value="TOUR_SCHEDULED">Viewing Scheduled</option>
                    <option value="CLOSED_WON">Closed Won</option>
                    <option value="CLOSED_LOST">Closed Lost</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

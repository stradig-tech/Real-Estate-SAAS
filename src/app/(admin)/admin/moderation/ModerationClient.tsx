"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Star, X } from "lucide-react";
import type { Property, PropertyStatus } from "@/types/domain";
import { formatPrice } from "@/lib/format";

export function ModerationClient({ initialProperties }: { initialProperties: Property[] }) {
  const [items, setItems] = useState(initialProperties);

  const updateProp = async (id: string, patch: { status?: PropertyStatus; isFeatured?: boolean }) => {
    const res = await fetch(`/api/properties/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = await res.json();
      setItems((prev) => prev.map((p) => (p.id === id ? data.property : p)));
    }
  };

  return (
    <div className="hl-card">
      <h4 className="fw-8 mb-1">Listing Moderation Queue</h4>
      <p className="small text-muted mb-4">Approve, reject, or promote listings to featured homepage placements.</p>
      <div className="table-responsive">
        <table className="table hl-table mb-0">
          <thead>
            <tr>
              <th>Property</th>
              <th>Price</th>
              <th>Status</th>
              <th>Featured</th>
              <th className="text-end">Moderation Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="d-flex align-items-center gap-3">
                    <img src={p.images[0]} alt={p.title} style={{ width: 64, height: 48, borderRadius: 8, objectFit: "cover" }} />
                    <div>
                      <Link href={`/properties/${p.slug}`} className="fw-7 small text-dark text-decoration-none">{p.title}</Link>
                      <div className="text-muted" style={{ fontSize: 12 }}>{p.address}</div>
                    </div>
                  </div>
                </td>
                <td className="fw-7">{formatPrice(p.price, p.currency, p.pricePeriod)}</td>
                <td>
                  <span className={`hl-badge ${p.status === "PUBLISHED" ? "hl-badge-success" : p.status === "PENDING_REVIEW" ? "hl-badge-warning" : p.status === "REJECTED" ? "hl-badge-danger" : "hl-badge-muted"}`}>
                    {p.status.replace("_", " ")}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    onClick={() => updateProp(p.id, { isFeatured: !p.isFeatured })}
                    className={`btn btn-sm rounded-pill ${p.isFeatured ? "btn-warning" : "btn-light border"}`}
                  >
                    <Star size={13} fill={p.isFeatured ? "currentColor" : "none"} className="me-1" />
                    {p.isFeatured ? "Featured" : "Standard"}
                  </button>
                </td>
                <td className="text-end">
                  <div className="d-inline-flex gap-1">
                    {p.status !== "PUBLISHED" && (
                      <button
                        type="button"
                        onClick={() => updateProp(p.id, { status: "PUBLISHED" })}
                        className="btn btn-sm btn-success rounded-pill px-3 d-inline-flex align-items-center gap-1"
                      >
                        <Check size={13} /> Approve
                      </button>
                    )}
                    {p.status !== "REJECTED" && (
                      <button
                        type="button"
                        onClick={() => updateProp(p.id, { status: "REJECTED" })}
                        className="btn btn-sm btn-outline-danger rounded-pill px-3 d-inline-flex align-items-center gap-1"
                      >
                        <X size={13} /> Reject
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

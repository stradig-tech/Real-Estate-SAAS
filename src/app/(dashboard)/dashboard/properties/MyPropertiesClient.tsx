"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, PlusCircle, Trash2 } from "lucide-react";
import type { Property } from "@/types/domain";
import { formatPrice } from "@/lib/format";

export function MyPropertiesClient({ initialProperties }: { initialProperties: Property[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialProperties);
  const [filter, setFilter] = useState("ALL");

  const visible = filter === "ALL" ? items : items.filter((p) => p.status === filter);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this property listing permanently?")) return;
    const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((p) => p.id !== id));
      router.refresh();
    }
  };

  return (
    <div className="hl-card">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h4 className="fw-8 mb-1">My Properties ({visible.length})</h4>
          <p className="small text-muted mb-0">Filter by lifecycle status or launch a new listing.</p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <select className="form-select form-select-sm rounded-pill" style={{ width: 170 }} value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="DRAFT">Draft</option>
            <option value="SOLD">Sold</option>
          </select>
          <Link href="/dashboard/properties/new" className="tf-btn primary px-3 py-2 text-decoration-none small fw-6 d-inline-flex align-items-center gap-1">
            <PlusCircle size={15} /> Add Property
          </Link>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table hl-table mb-0">
          <thead>
            <tr>
              <th>Property</th>
              <th>Purpose</th>
              <th>Price</th>
              <th>Status</th>
              <th>Gallery</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="d-flex align-items-center gap-3">
                    <img src={p.images[0]} alt={p.title} style={{ width: 72, height: 52, borderRadius: 8, objectFit: "cover" }} />
                    <div>
                      <div className="fw-7 small">{p.title}</div>
                      <div className="text-muted" style={{ fontSize: 12 }}>{p.address}</div>
                    </div>
                  </div>
                </td>
                <td><span className="hl-badge hl-badge-muted">{p.purpose.replace("_", " ")}</span></td>
                <td className="fw-7">{formatPrice(p.price, p.currency, p.pricePeriod)}</td>
                <td>
                  <span className={`hl-badge ${p.status === "PUBLISHED" ? "hl-badge-success" : p.status === "PENDING_REVIEW" ? "hl-badge-warning" : p.status === "REJECTED" ? "hl-badge-danger" : "hl-badge-muted"}`}>
                    {p.status.replace("_", " ")}
                  </span>
                </td>
                <td className="small text-muted">{p.galleryVariant}</td>
                <td className="text-end">
                  <div className="d-inline-flex gap-2">
                    <Link href={`/dashboard/properties/${p.id}/edit`} className="btn btn-sm btn-outline-secondary rounded-pill px-3 d-inline-flex align-items-center gap-1">
                      <Pencil size={13} /> Edit
                    </Link>
                    <Link href={`/properties/${p.slug}`} className="btn btn-sm btn-outline-primary rounded-pill px-3">View</Link>
                    <button type="button" onClick={() => handleDelete(p.id)} className="btn btn-sm btn-outline-danger rounded-circle p-2" aria-label="Delete listing">
                      <Trash2 size={14} />
                    </button>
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

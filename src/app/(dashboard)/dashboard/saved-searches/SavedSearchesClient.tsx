"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, Trash2 } from "lucide-react";
import type { SavedSearch } from "@/types/domain";

export function SavedSearchesClient({ initial }: { initial: SavedSearch[] }) {
  const [items, setItems] = useState(initial);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/saved-searches?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) setItems((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="hl-card">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h4 className="fw-8 mb-1">Saved Searches & Alerts</h4>
          <p className="small text-muted mb-0">Implements the missing <code>save-search.html</code> dashboard feature.</p>
        </div>
        <Link href="/properties" className="btn btn-outline-primary rounded-pill px-3 btn-sm fw-6">
          + New Search
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-5 text-muted">No saved searches yet. Click &ldquo;Save Search Alert&rdquo; on the Properties page.</div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {items.map((ss) => {
            const qs = new URLSearchParams(
              Object.entries(ss.filters).filter(([, v]) => Boolean(v))
            ).toString();
            return (
              <div key={ss.id} className="border rounded-3 p-3 d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div className="hl-kpi-icon" style={{ width: 44, height: 44 }}>
                    <Bell size={18} />
                  </div>
                  <div>
                    <div className="fw-7">{ss.name}</div>
                    <div className="small text-muted">
                      Alert frequency: <span className="hl-badge hl-badge-info">{ss.alertFrequency}</span>
                    </div>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <Link href={`/properties?${qs}`} className="btn btn-sm btn-primary rounded-pill px-3">
                    Run Search
                  </Link>
                  <button type="button" onClick={() => handleDelete(ss.id)} className="btn btn-sm btn-outline-danger rounded-circle p-2" aria-label="Delete saved search">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

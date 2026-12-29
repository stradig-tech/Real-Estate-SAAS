"use client";

import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import type { Organization } from "@/types/domain";

export function UsersAdminClient({
  initialOrgs,
  planNames,
}: {
  initialOrgs: Organization[];
  planNames: Record<string, string>;
}) {
  const [orgs, setOrgs] = useState(initialOrgs);

  const patchOrg = async (id: string, patch: Partial<Organization>) => {
    const res = await fetch("/api/admin/organizations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrgs((prev) => prev.map((o) => (o.id === id ? data.organization : o)));
    }
  };

  return (
    <div className="hl-card">
      <h4 className="fw-8 mb-1">Agencies & Verification</h4>
      <p className="small text-muted mb-4">
        Grant Verified Brokerage badges, toggle auto-publish permissions, and manage featured boost credit balances.
      </p>
      <div className="table-responsive">
        <table className="table hl-table mb-0">
          <thead>
            <tr>
              <th>Organization</th>
              <th>Plan</th>
              <th>Verified Badge</th>
              <th>Auto-Publish</th>
              <th>Featured Credits</th>
            </tr>
          </thead>
          <tbody>
            {orgs.map((org) => (
              <tr key={org.id}>
                <td>
                  <div className="fw-7 small d-flex align-items-center gap-1">
                    {org.name}
                    {org.isVerified && <ShieldCheck size={14} className="text-primary" />}
                  </div>
                  <div className="text-muted" style={{ fontSize: 12 }}>{org.email}</div>
                </td>
                <td><span className="hl-badge hl-badge-primary">{planNames[org.planId] || org.planId}</span></td>
                <td>
                  <div className="form-check form-switch mb-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={org.isVerified}
                      onChange={(e) => patchOrg(org.id, { isVerified: e.target.checked })}
                    />
                  </div>
                </td>
                <td>
                  <div className="form-check form-switch mb-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={org.autoApprove}
                      onChange={(e) => patchOrg(org.id, { autoApprove: e.target.checked })}
                    />
                  </div>
                </td>
                <td>
                  <div className="d-inline-flex align-items-center gap-2">
                    <strong>{org.featuredCredits}</strong>
                    <button
                      type="button"
                      onClick={() => patchOrg(org.id, { featuredCredits: org.featuredCredits + 5 })}
                      className="btn btn-sm btn-outline-primary rounded-pill py-0 px-2"
                    >
                      +5 Credits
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

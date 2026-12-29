"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { SubscriptionPlan } from "@/types/domain";

export function PlansAdminClient({ initialPlans }: { initialPlans: SubscriptionPlan[] }) {
  const [plans, setPlans] = useState(initialPlans);
  const [msg, setMsg] = useState<string | null>(null);

  const updateLocal = (id: string, field: keyof SubscriptionPlan, value: number | boolean) => {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const savePlan = async (plan: SubscriptionPlan) => {
    setMsg(null);
    const res = await fetch("/api/admin/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(plan),
    });
    if (res.ok) setMsg(`Saved "${plan.name}" pricing & quotas! /pricing is now live-updated.`);
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h4 className="fw-8 mb-1">SaaS Subscription Plans & Quotas</h4>
        <p className="small text-muted mb-0">Changes immediately reflect on the public <code>/pricing</code> page and quota enforcement middleware.</p>
      </div>
      {msg && <div className="alert alert-success small d-flex align-items-center gap-2"><CheckCircle2 size={15} /> {msg}</div>}
      <div className="row g-4">
        {plans.map((plan) => (
          <div key={plan.id} className="col-lg-6">
            <div className="hl-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-8 mb-0">{plan.name}</h5>
                <div className="form-check form-switch">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    checked={plan.isPopular}
                    onChange={(e) => updateLocal(plan.id, "isPopular", e.target.checked)}
                    id={`pop-${plan.id}`}
                  />
                  <label className="form-check-label small" htmlFor={`pop-${plan.id}`}>Highlight Popular</label>
                </div>
              </div>
              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="form-label small fw-6">Monthly ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={Math.round(plan.priceMonthlyCents / 100)}
                    onChange={(e) => updateLocal(plan.id, "priceMonthlyCents", Number(e.target.value) * 100)}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small fw-6">Yearly ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={Math.round(plan.priceYearlyCents / 100)}
                    onChange={(e) => updateLocal(plan.id, "priceYearlyCents", Number(e.target.value) * 100)}
                  />
                </div>
                <div className="col-4">
                  <label className="form-label small fw-6">Max Listings</label>
                  <input
                    type="number"
                    className="form-control"
                    value={plan.maxActiveListings}
                    onChange={(e) => updateLocal(plan.id, "maxActiveListings", Number(e.target.value))}
                  />
                </div>
                <div className="col-4">
                  <label className="form-label small fw-6">Featured</label>
                  <input
                    type="number"
                    className="form-control"
                    value={plan.maxFeaturedListings}
                    onChange={(e) => updateLocal(plan.id, "maxFeaturedListings", Number(e.target.value))}
                  />
                </div>
                <div className="col-4">
                  <label className="form-label small fw-6">Team Seats</label>
                  <input
                    type="number"
                    className="form-control"
                    value={plan.maxTeamSeats}
                    onChange={(e) => updateLocal(plan.id, "maxTeamSeats", Number(e.target.value))}
                  />
                </div>
              </div>
              <button type="button" onClick={() => savePlan(plan)} className="tf-btn primary border-0 px-4 py-2 small fw-6">
                Save Plan Settings
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

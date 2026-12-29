"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import type { SubscriptionPlan } from "@/types/domain";
import { formatPrice } from "@/lib/format";

export function PricingClient({
  plans,
  activePlanId,
}: {
  plans: SubscriptionPlan[];
  activePlanId?: string;
}) {
  const router = useRouter();
  const [interval, setInterval] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubscribe = async (planId: string) => {
    setLoadingId(planId);
    setFeedback(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, interval }),
      });
      if (res.status === 401) {
        router.push("/login?next=/pricing");
        return;
      }
      const data = await res.json();
      if (!res.ok) setFeedback({ ok: false, msg: data.error || "Unable to activate plan." });
      else {
        setFeedback({ ok: true, msg: data.message });
        router.refresh();
      }
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-center mb-5">
        <div className="bg-light border rounded-pill p-1 d-inline-flex gap-1">
          <button
            type="button"
            onClick={() => setInterval("MONTHLY")}
            className={`btn btn-sm rounded-pill px-4 fw-6 ${interval === "MONTHLY" ? "btn-primary" : "btn-light border-0"}`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setInterval("YEARLY")}
            className={`btn btn-sm rounded-pill px-4 fw-6 ${interval === "YEARLY" ? "btn-primary" : "btn-light border-0"}`}
          >
            Annual Billing <span className="badge bg-success ms-1">Save 20%</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`alert ${feedback.ok ? "alert-success" : "alert-danger"} text-center mb-4`}>
          {feedback.msg}
        </div>
      )}

      <div className="row g-4">
        {plans.map((plan) => {
          const price =
            interval === "YEARLY"
              ? Math.round(plan.priceYearlyCents / 1200)
              : Math.round(plan.priceMonthlyCents / 100);
          const isCurrent = activePlanId === plan.id;

          return (
            <div key={plan.id} className="col-xl-3 col-md-6">
              <div
                className={`hl-card h-100 d-flex flex-column p-4 position-relative ${
                  plan.isPopular ? "border-primary shadow" : ""
                }`}
                style={plan.isPopular ? { borderWidth: 2 } : undefined}
              >
                {plan.isPopular && (
                  <span
                    className="hl-badge hl-badge-primary position-absolute top-0 end-0 m-3 d-inline-flex align-items-center gap-1"
                  >
                    <Sparkles size={12} /> Most Popular
                  </span>
                )}
                <div className="mb-3">
                  <h5 className="fw-8 mb-1">{plan.name}</h5>
                  <p className="small text-muted mb-0">{plan.description}</p>
                </div>

                <div className="mb-4 pb-3 border-bottom">
                  <div className="d-flex align-items-end gap-1">
                    <span className="display-5 fw-8 text-dark">{formatPrice(price)}</span>
                    <span className="text-muted small pb-2">/ month</span>
                  </div>
                  {interval === "YEARLY" && (
                    <div className="small text-success fw-6">
                      Billed {formatPrice(plan.priceYearlyCents / 100)} annually
                    </div>
                  )}
                </div>

                <ul className="list-unstyled d-flex flex-column gap-2 small mb-4 flex-grow-1">
                  {plan.featuresList.map((feat) => (
                    <li key={feat} className="d-flex align-items-start gap-2">
                      <Check size={16} className="text-primary flex-shrink-0 mt-1" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={loadingId === plan.id || isCurrent}
                  onClick={() => handleSubscribe(plan.id)}
                  className={`w-100 py-3 fw-6 border-0 ${
                    isCurrent
                      ? "btn btn-success rounded-pill"
                      : plan.isPopular
                      ? "tf-btn primary"
                      : "btn btn-outline-primary rounded-pill"
                  }`}
                >
                  {isCurrent
                    ? "Current Active Plan"
                    : loadingId === plan.id
                    ? "Processing..."
                    : `Choose ${plan.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

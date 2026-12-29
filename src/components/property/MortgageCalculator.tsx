"use client";

import React, { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import { calculateMortgage, formatPrice } from "@/lib/format";

export function MortgageCalculator({ defaultPrice }: { defaultPrice: number }) {
  const [homePrice, setHomePrice] = useState(defaultPrice);
  const [downPayment, setDownPayment] = useState(Math.round(defaultPrice * 0.2));
  const [interestRate, setInterestRate] = useState(6.25);
  const [loanYears, setLoanYears] = useState(30);
  const [annualTax, setAnnualTax] = useState(Math.round(defaultPrice * 0.011));

  const result = useMemo(
    () => calculateMortgage({ homePrice, downPayment, interestRate, loanYears, annualPropertyTax: annualTax }),
    [homePrice, downPayment, interestRate, loanYears, annualTax]
  );

  return (
    <div className="hl-card">
      <h5 className="fw-7 mb-3 d-flex align-items-center gap-2">
        <Calculator size={20} className="text-primary" /> Mortgage & Loan Calculator
      </h5>
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label small fw-6">Total Price ($)</label>
          <input
            type="number"
            className="form-control"
            value={homePrice}
            onChange={(e) => setHomePrice(Number(e.target.value) || 0)}
          />
        </div>
        <div className="col-md-6">
          <label className="form-label small fw-6">Down Payment ($)</label>
          <input
            type="number"
            className="form-control"
            value={downPayment}
            onChange={(e) => setDownPayment(Number(e.target.value) || 0)}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-6">Interest Rate (%)</label>
          <input
            type="number"
            step="0.05"
            className="form-control"
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
          />
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-6">Term (Years)</label>
          <select
            className="form-select"
            value={loanYears}
            onChange={(e) => setLoanYears(Number(e.target.value))}
          >
            <option value={15}>15 Years</option>
            <option value={20}>20 Years</option>
            <option value={30}>30 Years</option>
          </select>
        </div>
        <div className="col-md-4">
          <label className="form-label small fw-6">Property Tax / yr ($)</label>
          <input
            type="number"
            className="form-control"
            value={annualTax}
            onChange={(e) => setAnnualTax(Number(e.target.value) || 0)}
          />
        </div>
      </div>

      <div className="mt-4 p-3 rounded-3 d-flex flex-wrap align-items-center justify-content-between gap-3" style={{ background: "var(--hl-primary-soft)" }}>
        <div>
          <div className="small text-muted fw-6">Estimated Monthly Payment</div>
          <div className="h3 fw-8 text-primary mb-0">{formatPrice(Math.round(result.totalMonthly))}/mo</div>
        </div>
        <div className="d-flex gap-4 small">
          <div>
            <div className="text-muted">Principal & Interest</div>
            <div className="fw-7 text-dark">{formatPrice(Math.round(result.principalAndInterest))}</div>
          </div>
          <div>
            <div className="text-muted">Est. Tax / mo</div>
            <div className="fw-7 text-dark">{formatPrice(Math.round(result.monthlyTax))}</div>
          </div>
          <div>
            <div className="text-muted">Loan Amount</div>
            <div className="fw-7 text-dark">{formatPrice(Math.round(result.loanAmount))}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

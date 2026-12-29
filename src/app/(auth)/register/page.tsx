"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"BUYER_RENTER" | "AGENT" | "AGENCY_OWNER">("AGENT");
  const [organizationName, setOrganizationName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [brandLogo, setBrandLogo] = useState("/images/logo/logo@2x.png");
  const [brandName, setBrandName] = useState("Homelengo");

  useEffect(() => {
    fetch("/api/cms")
      .then((r) => r.json())
      .then((d) => {
        const t = d?.published?.themeTokens;
        if (t?.logoDarkUrl) setBrandLogo(t.logoDarkUrl);
        if (t?.brandName) setBrandName(t.brandName);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role, organizationName }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) setError(data.error || "Registration failed.");
    else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center bg-primary-new py-5">
      <div className="container">
        <div className="row g-0 rounded-4 overflow-hidden shadow-lg bg-white mx-auto" style={{ maxWidth: 960 }}>
          <div className="col-lg-5 d-none d-lg-block">
            <img src="/images/banner/banner-account2.jpg" alt="Join Homelengo" className="w-100 h-100" style={{ objectFit: "cover" }} />
          </div>
          <div className="col-lg-7 p-4 p-md-5">
            <Link href="/" className="d-inline-block mb-4">
              <img src={brandLogo} alt={brandName} style={{ height: 38, width: "auto" }} />
            </Link>
            <h2 className="fw-8 mb-1">Create Your Account</h2>
            <p className="small text-muted mb-4">
              Already have an account? <Link href="/login" className="text-primary fw-6">Sign in</Link>
            </p>

            {error && <div className="alert alert-danger small py-2">{error}</div>}

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-6">Account Type</label>
                <div className="row g-2">
                  {[
                    { id: "BUYER_RENTER", label: "Buyer / Renter" },
                    { id: "AGENT", label: "Solo Agent" },
                    { id: "AGENCY_OWNER", label: "Agency / Brokerage" },
                  ].map((opt) => (
                    <div key={opt.id} className="col-12 col-sm-4">
                      <button
                        type="button"
                        onClick={() => setRole(opt.id as typeof role)}
                        className={`btn btn-sm w-100 rounded-pill py-2 fw-6 ${role === opt.id ? "btn-primary" : "btn-light border"}`}
                      >
                        {opt.label}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="form-label small fw-6">Full Name</label>
                <input className="form-control" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>

              {(role === "AGENT" || role === "AGENCY_OWNER") && (
                <div>
                  <label className="form-label small fw-6">Agency / Workspace Name</label>
                  <input className="form-control" placeholder="e.g. Harbor Crest Realty" value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} />
                </div>
              )}

              <div>
                <label className="form-label small fw-6">Email Address</label>
                <input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>

              <div>
                <label className="form-label small fw-6">Password (min 6 chars)</label>
                <input type="password" className="form-control" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>

              <button type="submit" disabled={loading} className="tf-btn primary border-0 py-3 fw-6 w-100 mt-1">
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

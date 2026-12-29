"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";

const DEMO_ACCOUNTS = [
  { label: "Super Admin (CMS)", email: "admin@homelengo.com", role: "SUPER_ADMIN", dest: "/admin/cms" },
  { label: "Agency Owner", email: "agency@homelengo.com", role: "AGENCY_OWNER", dest: "/dashboard" },
  { label: "Buyer / Renter", email: "buyer@homelengo.com", role: "BUYER_RENTER", dest: "/dashboard" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@homelengo.com");
  const [password, setPassword] = useState("Password123!");
  const [showPass, setShowPass] = useState(false);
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

  const performLogin = async (loginEmail: string, loginPass: string, dest = "/dashboard") => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push(dest);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center bg-primary-new py-5">
      <div className="container">
        <div className="row g-0 rounded-4 overflow-hidden shadow-lg bg-white mx-auto" style={{ maxWidth: 960 }}>
          <div className="col-lg-5 d-none d-lg-block position-relative">
            <img
              src="/images/banner/banner-account1.jpg"
              alt="Homelengo residence"
              className="w-100 h-100"
              style={{ objectFit: "cover" }}
            />
            <div
              className="position-absolute bottom-0 start-0 end-0 p-4 text-white"
              style={{ background: "linear-gradient(180deg, transparent 0%, rgba(15,23,42,0.88) 100%)" }}
            >
              <h4 className="fw-8 text-white mb-1">Welcome Back</h4>
              <p className="small text-white-50 mb-0">
                Manage listings, close leads, schedule viewings, and configure your live site from one SaaS workspace.
              </p>
            </div>
          </div>

          <div className="col-lg-7 p-4 p-md-5">
            <Link href="/" className="d-inline-block mb-4">
              <img src={brandLogo} alt={brandName} style={{ height: 38, width: "auto" }} />
            </Link>
            <h2 className="fw-8 mb-1">Sign In</h2>
            <p className="small text-muted mb-4">
              New to Homelengo? <Link href="/register" className="text-primary fw-6">Create an account</Link>
            </p>

            {error && <div className="alert alert-danger small py-2">{error}</div>}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                performLogin(email, password);
              }}
              className="d-flex flex-column gap-3 mb-4"
            >
              <div>
                <label className="form-label small fw-6">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text bg-light"><Mail size={16} /></span>
                  <input
                    type="email"
                    required
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="form-label small fw-6">Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-light"><Lock size={16} /></span>
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="tf-btn primary border-0 py-3 fw-6 w-100 mt-1">
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="border-top pt-3">
              <div className="small fw-7 text-muted mb-2 d-flex align-items-center gap-1">
                <ShieldCheck size={14} className="text-primary" /> One-Click Demo Accounts (Password: <code>Password123!</code>)
              </div>
              <div className="d-flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword("Password123!");
                      performLogin(acc.email, "Password123!", acc.dest);
                    }}
                    className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-6"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

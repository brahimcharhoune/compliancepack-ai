"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "../auth.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      localStorage.setItem("cp_token", data.token);
      localStorage.setItem("cp_user", JSON.stringify(data.user));
      router.push("/dashboard");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      {/* Left panel */}
      <div className={styles.leftPanel}>
        <Link href="/" className={styles.panelLogo}>
          <div className={styles.panelLogoIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L3 7l9 5 9-5-9-5zM3 12l9 5 9-5M3 17l9 5 9-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span>CompliancePack AI</span>
        </Link>

        <div className={styles.panelContent}>
          <h2 className={styles.panelTitle}>
            Close enterprise deals
            <br />with confidence.
          </h2>
          <p className={styles.panelSubtitle}>
            Generate SOC 2 / ISO 27001 evidence packs in 48 hours — not 3 months.
          </p>

          <div className={styles.panelStats}>
            {[
              { num: "48hrs", label: "Average turnaround" },
              { num: "97%", label: "Customer satisfaction" },
              { num: "10x", label: "Faster than manual" },
            ].map((stat) => (
              <div key={stat.num} className={styles.panelStat}>
                <span className={styles.panelStatNum}>{stat.num}</span>
                <span className={styles.panelStatLabel}>{stat.label}</span>
              </div>
            ))}
          </div>

          <div className={styles.panelTestimonial}>
            <p className={styles.panelQuote}>
              "We closed a $200K enterprise deal 3 days after using CompliancePack AI."
            </p>
            <div className={styles.panelAuthor}>
              <div className={styles.panelAvatar}>SC</div>
              <div>
                <div className={styles.panelAuthorName}>Sarah Chen</div>
                <div className={styles.panelAuthorRole}>CTO, DataLayer Inc.</div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.panelBadges}>
          <span className="trust-badge">SOC 2 Ready</span>
          <span className="trust-badge">GDPR Compliant</span>
          <span className="trust-badge">Encrypted</span>
        </div>
      </div>

      {/* Right panel - Form */}
      <div className={styles.rightPanel}>
        <div className={styles.formContainer}>
          <div className={styles.formHeader}>
            <h1 className={styles.formTitle}>Welcome back</h1>
            <p className={styles.formSubtitle}>
              Sign in to access your compliance dashboard
            </p>
          </div>

          {error && (
            <div className="alert alert-error">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email address</label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="you@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <input
                id="password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: "100%", justifyContent: "center", height: "48px" }}
              id="login-submit-btn"
            >
              {loading ? (
                <>
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="30 60"/></svg>
                  Signing in...
                </>
              ) : (
                "Sign in to dashboard →"
              )}
            </button>
          </form>

          <div className="divider-text" style={{margin: "var(--space-4) 0"}}>or</div>

          <button
            className="btn btn-secondary"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={() => {
              setForm({ email: "demo@compliancepack.ai", password: "demo1234" });
            }}
            id="demo-account-btn"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="10 17 15 12 10 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="15" y1="12" x2="3" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            Use demo account
          </button>

          <p className={styles.formFooter}>
            Don&apos;t have an account?{" "}
            <Link href="/signup" className={styles.formLink}>
              Start free trial →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

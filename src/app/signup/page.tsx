"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "../auth.module.css";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Signup failed");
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
            Your SOC 2 pack,
            <br />ready in 48 hours.
          </h2>
          <p className={styles.panelSubtitle}>
            Upload your evidence. Our AI classifies, analyzes, and generates a professional audit-ready pack — so you can close enterprise deals faster.
          </p>

          <div className={styles.panelStats}>
            {[
              { num: "500+", label: "Startups served" },
              { num: "48hrs", label: "Avg. delivery time" },
              { num: "$0", label: "Setup cost" },
            ].map((stat) => (
              <div key={stat.num} className={styles.panelStat}>
                <span className={styles.panelStatNum}>{stat.num}</span>
                <span className={styles.panelStatLabel}>{stat.label}</span>
              </div>
            ))}
          </div>

          <div className={styles.panelTestimonial}>
            <p className={styles.panelQuote}>
              "CompliancePack AI turned 3 months of compliance work into 48 hours. Worth every penny for any startup trying to land enterprise customers."
            </p>
            <div className={styles.panelAuthor}>
              <div className={styles.panelAvatar}>PP</div>
              <div>
                <div className={styles.panelAuthorName}>Priya Patel</div>
                <div className={styles.panelAuthorRole}>CEO, CloudSync</div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.panelBadges}>
          <span className="trust-badge">No credit card required</span>
          <span className="trust-badge">Cancel anytime</span>
        </div>
      </div>

      {/* Right panel - Form */}
      <div className={styles.rightPanel}>
        <div className={styles.formContainer}>
          <div className={styles.formHeader}>
            <h1 className={styles.formTitle}>Get started free</h1>
            <p className={styles.formSubtitle}>
              Create your account and start generating compliance packs
            </p>
          </div>

          {error && (
            <div className="alert alert-error">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div style={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)"}}>
              <div className="form-group">
                <label htmlFor="name" className="form-label">Full name</label>
                <input
                  id="name"
                  type="text"
                  className="form-input"
                  placeholder="Jane Smith"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="company" className="form-label">Company name</label>
                <input
                  id="company"
                  type="text"
                  className="form-input"
                  placeholder="Acme Corp"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="signup-email" className="form-label">Work email</label>
              <input
                id="signup-email"
                type="email"
                className="form-input"
                placeholder="jane@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signup-password" className="form-label">Password</label>
              <input
                id="signup-password"
                type="password"
                className="form-input"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={8}
              />
              <span className="form-hint">At least 8 characters</span>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: "100%", justifyContent: "center", height: "48px" }}
              id="signup-submit-btn"
            >
              {loading ? (
                <>
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="30 60"/></svg>
                  Creating account...
                </>
              ) : (
                "Create free account →"
              )}
            </button>
          </form>

          <p className={styles.formFooter} style={{fontSize: "var(--text-xs)", color: "var(--color-text-muted)"}}>
            By signing up you agree to our{" "}
            <Link href="/terms" className={styles.formLink}>Terms</Link> and{" "}
            <Link href="/privacy" className={styles.formLink}>Privacy Policy</Link>.
          </p>

          <p className={styles.formFooter}>
            Already have an account?{" "}
            <Link href="/login" className={styles.formLink}>Sign in →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.grid}>
          {/* Brand */}
          <div className={styles.brand}>
            <div className={styles.logo}>
              <div className={styles.logoIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 2L3 7l9 5 9-5-9-5zM3 12l9 5 9-5M3 17l9 5 9-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <span>CompliancePack AI</span>
            </div>
            <p className={styles.tagline}>
              Emergency SOC 2 / ISO 27001 readiness generator for closing enterprise deals.
            </p>
            <div className={styles.trustBadges}>
              <span className="trust-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                SOC 2 Ready
              </span>
              <span className="trust-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                Encrypted
              </span>
              <span className="trust-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                GDPR Ready
              </span>
            </div>
          </div>

          {/* Product */}
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Product</h4>
            <Link href="/#features" className={styles.colLink}>Features</Link>
            <Link href="/pricing" className={styles.colLink}>Pricing</Link>
            <Link href="/signup" className={styles.colLink}>Start Free Trial</Link>
            <Link href="/dashboard" className={styles.colLink}>Dashboard</Link>
          </div>

          {/* Framework */}
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Compliance</h4>
            <Link href="/#soc2" className={styles.colLink}>SOC 2 Type II</Link>
            <Link href="/#iso" className={styles.colLink}>ISO 27001</Link>
            <Link href="/#gdpr" className={styles.colLink}>GDPR Readiness</Link>
            <Link href="/#controls" className={styles.colLink}>Control Mapping</Link>
          </div>

          {/* Legal */}
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Legal & Trust</h4>
            <Link href="/security" className={styles.colLink}>Security</Link>
            <Link href="/privacy" className={styles.colLink}>Privacy Policy</Link>
            <Link href="/terms" className={styles.colLink}>Terms of Service</Link>
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.copyright}>
            © {new Date().getFullYear()} CompliancePack AI. All rights reserved.
          </p>
          <p className={styles.disclaimer}>
            CompliancePack AI provides readiness tools and does not guarantee SOC 2 or ISO 27001 certification. Formal certification requires an accredited third-party auditor.
          </p>
        </div>
      </div>
    </footer>
  );
}

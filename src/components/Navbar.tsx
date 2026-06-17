"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className={styles.nav}>
      <div className={`container ${styles.inner}`}>
        {/* Logo */}
        <Link href="/" className={styles.logo}>
          <div className={styles.logoIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2L3 7l9 5 9-5-9-5zM3 12l9 5 9-5M3 17l9 5 9-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className={styles.logoText}>CompliancePack</span>
          <span className={styles.logoAi}>AI</span>
        </Link>

        {/* Desktop nav links */}
        <div className={`${styles.links} hide-mobile`}>
          <Link href="/pricing" className={styles.navLink}>
            Pricing
          </Link>
          <Link href="/security" className={styles.navLink}>
            Security
          </Link>
          <a href="#features" className={styles.navLink}>
            Features
          </a>
        </div>

        {/* Desktop CTA */}
        <div className={`${styles.actions} hide-mobile`}>
          <Link href="/login" className="btn btn-secondary btn-sm">
            Sign in
          </Link>
          <Link href="/signup" className="btn btn-primary btn-sm">
            Start free →
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className={styles.hamburger}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <span className={mobileOpen ? styles.open : ""} />
          <span className={mobileOpen ? styles.open : ""} />
          <span className={mobileOpen ? styles.open : ""} />
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className={styles.mobileMenu}>
          <Link href="/pricing" className={styles.mobileLink} onClick={() => setMobileOpen(false)}>Pricing</Link>
          <Link href="/security" className={styles.mobileLink} onClick={() => setMobileOpen(false)}>Security</Link>
          <Link href="/login" className={styles.mobileLink} onClick={() => setMobileOpen(false)}>Sign in</Link>
          <Link href="/signup" className={`btn btn-primary ${styles.mobileBtn}`} onClick={() => setMobileOpen(false)}>
            Start free trial
          </Link>
        </div>
      )}
    </nav>
  );
}

"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "./page.module.css";

const FEATURES = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <polyline points="17 8 12 3 7 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    title: "Upload Any Evidence",
    desc: "PDFs, screenshots, policies, logs — drag & drop or connect Google Drive. We accept all common formats.",
    color: "blue",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
        <path d="M12 8v4l3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    title: "AI Classification in Minutes",
    desc: "Gemini AI analyzes your documents, classifies them into SOC 2 control categories, and detects compliance gaps automatically.",
    color: "purple",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
        <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    title: "Audit-Ready PDF Report",
    desc: "Generate a professional SOC 2 evidence pack with executive summary, control mapping, and gap analysis — ready for auditors.",
    color: "green",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: "Live Gap Detection",
    desc: "Know exactly which SOC 2 controls lack evidence. Our dashboard shows real-time coverage across all Trust Service Criteria.",
    color: "orange",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: "Enterprise Security",
    desc: "HTTPS only, encrypted storage, no model training on your data. Built for companies that handle sensitive security information.",
    color: "red",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <polyline points="16 6 12 2 8 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="12" y1="2" x2="12" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    title: "ZIP Export",
    desc: "Download a structured, organized folder of all your classified evidence — perfectly organized for auditor review.",
    color: "teal",
  },
];

const STEPS = [
  { num: "01", title: "Upload your files", desc: "Drag & drop your security policies, logs, screenshots, and infrastructure docs. We accept PDF, PNG, DOCX, and more." },
  { num: "02", title: "AI analyzes & classifies", desc: "Gemini AI reads every document, maps it to SOC 2 controls, identifies gaps, and scores your readiness — in minutes." },
  { num: "03", title: "Download your pack", desc: "Get a professional PDF report + organized ZIP folder, ready to hand to your enterprise prospect or auditor." },
];

const TESTIMONIALS = [
  {
    quote: "We closed a $200K enterprise deal in 3 days after using CompliancePack AI to generate our SOC 2 evidence pack. It would have taken our team 3 weeks to do this manually.",
    name: "Sarah Chen",
    role: "CTO, DataLayer Inc.",
    avatar: "SC",
  },
  {
    quote: "The AI classification is incredibly accurate. It caught gaps in our access control evidence that we didn't even know existed. Our auditor was impressed.",
    name: "Marcus Johnson",
    role: "Head of Security, Finvault",
    avatar: "MJ",
  },
  {
    quote: "CompliancePack AI turned 3 months of compliance work into 48 hours. Worth every penny for any startup trying to land enterprise customers.",
    name: "Priya Patel",
    role: "CEO, CloudSync",
    avatar: "PP",
  },
];

const SOC2_CONTROLS = [
  { id: "CC6.1", name: "Logical Access Controls", status: "covered" },
  { id: "CC6.6", name: "Unauthorized Access Prevention", status: "covered" },
  { id: "CC7.1", name: "Vulnerability Detection", status: "partial" },
  { id: "CC7.2", name: "Security Event Monitoring", status: "covered" },
  { id: "CC8.1", name: "Change Management", status: "missing" },
  { id: "A1.1", name: "Availability Commitments", status: "missing" },
];

export default function HomePage() {
  return (
    <div className={styles.page}>
      <Navbar />

      {/* ── HERO ── */}
      <section className={`${styles.hero} hero-gradient`}>
        <div className="container">
          <div className={styles.heroContent}>
            <div className={`${styles.heroBadge} animate-fade-in-up`}>
              <span className="badge badge-blue">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                Powered by Google Gemini AI
              </span>
            </div>

            <h1 className={`${styles.heroTitle} animate-fade-in-up animate-delay-100`}>
              Close Your Enterprise Deal
              <br />
              <span className="text-gradient">in 48 Hours</span>
            </h1>

            <p className={`${styles.heroSubtitle} animate-fade-in-up animate-delay-200`}>
              Turn scattered security files into a professional, audit-ready
              <strong> SOC 2 / ISO 27001</strong> compliance pack.
              AI-powered. Built for startups closing enterprise deals.
            </p>

            <div className={`${styles.heroCta} animate-fade-in-up animate-delay-300`}>
              <Link href="/signup" className="btn btn-primary btn-lg">
                Generate my compliance pack →
              </Link>
              <Link href="/pricing" className="btn btn-secondary btn-lg">
                View pricing
              </Link>
            </div>

            <div className={`${styles.heroTrust} animate-fade-in-up animate-delay-400`}>
              <span className="trust-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                SOC 2 Type II Ready
              </span>
              <span className="trust-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                AES-256 Encrypted
              </span>
              <span className="trust-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                GDPR Compliant
              </span>
              <span className="trust-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><polyline points="12 6 12 12 16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                48-Hour Turnaround
              </span>
            </div>
          </div>

          {/* Hero Dashboard Preview */}
          <div className={`${styles.heroPreview} animate-fade-in-up animate-delay-200`}>
            <div className={styles.previewCard}>
              <div className={styles.previewHeader}>
                <div className={styles.previewDots}>
                  <span /><span /><span />
                </div>
                <span className={styles.previewTitle}>CompliancePack AI — Dashboard</span>
              </div>
              <div className={styles.previewBody}>
                {/* Score ring */}
                <div className={styles.previewScore}>
                  <div className={styles.scoreRing}>
                    <svg viewBox="0 0 120 120" width="120" height="120">
                      <circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-bg-muted)" strokeWidth="10"/>
                      <circle
                        cx="60" cy="60" r="50" fill="none"
                        stroke="var(--color-primary-500)" strokeWidth="10"
                        strokeDasharray="251.2" strokeDashoffset="62.8"
                        strokeLinecap="round"
                        transform="rotate(-90 60 60)"
                        style={{ transition: "stroke-dashoffset 1s ease" }}
                      />
                    </svg>
                    <div className={styles.scoreCenter}>
                      <span className={styles.scoreNum}>75</span>
                      <span className={styles.scoreLabel}>/ 100</span>
                    </div>
                  </div>
                  <div>
                    <div className={styles.scoreTitle}>Readiness Score</div>
                    <div className={styles.scoreSub}>3 gaps detected</div>
                  </div>
                </div>

                {/* Controls list */}
                <div className={styles.controlsList}>
                  {SOC2_CONTROLS.map((ctrl) => (
                    <div key={ctrl.id} className={styles.controlRow}>
                      <div className={`${styles.controlDot} ${styles[`dot_${ctrl.status}`]}`} />
                      <span className={styles.controlId}>{ctrl.id}</span>
                      <span className={styles.controlName}>{ctrl.name}</span>
                      <span className={`badge badge-sm ${ctrl.status === "covered" ? "badge-green" : ctrl.status === "partial" ? "badge-yellow" : "badge-red"}`} style={{fontSize: "10px", padding: "1px 6px"}}>
                        {ctrl.status === "covered" ? "✓" : ctrl.status === "partial" ? "~" : "✗"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SOCIAL PROOF STRIP ── */}
      <div className={styles.strip}>
        <div className="container">
          <p className={styles.stripText}>Trusted by startups closing enterprise deals at</p>
          <div className={styles.stripLogos}>
            {["Series A", "SOC 2", "ISO 27001", "Enterprise SaaS", "FinTech", "HealthTech"].map((label) => (
              <span key={label} className={styles.stripLogo}>{label}</span>
            ))}
          </div>
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <section className="section" id="how-it-works">
        <div className="container">
          <div className={`${styles.sectionHeader} text-center`}>
            <span className="badge badge-blue">How it works</span>
            <h2 className={styles.sectionTitle}>
              From files to audit pack
              <br />
              <span className="text-gradient">in 3 simple steps</span>
            </h2>
            <p className={styles.sectionSubtitle}>
              No compliance expertise needed. Our AI does the heavy lifting.
            </p>
          </div>

          <div className={styles.stepsGrid}>
            {STEPS.map((step, i) => (
              <div key={step.num} className={`${styles.stepCard} animate-fade-in-up animate-delay-${(i + 1) * 100}`}>
                <div className={styles.stepNum}>{step.num}</div>
                {i < STEPS.length - 1 && <div className={styles.stepConnector} />}
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepDesc}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className={`section ${styles.featuresSection}`} id="features">
        <div className="container">
          <div className={`${styles.sectionHeader} text-center`}>
            <span className="badge badge-blue">Features</span>
            <h2 className={styles.sectionTitle}>
              Everything you need to
              <br />
              <span className="text-gradient">pass your audit</span>
            </h2>
          </div>

          <div className={`grid grid-cols-3 ${styles.featuresGrid}`}>
            {FEATURES.map((feature, i) => (
              <div key={feature.title} className={`${styles.featureCard} animate-fade-in-up animate-delay-${(i % 3 + 1) * 100}`}>
                <div className={`${styles.featureIcon} ${styles[`featureIcon_${feature.color}`]}`}>
                  {feature.icon}
                </div>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDesc}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="section">
        <div className="container">
          <div className={`${styles.sectionHeader} text-center`}>
            <span className="badge badge-blue">Social proof</span>
            <h2 className={styles.sectionTitle}>
              Startups close deals
              <br />
              <span className="text-gradient">faster with us</span>
            </h2>
          </div>

          <div className={`grid grid-cols-3 ${styles.testimonialsGrid}`}>
            {TESTIMONIALS.map((t, i) => (
              <div key={t.name} className={`${styles.testimonialCard} animate-fade-in-up animate-delay-${(i + 1) * 100}`}>
                <div className={styles.stars}>{"★★★★★"}</div>
                <p className={styles.testimonialQuote}>"{t.quote}"</p>
                <div className={styles.testimonialAuthor}>
                  <div className={styles.testimonialAvatar}>{t.avatar}</div>
                  <div>
                    <div className={styles.testimonialName}>{t.name}</div>
                    <div className={styles.testimonialRole}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING PREVIEW ── */}
      <section className={`section ${styles.pricingSection}`} id="pricing">
        <div className="container">
          <div className={`${styles.sectionHeader} text-center`}>
            <span className="badge badge-blue">Simple pricing</span>
            <h2 className={styles.sectionTitle}>
              Pay once, close the deal
            </h2>
            <p className={styles.sectionSubtitle}>
              No long contracts. Start generating your compliance pack today.
            </p>
          </div>

          <div className={styles.pricingCards}>
            {/* Starter */}
            <div className={styles.pricingCard}>
              <div className={styles.planName}>Starter</div>
              <div className={styles.planPrice}>
                <span className={styles.planCurrency}>$</span>49
                <span className={styles.planPeriod}>/month</span>
              </div>
              <p className={styles.planDesc}>For startups getting their first compliance pack ready.</p>
              <ul className={styles.planFeatures}>
                {["5 file uploads/month", "SOC 2 Type I mapping", "PDF report", "Email support"].map(f => (
                  <li key={f} className={styles.planFeature}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="var(--color-success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="btn btn-secondary" style={{width: "100%", justifyContent: "center"}}>Get started</Link>
            </div>

            {/* Pro */}
            <div className={`${styles.pricingCard} ${styles.pricingCardFeatured}`}>
              <div className={styles.popularBadge}>Most Popular</div>
              <div className={styles.planName}>Pro</div>
              <div className={styles.planPrice}>
                <span className={styles.planCurrency}>$</span>99
                <span className={styles.planPeriod}>/month</span>
              </div>
              <p className={styles.planDesc}>For teams actively pursuing SOC 2 certification.</p>
              <ul className={styles.planFeatures}>
                {["Unlimited uploads", "SOC 2 Type I & II mapping", "ISO 27001 mapping", "PDF + ZIP export", "Gap analysis report", "Priority support"].map(f => (
                  <li key={f} className={styles.planFeature}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="btn btn-primary" style={{width: "100%", justifyContent: "center", background: "white", color: "var(--color-primary-700)"}}>Start free trial →</Link>
            </div>

            {/* Deal Pack */}
            <div className={styles.pricingCard}>
              <div className={styles.planName}>Deal Pack</div>
              <div className={styles.planPrice}>
                <span className={styles.planCurrency}>$</span>199
                <span className={styles.planPeriod}> one-time</span>
              </div>
              <p className={styles.planDesc}>One-shot compliance pack for a specific enterprise deal.</p>
              <ul className={styles.planFeatures}>
                {["Single compliance pack", "30-day access", "Full PDF + ZIP", "Dedicated review call", "Auditor-ready format"].map(f => (
                  <li key={f} className={styles.planFeature}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="var(--color-success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup" className="btn btn-secondary" style={{width: "100%", justifyContent: "center"}}>Get deal pack</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className={styles.ctaBanner}>
        <div className="container">
          <div className={styles.ctaInner}>
            <div>
              <h2 className={styles.ctaTitle}>Ready to close your next enterprise deal?</h2>
              <p className={styles.ctaSubtitle}>
                Join hundreds of startups who got audit-ready in under 48 hours.
              </p>
            </div>
            <div className={styles.ctaButtons}>
              <Link href="/signup" className="btn btn-lg" style={{background: "white", color: "var(--color-primary-700)", fontWeight: "700"}}>
                Start free trial →
              </Link>
              <Link href="/security" className="btn btn-lg btn-ghost" style={{color: "rgba(255,255,255,0.8)"}}>
                View security policy
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

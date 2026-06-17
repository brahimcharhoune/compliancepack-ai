import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "./pricing.module.css";

export const metadata: Metadata = {
  title: "Pricing | CompliancePack AI",
  description: "Simple, transparent pricing for SOC 2 and ISO 27001 compliance pack generation. Start free, scale as you grow.",
};

const PLANS = [
  {
    name: "Starter",
    price: 49,
    period: "/month",
    desc: "For startups getting their first compliance pack ready.",
    features: [
      "5 file uploads/month",
      "SOC 2 Type I mapping",
      "PDF report generation",
      "Basic gap analysis",
      "Email support",
      "90-day file retention",
    ],
    notIncluded: ["ZIP export", "ISO 27001 mapping", "Priority support", "API access"],
    cta: "Get started",
    highlight: false,
  },
  {
    name: "Pro",
    price: 99,
    period: "/month",
    desc: "For teams actively pursuing SOC 2 Type II certification.",
    features: [
      "Unlimited file uploads",
      "SOC 2 Type I & II mapping",
      "ISO 27001 mapping",
      "PDF + ZIP export",
      "Advanced gap analysis",
      "Improvement suggestions",
      "Priority support (4hr SLA)",
      "90-day file retention",
    ],
    notIncluded: ["API access"],
    cta: "Start free trial →",
    highlight: true,
  },
  {
    name: "Deal Pack",
    price: 199,
    period: " one-time",
    desc: "One compliance pack for a specific enterprise deal. No subscription.",
    features: [
      "Single compliance pack",
      "30-day access",
      "Full PDF + ZIP export",
      "SOC 2 + ISO 27001 mapping",
      "Dedicated review call",
      "Auditor-ready format",
      "Priority support",
    ],
    notIncluded: [],
    cta: "Get deal pack",
    highlight: false,
  },
];

const FAQS = [
  {
    q: "Does CompliancePack AI certify my organization as SOC 2 compliant?",
    a: "No. CompliancePack AI provides readiness assessment tools only. Formal SOC 2 certification requires engagement with an accredited third-party CPA firm. Our tool helps you prepare your evidence and identify gaps before that formal audit.",
  },
  {
    q: "What file types can I upload?",
    a: "We support PDF, PNG, JPG, WEBP, DOCX, and TXT files up to 10MB each. We're adding more formats based on customer feedback.",
  },
  {
    q: "How accurate is the AI classification?",
    a: "Our Gemini AI achieves ~90% accuracy on standard compliance document types. We recommend human review of AI-generated reports before presenting to auditors. Edge cases and unusual formats may have lower accuracy.",
  },
  {
    q: "Is my data secure?",
    a: "Yes. All files are encrypted at rest (AES-256) and in transit (TLS 1.3). Files are never used to train AI models and are automatically deleted after 90 days. See our Security page for full details.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Cancel anytime from your account settings. Your access continues until the end of your current billing period. No cancellation fees.",
  },
  {
    q: "Do you offer annual pricing?",
    a: "We offer 2 months free with annual billing (effectively ~17% off). Contact us at sales@compliancepack.ai for annual invoicing.",
  },
];

export default function PricingPage() {
  return (
    <div>
      <Navbar />
      <div className={styles.page}>
        <div className="container">
          {/* Hero */}
          <div className={styles.hero}>
            <span className="badge badge-blue">Simple pricing</span>
            <h1 className={styles.title}>
              One price. Audit-ready in 48 hours.
            </h1>
            <p className={styles.subtitle}>
              No hidden fees. No long contracts. Start generating compliance packs today.
            </p>
          </div>

          {/* Plans */}
          <div className={styles.plansGrid}>
            {PLANS.map((plan) => (
              <div key={plan.name} className={`${styles.planCard} ${plan.highlight ? styles.planCardFeatured : ""}`}>
                {plan.highlight && <div className={styles.popularBadge}>Most Popular</div>}
                <div className={styles.planName}>{plan.name}</div>
                <div className={styles.planPrice}>
                  <span className={styles.planCurrency}>$</span>
                  {plan.price}
                  <span className={styles.planPeriod}>{plan.period}</span>
                </div>
                <p className={styles.planDesc}>{plan.desc}</p>

                <div className={styles.planDivider} />

                <ul className={styles.planFeatures}>
                  {plan.features.map((f) => (
                    <li key={f} className={styles.planFeature}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <polyline points="20 6 9 17 4 12" stroke={plan.highlight ? "white" : "var(--color-success)"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      {f}
                    </li>
                  ))}
                  {plan.notIncluded.map((f) => (
                    <li key={f} className={`${styles.planFeature} ${styles.planFeatureNo}`}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/signup"
                  className={`btn ${plan.highlight ? styles.planCtaPrimary : styles.planCtaSecondary}`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>

          {/* Trust strip */}
          <div className={styles.trustStrip}>
            {["No credit card required", "Cancel anytime", "AES-256 encrypted", "GDPR compliant", "SOC 2 ready"].map((item) => (
              <div key={item} className={styles.trustItem}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="var(--color-success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                {item}
              </div>
            ))}
          </div>

          {/* FAQ */}
          <div className={styles.faqSection}>
            <h2 className={styles.faqTitle}>Frequently asked questions</h2>
            <div className={styles.faqGrid}>
              {FAQS.map((faq) => (
                <div key={faq.q} className={styles.faqItem}>
                  <h3 className={styles.faqQ}>{faq.q}</h3>
                  <p className={styles.faqA}>{faq.a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className={styles.ctaBanner}>
            <h2>Ready to generate your compliance pack?</h2>
            <p>Join hundreds of startups closing enterprise deals faster.</p>
            <Link href="/signup" className="btn btn-primary btn-lg" style={{background: "white", color: "var(--color-primary-700)"}}>
              Start free trial — no credit card →
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

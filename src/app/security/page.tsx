import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "./security.module.css";

export const metadata: Metadata = {
  title: "Security & Trust | CompliancePack AI",
  description: "How CompliancePack AI keeps your compliance data secure. AES-256 encryption, GDPR compliance, zero data training policy.",
};

const SECURITY_FEATURES = [
  {
    icon: "🔒",
    title: "AES-256 Encryption at Rest",
    desc: "All uploaded files and compliance data are encrypted using AES-256-GCM, the same standard used by banks and governments.",
  },
  {
    icon: "🚀",
    title: "TLS 1.3 in Transit",
    desc: "All data in transit is protected by TLS 1.3 encryption. We enforce HTTPS-only connections and reject all HTTP requests.",
  },
  {
    icon: "🤖",
    title: "Zero AI Training Policy",
    desc: "Your documents are NEVER used to train AI models. We explicitly configure Gemini API with data isolation settings.",
  },
  {
    icon: "🗑️",
    title: "Automatic Data Deletion",
    desc: "Uploaded files are automatically deleted after 90 days. You can request immediate deletion at any time via your dashboard.",
  },
  {
    icon: "👤",
    title: "Access Controls",
    desc: "Strict role-based access controls ensure only authorized personnel can access your data. No human reviews your files.",
  },
  {
    icon: "🌍",
    title: "GDPR Ready",
    desc: "Full GDPR compliance including data portability, right to erasure, lawful basis for processing, and DPA agreements.",
  },
  {
    icon: "🔑",
    title: "Secure Authentication",
    desc: "JWT-based authentication with secure session management. Passwords hashed with industry-standard algorithms.",
  },
  {
    icon: "📊",
    title: "Audit Logging",
    desc: "All access to your data is logged and auditable. You can download your access log at any time.",
  },
];

export default function SecurityPage() {
  return (
    <div>
      <Navbar />
      <div className={styles.page}>
        <div className="container">
          {/* Hero */}
          <div className={styles.hero}>
            <span className="badge badge-blue">Security & Trust</span>
            <h1 className={styles.title}>
              Your data is safe with us.
              <br />
              <span className="text-gradient">We take security seriously.</span>
            </h1>
            <p className={styles.subtitle}>
              CompliancePack AI is built for companies that handle sensitive security documentation. 
              We hold ourselves to the same standards we help you achieve.
            </p>
          </div>

          {/* Trust score */}
          <div className={styles.trustScore}>
            <div className={styles.trustItem}>
              <div className={styles.trustNum}>AES-256</div>
              <div className={styles.trustLbl}>Encryption standard</div>
            </div>
            <div className={styles.trustDivider} />
            <div className={styles.trustItem}>
              <div className={styles.trustNum}>TLS 1.3</div>
              <div className={styles.trustLbl}>Transport security</div>
            </div>
            <div className={styles.trustDivider} />
            <div className={styles.trustItem}>
              <div className={styles.trustNum}>0</div>
              <div className={styles.trustLbl}>Data breaches</div>
            </div>
            <div className={styles.trustDivider} />
            <div className={styles.trustItem}>
              <div className={styles.trustNum}>90d</div>
              <div className={styles.trustLbl}>Auto-deletion</div>
            </div>
          </div>

          {/* Features grid */}
          <div className={styles.featuresGrid}>
            {SECURITY_FEATURES.map((f) => (
              <div key={f.title} className={styles.featureCard}>
                <div className={styles.featureIconWrap}>{f.icon}</div>
                <h3 className={styles.featureTitle}>{f.title}</h3>
                <p className={styles.featureDesc}>{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Disclaimer */}
          <div className={styles.disclaimer}>
            <h2 className={styles.disclaimerTitle}>Important Disclaimers</h2>
            <div className={styles.disclaimerContent}>
              <p><strong>Not a certification:</strong> CompliancePack AI provides readiness tools and documentation assistance. We do NOT certify your organization as SOC 2 or ISO 27001 compliant. Formal certification requires an accredited third-party auditor.</p>
              <p><strong>No false claims:</strong> We are committed to never making false compliance claims on your behalf. All generated reports clearly state they are readiness assessments.</p>
              <p><strong>Data processing:</strong> We process your documents solely to provide our service. We do not sell, share, or use your data for any other purpose.</p>
              <p><strong>AI limitations:</strong> AI analysis may not catch all compliance issues. Human expert review is recommended before formal audit engagement.</p>
            </div>
          </div>

          {/* Contact */}
          <div className={styles.contactCard}>
            <h2>Security contact</h2>
            <p>Found a security issue? Report it responsibly to:</p>
            <a href="mailto:security@compliancepack.ai" className={styles.contactEmail}>
              security@compliancepack.ai
            </a>
            <p style={{marginTop: "var(--space-2)"}}>We take all security reports seriously and respond within 24 hours.</p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

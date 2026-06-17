import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "./legal.module.css";

export const metadata: Metadata = {
  title: "Privacy Policy | CompliancePack AI",
  description: "Privacy Policy for CompliancePack AI. Learn how we collect, use, and protect your personal data.",
};

export default function PrivacyPage() {
  return (
    <div>
      <Navbar />
      <div className={styles.page}>
        <div className={`container ${styles.content}`}>
          <div className={styles.header}>
            <h1 className={styles.title}>Privacy Policy</h1>
            <p className={styles.meta}>Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
          </div>

          <div className={styles.body}>
            <div className="alert alert-info">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              <span>CompliancePack AI is designed with privacy by default. We collect only what is necessary to provide the service.</span>
            </div>

            <section>
              <h2>1. Who We Are</h2>
              <p>CompliancePack AI ("we", "us", "our") is a SaaS platform that helps organizations generate SOC 2 and ISO 27001 compliance evidence packs using AI technology.</p>
              <p>Contact: <a href="mailto:privacy@compliancepack.ai">privacy@compliancepack.ai</a></p>
            </section>

            <section>
              <h2>2. Data We Collect</h2>
              <h3>Account Information</h3>
              <ul>
                <li>Name and email address (required for account creation)</li>
                <li>Company name (required for report generation)</li>
                <li>Password (stored as a secure hash — we never store plaintext passwords)</li>
              </ul>
              <h3>Uploaded Files</h3>
              <ul>
                <li>Documents you upload for compliance analysis</li>
                <li>Stored encrypted using AES-256-GCM</li>
                <li>Automatically deleted after 90 days</li>
                <li>Never used to train AI models</li>
              </ul>
              <h3>Usage Data</h3>
              <ul>
                <li>Pages visited and features used (for product improvement)</li>
                <li>Error logs (to fix bugs)</li>
                <li>IP addresses (for security monitoring)</li>
              </ul>
            </section>

            <section>
              <h2>3. How We Use Your Data</h2>
              <ul>
                <li><strong>Service delivery:</strong> To analyze your documents and generate compliance reports</li>
                <li><strong>Account management:</strong> To authenticate you and manage your subscription</li>
                <li><strong>Security:</strong> To detect and prevent fraud or abuse</li>
                <li><strong>Communication:</strong> To send service-related notifications (no marketing without consent)</li>
              </ul>
              <p><strong>We do NOT:</strong></p>
              <ul>
                <li>Sell your data to third parties</li>
                <li>Use your documents to train AI models</li>
                <li>Share your data with other customers</li>
                <li>Use your data for advertising purposes</li>
              </ul>
            </section>

            <section>
              <h2>4. Legal Basis (GDPR)</h2>
              <ul>
                <li><strong>Contract performance:</strong> Processing necessary to provide the service you signed up for</li>
                <li><strong>Legitimate interests:</strong> Security monitoring, fraud prevention</li>
                <li><strong>Consent:</strong> Marketing communications (where applicable)</li>
              </ul>
            </section>

            <section>
              <h2>5. Data Retention</h2>
              <ul>
                <li>Account data: Retained while your account is active + 30 days after deletion</li>
                <li>Uploaded files: Automatically deleted after 90 days, or immediately upon request</li>
                <li>Compliance reports: Retained until you delete them or your account</li>
                <li>Usage logs: Retained for 12 months for security purposes</li>
              </ul>
            </section>

            <section>
              <h2>6. Your Rights</h2>
              <p>Under GDPR and applicable privacy laws, you have the right to:</p>
              <ul>
                <li><strong>Access</strong> — Request a copy of all data we hold about you</li>
                <li><strong>Rectification</strong> — Correct inaccurate personal data</li>
                <li><strong>Erasure</strong> — Request deletion of your data ("right to be forgotten")</li>
                <li><strong>Portability</strong> — Receive your data in a machine-readable format</li>
                <li><strong>Object</strong> — Object to processing of your data</li>
                <li><strong>Restriction</strong> — Request we limit processing of your data</li>
              </ul>
              <p>To exercise any of these rights, email: <a href="mailto:privacy@compliancepack.ai">privacy@compliancepack.ai</a></p>
            </section>

            <section>
              <h2>7. Third-Party Services</h2>
              <ul>
                <li><strong>Google Gemini AI:</strong> Used to analyze uploaded documents. Subject to Google's AI usage policies. We configure all requests with data isolation to prevent training.</li>
                <li><strong>Hosting:</strong> Infrastructure hosted on reputable cloud providers with SOC 2 certification</li>
              </ul>
            </section>

            <section>
              <h2>8. Cookies</h2>
              <p>We use only essential cookies necessary for the service to function (authentication tokens). We do not use tracking or advertising cookies.</p>
            </section>

            <section>
              <h2>9. Changes to This Policy</h2>
              <p>We may update this policy. We will notify you via email for material changes. Continued use after 30 days constitutes acceptance.</p>
            </section>

            <section>
              <h2>10. Contact Us</h2>
              <p>For privacy-related questions: <a href="mailto:privacy@compliancepack.ai">privacy@compliancepack.ai</a></p>
              <p>For data deletion requests, you can also use the "Delete my data" option in your account settings.</p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

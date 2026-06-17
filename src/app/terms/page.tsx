import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "./legal.module.css";

export const metadata: Metadata = {
  title: "Terms of Service | CompliancePack AI",
  description: "Terms of Service for CompliancePack AI.",
};

export default function TermsPage() {
  return (
    <div>
      <Navbar />
      <div className={styles.page}>
        <div className={`container ${styles.content}`}>
          <div className={styles.header}>
            <h1 className={styles.title}>Terms of Service</h1>
            <p className={styles.meta}>Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
          </div>

          <div className={styles.body}>
            <div className="alert alert-warning">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="2"/></svg>
              <strong>Critical Notice:</strong> CompliancePack AI provides readiness tools only. It does NOT certify your organization as SOC 2 or ISO 27001 compliant. Formal certification requires an accredited third-party auditor.
            </div>

            <section>
              <h2>1. Acceptance of Terms</h2>
              <p>By accessing or using CompliancePack AI ("the Service"), you agree to these Terms of Service ("Terms"). If you do not agree, do not use the Service.</p>
            </section>

            <section>
              <h2>2. Service Description</h2>
              <p>CompliancePack AI is a software-as-a-service platform that provides:</p>
              <ul>
                <li>AI-powered analysis of security and compliance documents</li>
                <li>Classification of documents against SOC 2 and ISO 27001 frameworks</li>
                <li>Generation of compliance readiness reports</li>
                <li>Identification of compliance gaps</li>
              </ul>
              <p><strong>What the Service is NOT:</strong></p>
              <ul>
                <li>A SOC 2 or ISO 27001 certification body</li>
                <li>A legal compliance advisor</li>
                <li>A substitute for professional audit engagement</li>
                <li>A guarantee of compliance</li>
              </ul>
            </section>

            <section>
              <h2>3. Account Responsibilities</h2>
              <ul>
                <li>You are responsible for maintaining the security of your account credentials</li>
                <li>You must provide accurate information during registration</li>
                <li>You must not share account access with unauthorized parties</li>
                <li>You are responsible for all activity under your account</li>
              </ul>
            </section>

            <section>
              <h2>4. Acceptable Use</h2>
              <p>You agree NOT to:</p>
              <ul>
                <li>Upload content you do not have the right to share</li>
                <li>Attempt to reverse engineer or scrape the Service</li>
                <li>Use the Service for illegal purposes</li>
                <li>Misrepresent AI-generated reports as formal certifications</li>
                <li>Use the Service to make false compliance claims to third parties</li>
              </ul>
            </section>

            <section>
              <h2>5. Intellectual Property</h2>
              <ul>
                <li>You retain ownership of all files you upload</li>
                <li>You grant us a limited license to process your files to provide the Service</li>
                <li>Generated reports are yours to use, subject to the disclaimers herein</li>
                <li>CompliancePack AI software and trademarks remain our property</li>
              </ul>
            </section>

            <section>
              <h2>6. Disclaimer of Warranties</h2>
              <p>THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. WE DO NOT WARRANT THAT:</p>
              <ul>
                <li>AI analysis results are complete or error-free</li>
                <li>Use of the Service will result in SOC 2 or ISO 27001 certification</li>
                <li>Generated reports will satisfy all auditor requirements</li>
                <li>The Service will be available without interruption</li>
              </ul>
            </section>

            <section>
              <h2>7. Limitation of Liability</h2>
              <p>TO THE MAXIMUM EXTENT PERMITTED BY LAW, OUR LIABILITY IS LIMITED TO THE AMOUNT YOU PAID IN THE 12 MONTHS PRECEDING YOUR CLAIM. WE ARE NOT LIABLE FOR INDIRECT, INCIDENTAL, OR CONSEQUENTIAL DAMAGES.</p>
            </section>

            <section>
              <h2>8. Payment and Cancellation</h2>
              <ul>
                <li>Subscriptions are billed monthly or annually</li>
                <li>Cancel anytime — access continues until end of billing period</li>
                <li>No refunds for partial months (except as required by law)</li>
                <li>Prices may change with 30 days notice</li>
              </ul>
            </section>

            <section>
              <h2>9. Governing Law</h2>
              <p>These Terms are governed by the laws of the jurisdiction where CompliancePack AI is registered. Disputes will be resolved by binding arbitration.</p>
            </section>

            <section>
              <h2>10. Contact</h2>
              <p>Legal inquiries: <a href="mailto:legal@compliancepack.ai">legal@compliancepack.ai</a></p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./report.module.css";

interface ControlItem {
  controlId: string;
  controlName: string;
  category: string;
  status: "covered" | "partial" | "missing";
}

interface ActivityItem {
  icon: string;
  msg: string;
  time: string;
  type: string;
}

interface DashboardStats {
  dbActive: boolean;
  project: {
    id: string;
    name: string;
    framework: string;
    overallScore: number;
    status: string;
  };
  stats: {
    filesCount: number;
    coveredCount: number;
    partialCount: number;
    missingCount: number;
    totalControls: number;
  };
  controls: ControlItem[];
  files: any[];
  gaps: string[];
  activity: ActivityItem[];
}

const DEFAULT_MOCK_CONTROLS: ControlItem[] = [
  { controlId: "CC1.1", controlName: "Management Commitment", category: "Governance", status: "covered" },
  { controlId: "CC2.1", controlName: "Internal Communication", category: "Communication", status: "partial" },
  { controlId: "CC3.1", controlName: "Risk Identification", category: "Risk", status: "missing" },
  { controlId: "CC6.1", controlName: "Logical Access Controls", category: "Access", status: "covered" },
  { controlId: "CC6.2", controlName: "New Infrastructure Authorization", category: "Access", status: "covered" },
  { controlId: "CC6.3", controlName: "Access Removal", category: "Access", status: "covered" },
  { controlId: "CC6.6", controlName: "Unauthorized Access Prevention", category: "Access", status: "covered" },
  { controlId: "CC6.7", controlName: "Data Transmission Controls", category: "Access", status: "partial" },
  { controlId: "CC7.1", controlName: "Vulnerability Detection", category: "Operations", status: "partial" },
  { controlId: "CC7.2", controlName: "Security Event Monitoring", category: "Operations", status: "covered" },
  { controlId: "CC7.4", controlName: "Incident Response", category: "Operations", status: "missing" },
  { controlId: "CC8.1", controlName: "Change Management", category: "Change", status: "missing" },
  { controlId: "CC9.1", controlName: "Risk Mitigation", category: "Risk", status: "missing" },
  { controlId: "A1.1", controlName: "Availability Commitments", category: "Availability", status: "partial" },
  { controlId: "A1.2", controlName: "Performance Monitoring", category: "Availability", status: "missing" },
];

const STATIC_SAMPLE_REPORT = `EXECUTIVE SUMMARY — SOC 2 READINESS ASSESSMENT
Acme Corp — SOC 2 Pack
Generated: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

OVERALL READINESS SCORE: 75/100 — MODERATE

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DISCLAIMER: This readiness assessment does not constitute SOC 2 certification and should not be represented as such. Formal SOC 2 certification requires engagement with an accredited third-party auditor.

ASSESSMENT OVERVIEW

This document constitutes a preliminary SOC 2 readiness assessment, conducted through AI-assisted analysis of provided evidence documentation. This assessment identifies the organization's current compliance posture and areas requiring remediation prior to formal audit engagement.

EVIDENCE COVERAGE

The following compliance domains were assessed:
• Access Control: 3 documents reviewed
• Infrastructure Security: 1 document reviewed  
• Audit Logs: 1 document reviewed
• Policies & Procedures: 2 documents reviewed

STRENGTHS IDENTIFIED

• Documented RBAC policy with management approval
• Network segmentation architecture clearly defined
• Security event monitoring in place
• Quarterly access review cycle established
• Formal policy distribution mechanism documented

AREAS REQUIRING REMEDIATION

1. Incident Response procedures not documented
2. Change management process needs formal documentation
3. MFA requirement not explicitly stated in access control policy
4. Log retention policy not specified
5. Availability SLA documentation missing

RECOMMENDED NEXT STEPS

1. Address all 5 critical gaps within 30 days
2. Conduct internal risk assessment (CC3.1)
3. Document incident response procedures (CC7.4)
4. Formalize change management process (CC8.1)
5. Engage a qualified SOC 2 auditor for formal Type I assessment

TIMELINE ESTIMATE

Based on current readiness posture, achieving full SOC 2 Type I audit readiness is estimated at 6-8 weeks.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Prepared by CompliancePack AI | Confidential & Proprietary`;

export default function ReportPage() {
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [reportResult, setReportResult] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("cp_token");
    if (!token) {
      setLoading(false);
      return;
    }

    async function loadStats() {
      try {
        const res = await fetch("/api/dashboard/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setData(await res.json());
        }
      } catch (err) {
        console.error("Failed to load report stats:", err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  const dbActive = data?.dbActive ?? false;
  const filesCount = data ? data.stats.filesCount : 3;
  const controls = data ? data.controls : DEFAULT_MOCK_CONTROLS;
  const overallScore = data ? data.project.overallScore : 75;

  const covered = controls.filter((c) => c.status === "covered").length;
  const partial = controls.filter((c) => c.status === "partial").length;
  const missing = controls.filter((c) => c.status === "missing").length;

  const reportText = reportResult ? reportResult.executiveSummary : STATIC_SAMPLE_REPORT;

  async function generateReport() {
    setGenerating(true);
    const token = localStorage.getItem("cp_token");
    
    if (!token || !data) {
      // Demo mode fallback
      await new Promise((r) => setTimeout(r, 2000));
      setGenerating(false);
      setGenerated(true);
      return;
    }

    try {
      const res = await fetch("/api/generate-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ projectId: data.project.id }),
      });

      if (res.ok) {
        const json = await res.json();
        setReportResult(json.report);
      }
    } catch (err) {
      console.error("Failed to generate report:", err);
    } finally {
      setGenerating(false);
      setGenerated(true);
    }
  }

  async function downloadPDF() {
    setDownloading(true);
    try {
      // Dynamic import to avoid SSR issues
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const margin = 20;
      let y = margin;
      const lineHeight = 7;
      const pageWidth = doc.internal.pageSize.getWidth();
      const contentWidth = pageWidth - margin * 2;

      // Header
      doc.setFillColor(37, 99, 235);
      doc.rect(0, 0, pageWidth, 40, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("CompliancePack AI", margin, 18);
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.text(`${data?.project?.framework || "SOC 2"} Evidence Pack Assessment`, margin, 28);
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, 36);

      y = 55;
      doc.setTextColor(15, 23, 42);

      // Title
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text(`${data?.project?.framework || "SOC 2"} Readiness Assessment Report`, margin, y);
      y += lineHeight * 2;

      // Score box
      doc.setFillColor(239, 246, 255);
      doc.roundedRect(margin, y, contentWidth, 28, 3, 3, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(37, 99, 235);
      doc.text(`Overall Readiness Score: ${overallScore}/100`, margin + 8, y + 12);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      doc.text(`${covered} covered · ${partial} partial · ${missing} missing`, margin + 8, y + 22);
      y += 38;

      // Disclaimer
      doc.setFillColor(254, 249, 195);
      doc.roundedRect(margin, y, contentWidth, 20, 2, 2, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(120, 53, 15);
      doc.text("IMPORTANT DISCLAIMER:", margin + 6, y + 8);
      doc.setFont("helvetica", "normal");
      doc.text("This is a readiness assessment only. It does not constitute formal certification.", margin + 6, y + 15);
      y += 30;

      // Executive Summary
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text("Executive Summary", margin, y);
      y += lineHeight;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);

      const summaryLines = doc.splitTextToSize(
        reportResult
          ? reportResult.executiveSummary
          : reportText.split("ASSESSMENT OVERVIEW")[1]?.split("EVIDENCE")[0]?.trim() || reportText,
        contentWidth
      );
      
      summaryLines.slice(0, 20).forEach((line: string) => {
        if (y > 270) {
          doc.addPage();
          y = margin;
        }
        doc.text(line, margin, y);
        y += lineHeight - 1.5;
      });
      y += lineHeight * 2;

      // Controls table
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text(`${data?.project?.framework || "SOC 2"} Control Coverage`, margin, y);
      y += lineHeight * 1.5;

      // Table header
      doc.setFillColor(37, 99, 235);
      doc.rect(margin, y - 5, contentWidth, 10, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("Control ID", margin + 3, y + 1);
      doc.text("Control Name", margin + 30, y + 1);
      doc.text("Status", margin + 130, y + 1);
      y += 10;

      controls.forEach((ctrl: any, i: number) => {
        if (y > 260) {
          doc.addPage();
          y = margin;
        }

        if (i % 2 === 0) {
          doc.setFillColor(248, 250, 252);
          doc.rect(margin, y - 4, contentWidth, 9, "F");
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(37, 99, 235);
        doc.text(ctrl.controlId || ctrl.id, margin + 3, y + 1);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(15, 23, 42);
        doc.text(ctrl.controlName || ctrl.name, margin + 30, y + 1);

        const statusColor =
          ctrl.status === "covered" ? [5, 150, 105] :
          ctrl.status === "partial" ? [217, 119, 6] : [220, 38, 38];
        doc.setTextColor(...statusColor as [number, number, number]);
        doc.setFont("helvetica", "bold");
        doc.text(ctrl.status.toUpperCase(), margin + 130, y + 1);

        y += 9;
      });

      // Footer
      const totalPages = doc.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setFillColor(248, 250, 252);
        doc.rect(0, 280, pageWidth, 17, "F");
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text("CompliancePack AI — Confidential & Proprietary", margin, 290);
        doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin - 20, 290);
      }

      doc.save(`CompliancePack-${data?.project?.framework || "SOC2"}-Readiness-Report.pdf`);
    } catch (err) {
      console.error("PDF generation error:", err);
    } finally {
      setDownloading(false);
    }
  }

  async function downloadZIP() {
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();

      const root = zip.folder(`CompliancePack-${data?.project?.framework || "SOC2"}-Evidence`);
      const manifestFile = `CompliancePack AI — Evidence Pack Manifest
Generated: ${new Date().toISOString()}
Framework: ${data?.project?.framework || "SOC 2"}
Overall Score: ${overallScore}/100
Files Uploaded: ${filesCount} documents

Controls Mapped:
${controls.filter((c) => c.status === "covered").map((c) => `- ${c.controlId}: ${c.controlName}`).join("\n")}

Remediation Needed:
${controls.filter((c) => c.status !== "covered").map((c) => `- [${c.status.toUpperCase()}] ${c.controlId}: ${c.controlName}`).join("\n")}
`;

      root?.file("MANIFEST.txt", manifestFile);
      root?.file("READINESS_REPORT.txt", reportText);

      // Dynamically group real files from the database stats
      if (data && data.files && data.files.length > 0) {
        data.files.forEach((f: any) => {
          const category = f.analysis?.results?.[0]?.category || "Unassigned";
          
          let folderName = "05-Supporting-Evidence";
          if (category.toLowerCase().includes("policy") || category.toLowerCase().includes("procedure")) {
            folderName = "01-Policies";
          } else if (category.toLowerCase().includes("log") || category.toLowerCase().includes("monitor")) {
            folderName = "02-Logs-Monitoring";
          } else if (category.toLowerCase().includes("diagram") || category.toLowerCase().includes("infra")) {
            folderName = "03-Infrastructure";
          } else if (category.toLowerCase().includes("auth") || category.toLowerCase().includes("access")) {
            folderName = "04-Authentication";
          }

          const folder = root?.folder(folderName);
          const evidenceSummary = `========================================================================
EVIDENCE DOCUMENT CLASSIFIED BY COMPLIANCEPACK AI
========================================================================
File Name: ${f.originalName}
Size: ${(f.size / 1024).toFixed(1)} KB
Upload Time: ${new Date(f.uploadedAt).toLocaleString()}
AI Analysis Score: ${f.analysis?.overallScore ?? "N/A"}/100
Mapped Controls: ${f.analysis?.controlsMapped?.join(", ") || "None"}

AI Assessment:
${f.analysis?.summary || f.analysis?.executiveSummary || "No detailed summary available."}

Critical Gaps:
${f.analysis?.criticalGaps?.map((g: string) => `- ${g}`).join("\n") || "None detected."}
`;
          folder?.file(`${f.originalName.replace(/\.[^/.]+$/, "")}_AI_Assessment.txt`, evidenceSummary);
        });
      } else {
        // Fallback placeholder folders for demo mode
        const policies = root?.folder("01-Policies");
        const logs = root?.folder("02-Logs-Monitoring");
        const infrastructure = root?.folder("03-Infrastructure");
        const auth = root?.folder("04-Authentication");

        policies?.file("access_control_policy.txt", "Access Control Policy — Evidence document classified by CompliancePack AI\nControls: CC6.1, CC6.2, CC6.3\nScore: 87/100");
        logs?.file("security_monitoring_logs.txt", "Security Monitoring Logs — Evidence document classified by CompliancePack AI\nControls: CC7.1, CC7.2\nScore: 68/100");
        infrastructure?.file("infrastructure_diagram_description.txt", "Infrastructure Diagram — Evidence document classified by CompliancePack AI\nControls: CC6.6, CC6.7\nScore: 72/100");
      }

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const a = document.createElement("a");
      a.href = url;
      a.download = `CompliancePack-${data?.project?.framework || "SOC2"}-Evidence-Pack.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("ZIP creation error:", err);
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", flexDirection: "column", gap: "var(--space-4)" }}>
        <svg className="animate-spin" width="36" height="36" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="rgba(37,99,235,0.2)" strokeWidth="3" />
          <path d="M12 2a10 10 0 0 1 10 10" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--text-sm)" }}>Loading report parameters...</span>
      </div>
    );
  }

  const cannotGenerate = filesCount === 0;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            Report Generator
            {dbActive ? (
              <span className="badge badge-green" style={{ fontSize: "11px", fontWeight: "normal" }}>Supabase Active</span>
            ) : (
              <span className="badge badge-yellow" style={{ fontSize: "11px", fontWeight: "normal" }}>Demo Mode</span>
            )}
          </h1>
          <p className={styles.pageSubtitle}>
            Generate your audit-ready {data?.project?.framework || "SOC 2"} compliance evidence pack — PDF report and organized ZIP folder.
          </p>
        </div>
      </div>

      <div className={styles.mainGrid}>
        {/* Report preview */}
        <div className={styles.previewCol}>
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h2 style={{fontSize: "var(--text-base)", fontWeight: "var(--font-semibold)"}}>Report Preview</h2>
              <span className="badge badge-blue">{data?.project?.framework || "SOC 2"} Readiness</span>
            </div>
            <div className={styles.reportPreview}>
              <pre className={styles.reportText}>{reportText}</pre>
            </div>
          </div>
        </div>

        {/* Actions sidebar */}
        <div className={styles.actionsCol}>
          {/* Score summary */}
          <div className="card">
            <div className="card-body">
              <h3 className={styles.sideTitle}>Readiness Summary</h3>
              <div className={styles.scoreBox}>
                <div className={styles.bigScore}>{overallScore}</div>
                <div className={styles.scoreLabel}>/ 100 — {overallScore >= 80 ? "High" : overallScore >= 60 ? "Moderate" : "Low"}</div>
              </div>

              <div className="progress-bar" style={{margin: "var(--space-3) 0"}}>
                <div className="progress-bar-fill" style={{width: `${overallScore}%`}} />
              </div>

              <div className={styles.controlSummary}>
                <div className={styles.csRow}>
                  <div className={styles.csDot} style={{background: "var(--color-success)"}} />
                  <span>{covered} Covered</span>
                </div>
                <div className={styles.csRow}>
                  <div className={styles.csDot} style={{background: "var(--color-warning)"}} />
                  <span>{partial} Partial</span>
                </div>
                <div className={styles.csRow}>
                  <div className={styles.csDot} style={{background: "var(--color-danger)"}} />
                  <span>{missing} Missing</span>
                </div>
              </div>
            </div>
          </div>

          {/* Generate button */}
          {!generated ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {cannotGenerate && (
                <div className="alert alert-warning" style={{ fontSize: "11px", padding: "var(--space-2) var(--space-3)" }}>
                  Upload at least one document on the Upload page to generate an AI assessment report.
                </div>
              )}
              <button
                className={`btn btn-primary ${styles.generateBtn}`}
                onClick={generateReport}
                disabled={generating || (cannotGenerate && dbActive)}
                id="generate-report-btn"
              >
                {generating ? (
                  <>
                    <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg>
                    AI generating report...
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/><line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                    Generate AI Report
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className={styles.downloadSection}>
              <div className="alert alert-success" style={{marginBottom: "var(--space-4)"}}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Report generated successfully!
              </div>

              <button
                className={`btn btn-primary ${styles.generateBtn}`}
                onClick={downloadPDF}
                disabled={downloading}
                id="download-pdf-btn"
              >
                {downloading ? (
                  <>
                    <svg className="animate-spin" width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/><path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg>
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                    Download PDF Report
                  </>
                )}
              </button>

              <button
                className={`btn btn-secondary ${styles.generateBtn}`}
                onClick={downloadZIP}
                id="download-zip-btn"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="7 10 12 15 17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                Download ZIP Evidence Pack
              </button>
            </div>
          )}

          {/* ZIP contents */}
          <div className="card">
            <div className="card-header">
              <h3 style={{fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)"}}>ZIP Pack Contents</h3>
            </div>
            <div className="card-body" style={{display: "flex", flexDirection: "column", gap: "var(--space-2)"}}>
              {[
                { folder: "01-Policies/", files: data?.files?.filter((f: any) => f.analysis?.results?.[0]?.category?.toLowerCase().includes("policy") || f.analysis?.results?.[0]?.category?.toLowerCase().includes("procedure")).length ? `${data?.files?.filter((f: any) => f.analysis?.results?.[0]?.category?.toLowerCase().includes("policy") || f.analysis?.results?.[0]?.category?.toLowerCase().includes("procedure")).length} document(s)` : "(empty — upload policies)", icon: "📂" },
                { folder: "02-Logs-Monitoring/", files: data?.files?.filter((f: any) => f.analysis?.results?.[0]?.category?.toLowerCase().includes("log") || f.analysis?.results?.[0]?.category?.toLowerCase().includes("monitor")).length ? `${data?.files?.filter((f: any) => f.analysis?.results?.[0]?.category?.toLowerCase().includes("log") || f.analysis?.results?.[0]?.category?.toLowerCase().includes("monitor")).length} document(s)` : "(empty — upload logs)", icon: "📂" },
                { folder: "03-Infrastructure/", files: data?.files?.filter((f: any) => f.analysis?.results?.[0]?.category?.toLowerCase().includes("diagram") || f.analysis?.results?.[0]?.category?.toLowerCase().includes("infra")).length ? `${data?.files?.filter((f: any) => f.analysis?.results?.[0]?.category?.toLowerCase().includes("diagram") || f.analysis?.results?.[0]?.category?.toLowerCase().includes("infra")).length} document(s)` : "(empty — upload diagrams)", icon: "📂" },
                { folder: "04-Authentication/", files: data?.files?.filter((f: any) => f.analysis?.results?.[0]?.category?.toLowerCase().includes("auth") || f.analysis?.results?.[0]?.category?.toLowerCase().includes("access")).length ? `${data?.files?.filter((f: any) => f.analysis?.results?.[0]?.category?.toLowerCase().includes("auth") || f.analysis?.results?.[0]?.category?.toLowerCase().includes("access")).length} document(s)` : "(empty — upload auth settings)", icon: "📂" },
                { folder: "05-Reports/", files: generated ? "1 document (PDF Report)" : "(empty — generate report)", icon: "📁" },
              ].map((item) => (
                <div key={item.folder} className={styles.zipItem}>
                  <span>{item.icon}</span>
                  <div>
                    <div style={{fontSize: "var(--text-xs)", fontFamily: "var(--font-mono)", color: "var(--color-text-primary)", fontWeight: 600}}>{item.folder}</div>
                    <div style={{fontSize: "10px", color: "var(--color-text-muted)"}}>{item.files}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Disclaimer card */}
          <div className="card" style={{border: "1px solid var(--color-warning)", background: "var(--color-warning-subtle)"}}>
            <div className="card-body">
              <h3 style={{fontSize: "var(--text-sm)", fontWeight: "var(--font-bold)", color: "#92400e", marginBottom: "var(--space-2)"}}>
                ⚠️ Important Disclaimer
              </h3>
              <p style={{fontSize: "var(--text-xs)", color: "#78350f", lineHeight: "var(--leading-relaxed)"}}>
                This evidence pack is a readiness tool only. It does <strong>not</strong> constitute {data?.project?.framework || "SOC 2"} certification. 
                Formal certification requires engagement with an accredited third-party auditor.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

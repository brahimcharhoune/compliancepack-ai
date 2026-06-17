"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./analysis.module.css";

// Interface for AI Analysis results
interface AnalysisResult {
  category: string;
  confidence: number;
  evidencePoints: string[];
  gaps: string[];
  suggestions: string[];
  auditDescription: string;
  completenessScore: number;
}

interface DocumentAnalysis {
  fileName: string;
  fileType: string;
  overallScore: number;
  summary: string;
  controlsMapped: string[];
  criticalGaps: string[];
  results: AnalysisResult[];
}

// Demo analysis data to show when database is empty
const DEMO_ANALYSES: DocumentAnalysis[] = [
  {
    fileName: "access_control_policy.pdf",
    fileType: "application/pdf",
    overallScore: 87,
    summary: "Strong access control foundation with minor gaps in MFA requirements and acknowledgment tracking.",
    controlsMapped: ["CC6.1", "CC6.2", "CC6.3"],
    criticalGaps: ["MFA requirement not explicitly documented"],
    results: [
      {
        category: "Access Control",
        confidence: 0.94,
        completenessScore: 87,
        evidencePoints: [
          "Role-based access control (RBAC) policy documented",
          "User provisioning and de-provisioning procedures defined",
          "Quarterly access reviews mandated",
          "Privileged access management (PAM) controls in place",
        ],
        gaps: ["No multi-factor authentication requirement specified"],
        suggestions: ["Add explicit MFA requirement for all privileged accounts"],
        auditDescription: "This document demonstrates robust access control governance aligned with SOC 2 CC6.1 and CC6.2.",
      },
      {
        category: "Policies & Procedures",
        confidence: 0.81,
        completenessScore: 75,
        evidencePoints: [
          "Policy formally approved by management",
          "Annual review cycle documented",
          "Policy distribution mechanism described",
        ],
        gaps: ["Policy acknowledgment tracking not mentioned"],
        suggestions: ["Add employee policy acknowledgment tracking"],
        auditDescription: "The policy documentation meets baseline SOC 2 requirements for formal policy management.",
      },
    ],
  },
  {
    fileName: "infrastructure_diagram.png",
    fileType: "image/png",
    overallScore: 72,
    summary: "Infrastructure architecture is well-documented but lacks encryption and backup evidence.",
    controlsMapped: ["CC6.6", "CC6.7"],
    criticalGaps: ["Data encryption in transit not documented"],
    results: [
      {
        category: "Infrastructure Security",
        confidence: 0.88,
        completenessScore: 72,
        evidencePoints: [
          "Network segmentation architecture visible",
          "Firewall boundaries clearly defined",
          "DMZ configuration documented",
        ],
        gaps: ["Encryption in transit not explicitly shown", "Backup infrastructure not depicted"],
        suggestions: ["Add TLS/SSL layer indicators to data flow diagram"],
        auditDescription: "The infrastructure diagram provides clear evidence of network segmentation consistent with SOC 2 CC6.6.",
      },
    ],
  },
  {
    fileName: "security_monitoring_logs.txt",
    fileType: "text/plain",
    overallScore: 68,
    summary: "Monitoring logs present but lack structured format for audit evidence.",
    controlsMapped: ["CC7.1", "CC7.2"],
    criticalGaps: ["No automated alerting configuration documented"],
    results: [
      {
        category: "Audit Logs",
        confidence: 0.79,
        completenessScore: 68,
        evidencePoints: [
          "Security event logs captured",
          "Timestamps present on all entries",
          "User activity tracked",
        ],
        gaps: ["Log retention policy not specified", "No automated alerting configuration"],
        suggestions: ["Document log retention period (minimum 1 year for SOC 2)"],
        auditDescription: "Audit logs demonstrate security event monitoring capability aligned with CC7.2.",
      },
    ],
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  "Access Control": "blue",
  "Infrastructure Security": "purple",
  "Policies & Procedures": "green",
  "Audit Logs": "orange",
  "Authentication": "teal",
  "Incident Response": "red",
};

function CategoryIcon({ category }: { category: string }) {
  const icons: Record<string, React.ReactElement> = {
    "Access Control": <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
    "Infrastructure Security": <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    "Policies & Procedures": <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    "Audit Logs": <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  };
  return icons[category] || <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/></svg>;
}

export default function AnalysisPage() {
  const [selected, setSelected] = useState(0);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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
        console.error("Failed to load analyses:", err);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  const dbActive = data?.dbActive ?? false;
  // Map files from database that have completed analyses
  const dbFiles = data?.files
    ?.filter((f: any) => f.analysisStatus === "done" && f.analysis)
    .map((f: any) => ({
      fileName: f.originalName,
      fileType: f.type,
      overallScore: f.analysis.overallScore,
      summary: f.analysis.summary || f.analysis.executiveSummary || "",
      controlsMapped: f.analysis.controlsMapped || [],
      criticalGaps: f.analysis.criticalGaps || [],
      results: f.analysis.results || [],
    })) || [];

  const isDemo = dbFiles.length === 0;
  const analyses: DocumentAnalysis[] = isDemo ? DEMO_ANALYSES : dbFiles;
  
  // Guard selected index
  const activeIndex = selected >= analyses.length ? 0 : selected;
  const analysis = analyses[activeIndex];

  const avgScore = Math.round(analyses.reduce((s, a) => s + a.overallScore, 0) / analyses.length);
  const allGaps = analyses.flatMap((a) => a.criticalGaps);
  const allControls = [...new Set(analyses.flatMap((a) => a.controlsMapped))];

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", flexDirection: "column", gap: "var(--space-4)" }}>
        <svg className="animate-spin" width="36" height="36" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="rgba(37,99,235,0.2)" strokeWidth="3" />
          <path d="M12 2a10 10 0 0 1 10 10" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--text-sm)" }}>Loading dynamic analyses...</span>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            AI Analysis Results
            {dbActive ? (
              <span className="badge badge-green" style={{ fontSize: "11px", fontWeight: "normal" }}>Supabase Active</span>
            ) : (
              <span className="badge badge-yellow" style={{ fontSize: "11px", fontWeight: "normal" }}>Demo Mode</span>
            )}
          </h1>
          <p className={styles.pageSubtitle}>
            Gemini AI has analyzed your uploaded documents and mapped them to SOC 2 controls.
          </p>
        </div>
        <Link href="/dashboard/report" className="btn btn-primary">
          Generate full report →
        </Link>
      </div>

      {/* Overall stats */}
      <div className={styles.statsRow}>
        <div className={`card ${styles.statBlock}`}>
          <div className={styles.statNum} style={{color: avgScore >= 80 ? "var(--color-success)" : avgScore >= 60 ? "var(--color-warning)" : "var(--color-danger)"}}>
            {avgScore || 0}
          </div>
          <div className={styles.statLbl}>Avg. Score</div>
        </div>
        <div className={`card ${styles.statBlock}`}>
          <div className={styles.statNum}>{analyses.length}</div>
          <div className={styles.statLbl}>Files Analyzed</div>
        </div>
        <div className={`card ${styles.statBlock}`}>
          <div className={styles.statNum}>{allControls.length}</div>
          <div className={styles.statLbl}>Controls Mapped</div>
        </div>
        <div className={`card ${styles.statBlock}`}>
          <div className={styles.statNum} style={{color: "var(--color-warning)"}}>{allGaps.length}</div>
          <div className={styles.statLbl}>Critical Gaps</div>
        </div>
      </div>

      {/* Connection Mode Alert Banner */}
      {isDemo ? (
        <div className="alert alert-info">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          <span>
            <strong>Demo mode:</strong> Showing sample AI analysis results. Upload your own files on the{" "}
            <Link href="/dashboard/upload" style={{color: "inherit", textDecoration: "underline", fontWeight: 600}}>Upload page</Link>{" "}
            to see real Gemini AI analysis of your documents.
          </span>
        </div>
      ) : (
        <div className="alert alert-success">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span>
            <strong>Database connected:</strong> Displaying live, persisted audit evidence analyses from your Supabase instance.
          </span>
        </div>
      )}

      {analysis ? (
        <div className={styles.mainGrid}>
          {/* File selector */}
          <div className="card">
            <div className="card-header">
              <h2 style={{fontSize: "var(--text-base)", fontWeight: "var(--font-semibold)"}}>Analyzed Files</h2>
            </div>
            <div className={styles.fileSelector}>
              {analyses.map((a, i) => (
                <button
                  key={i}
                  className={`${styles.fileBtn} ${activeIndex === i ? styles.fileBtnActive : ""}`}
                  onClick={() => setSelected(i)}
                >
                  <span className={styles.fileBtnIcon}>
                    {a.fileType?.includes("pdf") ? "📄" : a.fileType?.includes("image") ? "🖼️" : "📃"}
                  </span>
                  <div className={styles.fileBtnInfo}>
                    <span className={styles.fileBtnName}>{a.fileName}</span>
                    <span className={`badge ${a.overallScore >= 80 ? "badge-green" : a.overallScore >= 60 ? "badge-yellow" : "badge-red"}`} style={{fontSize: "10px"}}>
                      {a.overallScore}/100
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Critical gaps summary */}
            {allGaps.length > 0 && (
              <div className="card-footer" style={{paddingTop: "var(--space-4)"}}>
                <h3 style={{fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", marginBottom: "var(--space-3)"}}>
                  🚨 Critical Gaps
                </h3>
                {allGaps.map((gap, i) => (
                  <div key={i} className={styles.gapItem}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="var(--color-warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="9" x2="12" y2="13" stroke="var(--color-warning)" strokeWidth="2"/></svg>
                    <span>{gap}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Analysis details */}
          <div className={styles.detailsCol}>
            {/* File overview */}
            <div className="card">
              <div className="card-header flex items-center justify-between">
                <h2 style={{fontSize: "var(--text-base)", fontWeight: "var(--font-semibold)"}}>
                  {analysis.fileName}
                </h2>
                <span className={`badge ${analysis.overallScore >= 80 ? "badge-green" : analysis.overallScore >= 60 ? "badge-yellow" : "badge-red"}`}>
                  Score: {analysis.overallScore}/100
                </span>
              </div>
              <div className="card-body">
                <p className={styles.summary}>{analysis.summary}</p>

                <div className={styles.controlsRow}>
                  <strong style={{fontSize: "var(--text-sm)"}}>Controls mapped:</strong>
                  <div style={{display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginTop: "var(--space-2)"}}>
                    {analysis.controlsMapped.map((ctrl) => (
                      <span key={ctrl} className="badge badge-blue" style={{fontFamily: "var(--font-mono)", fontSize: "11px"}}>
                        {ctrl}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Category results */}
            {analysis.results.map((result, i) => {
              const color = CATEGORY_COLORS[result.category] || "blue";
              return (
                <div key={i} className="card">
                  <div className="card-header">
                    <div className="flex items-center gap-3">
                      <div className={`${styles.catIcon} ${styles[`catIcon_${color}`]}`}>
                        <CategoryIcon category={result.category} />
                      </div>
                      <div>
                        <h3 style={{fontSize: "var(--text-base)", fontWeight: "var(--font-semibold)"}}>{result.category}</h3>
                        <div style={{display: "flex", gap: "var(--space-2)", marginTop: "2px"}}>
                          {result.confidence !== undefined && (
                            <span className="badge badge-gray" style={{fontSize: "10px"}}>
                              Confidence: {Math.round(result.confidence * 100)}%
                            </span>
                          )}
                          <span className={`badge ${result.completenessScore >= 80 ? "badge-green" : result.completenessScore >= 60 ? "badge-yellow" : "badge-red"}`} style={{fontSize: "10px"}}>
                            Completeness: {result.completenessScore}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="card-body" style={{display: "flex", flexDirection: "column", gap: "var(--space-4)"}}>
                    {result.evidencePoints && result.evidencePoints.length > 0 && (
                      <div>
                        <div className={styles.sectionLabel}>✅ Evidence Points</div>
                        {result.evidencePoints.map((pt, j) => (
                          <div key={j} className={styles.evidencePoint}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="var(--color-success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            {pt}
                          </div>
                        ))}
                      </div>
                    )}

                    {result.gaps && result.gaps.length > 0 && (
                      <div>
                        <div className={styles.sectionLabel}>⚠️ Gaps Detected</div>
                        {result.gaps.map((gap, j) => (
                          <div key={j} className={styles.gapPoint}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="var(--color-danger)" strokeWidth="2.5" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="var(--color-danger)" strokeWidth="2.5" strokeLinecap="round"/></svg>
                            {gap}
                          </div>
                        ))}
                      </div>
                    )}

                    {result.suggestions && result.suggestions.length > 0 && (
                      <div>
                        <div className={styles.sectionLabel}>💡 Suggestions</div>
                        {result.suggestions.map((sug, j) => (
                          <div key={j} className={styles.evidencePoint} style={{ color: "var(--color-text-secondary)" }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="var(--color-primary)" strokeWidth="2"/><path d="M12 16v-4" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round"/><path d="M12 8h.01" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round"/></svg>
                            {sug}
                          </div>
                        ))}
                      </div>
                    )}

                    {result.auditDescription && (
                      <div className={styles.auditDesc}>
                        <div className={styles.sectionLabel}>📋 Audit Description</div>
                        <p style={{fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", lineHeight: "var(--leading-relaxed)"}}>{result.auditDescription}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div style={{ padding: "var(--space-12)", textAlign: "center", color: "var(--color-text-muted)" }}>
          <h3>No analyzed files found.</h3>
          <p>Please go to the Upload page to import and analyze compliance evidence.</p>
        </div>
      )}
    </div>
  );
}

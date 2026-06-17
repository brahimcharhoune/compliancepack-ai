"use client";

import { useState, useCallback, useRef } from "react";
import Link from "next/link";
import styles from "./upload.module.css";
import type { BatchJob } from "@/lib/job-queue";
import type { BatchAnalysisResult, FileClassification } from "@/lib/batch-processor";

// ─── Types ────────────────────────────────────────────────

interface StagedFile {
  id: string;
  file: File;
  preview?: string;
}

type UploadPhase = "idle" | "uploading" | "processing" | "done" | "error";

// ─── Constants ────────────────────────────────────────────

const ALLOWED = [
  "application/pdf",
  "image/png", "image/jpeg", "image/jpg", "image/webp",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

function fileIcon(type: string) {
  if (type.includes("pdf")) return "📄";
  if (type.startsWith("image/")) return "🖼️";
  if (type.includes("word") || type.includes("document")) return "📝";
  if (type.includes("text")) return "📃";
  return "📎";
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function scoreColor(score: number) {
  if (score >= 80) return "var(--color-success)";
  if (score >= 60) return "var(--color-warning)";
  return "var(--color-danger)";
}

// ─── Main Component ───────────────────────────────────────

export default function UploadPage() {
  const [staged, setStaged] = useState<StagedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState<UploadPhase>("idle");
  const [job, setJob] = useState<BatchJob | null>(null);
  const [result, setResult] = useState<BatchAnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeTab, setActiveTab] = useState<"files" | "controls" | "gaps">("files");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sseRef = useRef<EventSource | null>(null);

  // ── File staging ────────────────────────────────────────

  const addFiles = useCallback((raw: FileList | File[]) => {
    const valid = Array.from(raw).filter(
      (f) => ALLOWED.includes(f.type) && f.size <= 10 * 1024 * 1024
    );
    const newStaged: StagedFile[] = valid.map((f) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file: f,
    }));
    setStaged((prev) => [...prev, ...newStaged]);
  }, []);

  const removeFile = useCallback((id: string) => {
    setStaged((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);
  const onDragLeave = useCallback(() => setDragging(false), []);
  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  // ── Batch submit ────────────────────────────────────────

  async function startBatchAnalysis() {
    if (staged.length === 0) return;
    const token = localStorage.getItem("cp_token");
    if (!token) return;

    setPhase("uploading");
    setErrorMsg("");
    setResult(null);

    try {
      // Build multipart form with ALL files
      const formData = new FormData();
      for (const s of staged) {
        formData.append("files", s.file);
      }

      const res = await fetch("/api/batch-analyze", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setPhase("processing");

      // Open SSE connection to track progress
      openSSE(data.jobId, token);
    } catch (err) {
      setPhase("error");
      setErrorMsg(err instanceof Error ? err.message : "Upload failed");
    }
  }

  function openSSE(jobId: string, token: string) {
    // Close any existing SSE
    sseRef.current?.close();

    // Use SSE for real-time updates
    const url = `/api/job-status/${jobId}`;

    // SSE with Authorization header isn't supported by EventSource — use polling instead
    const poll = async () => {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const jobData: BatchJob = await res.json();
        setJob({ ...jobData });

        if (jobData.status === "done") {
          setPhase("done");
          if (jobData.result) setResult(jobData.result);
          return; // stop polling
        }
        if (jobData.status === "error") {
          setPhase("error");
          setErrorMsg(jobData.error || "Analysis failed");
          return;
        }

        // Continue polling
        setTimeout(poll, 700);
      } catch {
        setTimeout(poll, 1500); // retry on network error
      }
    };

    poll();
  }

  function reset() {
    sseRef.current?.close();
    setStaged([]);
    setPhase("idle");
    setJob(null);
    setResult(null);
    setErrorMsg("");
    setActiveTab("files");
  }

  // ─── Render ─────────────────────────────────────────────

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Batch Evidence Upload</h1>
          <p className={styles.pageSubtitle}>
            Upload all your evidence files at once. One AI analysis call processes
            your entire evidence set — faster, cheaper, and with cross-file context.
          </p>
        </div>
        {phase === "done" && result && (
          <Link href="/dashboard/report" className="btn btn-primary">
            Generate report →
          </Link>
        )}
      </div>

      {/* Architecture callout */}
      <div className={styles.archBanner}>
        <div className={styles.archStat}>
          <span className={styles.archNum}>1–3</span>
          <span className={styles.archLbl}>Gemini calls per batch</span>
        </div>
        <div className={styles.archDivider} />
        <div className={styles.archStat}>
          <span className={styles.archNum}>50</span>
          <span className={styles.archLbl}>Max files per batch</span>
        </div>
        <div className={styles.archDivider} />
        <div className={styles.archStat}>
          <span className={styles.archNum}>~60s</span>
          <span className={styles.archLbl}>Target processing time</span>
        </div>
        <div className={styles.archDivider} />
        <div className={styles.archStat}>
          <span className={styles.archNum}>90%</span>
          <span className={styles.archLbl}>API cost reduction</span>
        </div>
      </div>

      {/* ── IDLE / STAGING phase ── */}
      {(phase === "idle" || staged.length > 0) && phase !== "processing" && phase !== "done" && phase !== "uploading" && (
        <>
          {/* Drop zone */}
          <div
            className={`${styles.dropzone} ${dragging ? styles.dragging : ""}`}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            id="dropzone"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.txt"
              className={styles.fileInputHidden}
              onChange={(e) => e.target.files && addFiles(e.target.files)}
              id="file-input"
            />
            <div className={styles.dropzoneIcon}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="17 8 12 3 7 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div className={styles.dropzoneText}>
              <strong>Drop all your evidence files here</strong> or{" "}
              <span className={styles.browseLink}>browse</span>
            </div>
            <div className={styles.dropzoneHint}>
              PDF · PNG · JPG · DOCX · TXT — up to 50 files, 10MB each
            </div>
          </div>

          {/* Staged file list */}
          {staged.length > 0 && (
            <div className="card">
              <div className="card-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  <h2 style={{ fontSize: "var(--text-base)", fontWeight: "var(--font-semibold)" }}>
                    Evidence Bundle
                  </h2>
                  <span className="badge badge-blue">{staged.length} file{staged.length !== 1 ? "s" : ""}</span>
                </div>
                <div style={{ display: "flex", gap: "var(--space-2)" }}>
                  <button className="btn btn-secondary btn-sm" onClick={reset}>
                    Clear all
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={startBatchAnalysis}
                    id="analyze-batch-btn"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                      <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Analyze all {staged.length} file{staged.length !== 1 ? "s" : ""} →
                  </button>
                </div>
              </div>

              <div className={styles.stagedList}>
                {staged.map((s) => (
                  <div key={s.id} className={styles.stagedRow}>
                    <span className={styles.fileIcon}>{fileIcon(s.file.type)}</span>
                    <div className={styles.fileInfo}>
                      <span className={styles.fileName}>{s.file.name}</span>
                      <span className={styles.fileMeta}>{formatBytes(s.file.size)} · {s.file.type.split("/")[1]?.toUpperCase()}</span>
                    </div>
                    <button className={styles.removeBtn} onClick={() => removeFile(s.id)}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                    </button>
                  </div>
                ))}
              </div>

              <div className="card-footer" style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  className="btn btn-primary"
                  onClick={startBatchAnalysis}
                  style={{ minWidth: 200, justifyContent: "center" }}
                >
                  Analyze evidence bundle →
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── UPLOADING phase ── */}
      {phase === "uploading" && (
        <div className={styles.processingCard}>
          <div className={styles.spinnerWrap}>
            <svg className="animate-spin" width="40" height="40" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="var(--color-primary-100)" strokeWidth="3"/>
              <path d="M12 2a10 10 0 0 1 10 10" stroke="var(--color-primary-600)" strokeWidth="3" strokeLinecap="round"/>
            </svg>
          </div>
          <h2 className={styles.processingTitle}>Uploading {staged.length} files…</h2>
          <p className={styles.processingDesc}>Bundling your evidence for batch processing</p>
        </div>
      )}

      {/* ── PROCESSING phase ── */}
      {phase === "processing" && job && (
        <div className={styles.processingCard}>
          <div className={styles.processingHeader}>
            <div className={styles.spinnerWrap}>
              <svg className="animate-spin" width="40" height="40" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="var(--color-primary-100)" strokeWidth="3"/>
                <path d="M12 2a10 10 0 0 1 10 10" stroke="var(--color-primary-600)" strokeWidth="3" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <h2 className={styles.processingTitle}>Gemini 2.5 Flash is analyzing your evidence</h2>
              <p className={styles.processingDesc}>{job.currentStep}</p>
            </div>
          </div>

          {/* Progress bar */}
          <div className={styles.progressSection}>
            <div className={styles.progressMeta}>
              <span>Progress</span>
              <span>{job.progress}%</span>
            </div>
            <div className="progress-bar" style={{ height: "10px" }}>
              <div
                className="progress-bar-fill"
                style={{
                  width: `${job.progress}%`,
                  transition: "width 0.6s cubic-bezier(0.4,0,0.2,1)",
                }}
              />
            </div>
          </div>

          {/* Step indicators */}
          <div className={styles.stepsRow}>
            {[
              { key: "queued",        label: "Queued",           icon: "⏳" },
              { key: "preprocessing", label: "Preprocessing",    icon: "⚙️" },
              { key: "analyzing",     label: "AI Analysis",      icon: "🤖" },
              { key: "aggregating",   label: "Aggregating",      icon: "🔗" },
              { key: "done",          label: "Complete",         icon: "✅" },
            ].map((step, i, arr) => {
              const statuses = ["queued", "preprocessing", "analyzing", "aggregating", "done"];
              const currentIdx = statuses.indexOf(job.status);
              const stepIdx = statuses.indexOf(step.key);
              const isDone = stepIdx < currentIdx;
              const isActive = stepIdx === currentIdx;
              return (
                <div key={step.key} className={`${styles.stepPill} ${isDone ? styles.stepDone : isActive ? styles.stepActive : styles.stepPending}`}>
                  <span>{step.icon}</span>
                  <span>{step.label}</span>
                  {i < arr.length - 1 && <div className={styles.stepLine} />}
                </div>
              );
            })}
          </div>

          {/* Batch info */}
          {job.totalChunks > 0 && (
            <div className={styles.batchInfo}>
              <span>Batch {job.currentChunk} of {job.totalChunks}</span>
              <span>·</span>
              <span>{job.processedCount} of {job.fileCount} files processed</span>
              <span>·</span>
              <span className="badge badge-blue">Gemini 2.5 Flash</span>
            </div>
          )}
        </div>
      )}

      {/* ── ERROR phase ── */}
      {phase === "error" && (
        <div className="alert alert-error">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
            <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <div>
            <strong>Analysis failed:</strong> {errorMsg}
            <button className="btn btn-secondary btn-sm" style={{ marginLeft: "var(--space-4)" }} onClick={reset}>
              Try again
            </button>
          </div>
        </div>
      )}

      {/* ── DONE phase — Results ── */}
      {phase === "done" && result && (
        <div className={styles.resultsSection}>
          {/* Score hero */}
          <div className={styles.scoreBanner}>
            <div className={styles.scoreRingWrap}>
              <svg width="140" height="140" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="10"/>
                <circle
                  cx="60" cy="60" r="50" fill="none"
                  stroke="white"
                  strokeWidth="10"
                  strokeDasharray={`${2 * Math.PI * 50}`}
                  strokeDashoffset={`${2 * Math.PI * 50 * (1 - result.overallReadinessScore / 100)}`}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                  style={{ transition: "stroke-dashoffset 1.2s ease" }}
                />
              </svg>
              <div className={styles.scoreOverlay}>
                <span className={styles.scoreBig}>{result.overallReadinessScore}</span>
                <span className={styles.scoreSmall}>/100</span>
              </div>
            </div>

            <div className={styles.scoreMeta}>
              <h2 className={styles.scoreHeading}>
                {result.overallReadinessScore >= 80 ? "Strong" : result.overallReadinessScore >= 60 ? "Moderate" : "Needs Work"} Readiness
              </h2>
              <p className={styles.scoreSummary}>{result.batchSummary}</p>

              <div className={styles.scoreStats}>
                <div className={styles.scoreStat}>
                  <span className={styles.scoreStatNum} style={{ color: "var(--color-success)" }}>
                    {result.coveredControls.length}
                  </span>
                  <span className={styles.scoreStatLbl}>Controls covered</span>
                </div>
                <div className={styles.scoreStat}>
                  <span className={styles.scoreStatNum} style={{ color: "var(--color-warning)" }}>
                    {result.partialControls.length}
                  </span>
                  <span className={styles.scoreStatLbl}>Partial</span>
                </div>
                <div className={styles.scoreStat}>
                  <span className={styles.scoreStatNum} style={{ color: "var(--color-danger)" }}>
                    {result.missingControls.length}
                  </span>
                  <span className={styles.scoreStatLbl}>Missing</span>
                </div>
                <div className={styles.scoreStat}>
                  <span className={styles.scoreStatNum}>
                    {result.geminiCallsUsed || 1}
                  </span>
                  <span className={styles.scoreStatLbl}>Gemini calls used</span>
                </div>
              </div>
            </div>

            <div className={styles.scoreCta}>
              <Link href="/dashboard/report" className="btn btn-lg" style={{ background: "white", color: "var(--color-primary-700)", fontWeight: 700 }}>
                Download PDF report →
              </Link>
              <button className="btn btn-lg btn-ghost" style={{ color: "rgba(255,255,255,0.85)" }} onClick={reset}>
                Upload more files
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className={styles.tabBar}>
            {(["files", "controls", "gaps"] as const).map((tab) => (
              <button
                key={tab}
                className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ""}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === "files" ? `📁 Files (${result.fileClassifications.length})` :
                 tab === "controls" ? `✅ Controls (${result.coveredControls.length} covered)` :
                 `⚠️ Gaps (${result.criticalGaps.length})`}
              </button>
            ))}
          </div>

          {/* Tab: File classifications */}
          {activeTab === "files" && (
            <div className={styles.tabContent}>
              {result.fileClassifications.map((fc: FileClassification, i: number) => (
                <div key={i} className="card" style={{ marginBottom: "var(--space-3)" }}>
                  <div className="card-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                      <span style={{ fontSize: "1.5rem" }}>{fileIcon(fc.mimeType)}</span>
                      <div>
                        <div style={{ fontWeight: "var(--font-semibold)", fontSize: "var(--text-sm)" }}>{fc.fileName}</div>
                        <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{fc.category}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                      <div style={{
                        width: "48px", height: "6px", borderRadius: "3px",
                        background: "var(--color-bg-muted)", overflow: "hidden"
                      }}>
                        <div style={{
                          height: "100%", borderRadius: "3px",
                          background: scoreColor(fc.completenessScore),
                          width: `${fc.completenessScore}%`,
                        }} />
                      </div>
                      <span style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: scoreColor(fc.completenessScore) }}>
                        {fc.completenessScore}%
                      </span>
                    </div>
                  </div>
                  <div className="card-body">
                    <p style={{ fontSize: "var(--text-sm)", color: "var(--color-text-secondary)", marginBottom: "var(--space-3)" }}>
                      {fc.auditDescription}
                    </p>
                    <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
                      {fc.relevantControls?.map((ctrl: string) => (
                        <span key={ctrl} className="badge badge-blue" style={{ fontFamily: "var(--font-mono)", fontSize: "11px" }}>{ctrl}</span>
                      ))}
                    </div>
                    {fc.gaps?.length > 0 && (
                      <div style={{ marginTop: "var(--space-3)", padding: "var(--space-3)", background: "var(--color-warning-subtle)", borderRadius: "var(--radius-md)" }}>
                        {fc.gaps.map((g: string, j: number) => (
                          <div key={j} style={{ fontSize: "var(--text-xs)", color: "var(--color-text-secondary)" }}>⚠️ {g}</div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab: Controls */}
          {activeTab === "controls" && (
            <div className={styles.tabContent}>
              {result.coveredControls.length > 0 && (
                <div className="card" style={{ marginBottom: "var(--space-4)" }}>
                  <div className="card-header">
                    <h3 style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-success)" }}>
                      ✅ Covered Controls ({result.coveredControls.length})
                    </h3>
                  </div>
                  {result.coveredControls.map((ctrl, i) => (
                    <div key={i} className={styles.controlRow}>
                      <span className="badge badge-green" style={{ fontFamily: "var(--font-mono)", fontSize: "11px", flexShrink: 0 }}>{ctrl.id}</span>
                      <span style={{ flex: 1, fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>{ctrl.name}</span>
                      <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", flexShrink: 0 }}>via {ctrl.evidenceSource}</span>
                    </div>
                  ))}
                </div>
              )}

              {result.partialControls.length > 0 && (
                <div className="card" style={{ marginBottom: "var(--space-4)" }}>
                  <div className="card-header">
                    <h3 style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-warning)" }}>
                      ⚠️ Partial Controls ({result.partialControls.length})
                    </h3>
                  </div>
                  {result.partialControls.map((ctrl, i) => (
                    <div key={i} className={styles.controlRow}>
                      <span className="badge badge-yellow" style={{ fontFamily: "var(--font-mono)", fontSize: "11px", flexShrink: 0 }}>{ctrl.id}</span>
                      <span style={{ flex: 1, fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>{ctrl.name}</span>
                      <span style={{ fontSize: "var(--text-xs)", color: "var(--color-warning)", flexShrink: 0 }}>{ctrl.whatsMissing}</span>
                    </div>
                  ))}
                </div>
              )}

              {result.missingControls.length > 0 && (
                <div className="card">
                  <div className="card-header">
                    <h3 style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)", color: "var(--color-danger)" }}>
                      ❌ Missing Controls ({result.missingControls.length})
                    </h3>
                  </div>
                  {result.missingControls.map((ctrl, i) => (
                    <div key={i} className={styles.controlRow}>
                      <span className="badge badge-red" style={{ fontFamily: "var(--font-mono)", fontSize: "11px", flexShrink: 0 }}>{ctrl.id}</span>
                      <span style={{ flex: 1, fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>{ctrl.name}</span>
                      <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)", flexShrink: 0 }}>→ {ctrl.recommendedEvidence}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Tab: Gaps & Recommendations */}
          {activeTab === "gaps" && (
            <div className={styles.tabContent}>
              {result.criticalGaps.length > 0 && (
                <div className="card" style={{ marginBottom: "var(--space-4)", border: "1px solid var(--color-danger)", background: "var(--color-danger-subtle)" }}>
                  <div className="card-header">
                    <h3 style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-bold)", color: "var(--color-danger)" }}>
                      🚨 Critical Gaps
                    </h3>
                  </div>
                  <div className="card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                    {result.criticalGaps.map((gap, i) => (
                      <div key={i} style={{ display: "flex", gap: "var(--space-2)", fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>
                        <span style={{ color: "var(--color-danger)", flexShrink: 0 }}>✗</span>
                        {gap}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.recommendations.length > 0 && (
                <div className="card">
                  <div className="card-header">
                    <h3 style={{ fontSize: "var(--text-sm)", fontWeight: "var(--font-semibold)" }}>
                      💡 Recommendations
                    </h3>
                  </div>
                  <div className="card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                    {result.recommendations.map((rec, i) => (
                      <div key={i} style={{ display: "flex", gap: "var(--space-3)", fontSize: "var(--text-sm)", color: "var(--color-text-secondary)" }}>
                        <span className="badge badge-blue" style={{ fontSize: "10px", flexShrink: 0, minWidth: "22px", justifyContent: "center" }}>{i + 1}</span>
                        {rec}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="alert alert-info" style={{ marginTop: "var(--space-4)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                <span>
                  Estimated <strong>{result.estimatedWeeksToCompletion} weeks</strong> to full SOC 2 audit readiness based on current evidence.
                  {" "}<Link href="/dashboard/report" style={{ color: "inherit", textDecoration: "underline", fontWeight: 600 }}>Generate full audit report →</Link>
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tips row (idle state only) */}
      {phase === "idle" && staged.length === 0 && (
        <div className={styles.tipsGrid}>
          <div className={styles.tip}>
            <div className={styles.tipIcon}>🧠</div>
            <div>
              <strong>Holistic analysis:</strong> Gemini reads all your files together — it can spot contradictions between your policy docs and your logs that per-file analysis would miss.
            </div>
          </div>
          <div className={styles.tip}>
            <div className={styles.tipIcon}>⚡</div>
            <div>
              <strong>Batch efficiency:</strong> 50 files = 1–3 Gemini calls. Previously that was 50 separate calls. Same result, 90% lower cost.
            </div>
          </div>
          <div className={styles.tip}>
            <div className={styles.tipIcon}>🔒</div>
            <div>
              <strong>What to upload:</strong> Access control policies, infrastructure diagrams, audit logs, incident response plans, vendor agreements, monitoring screenshots.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

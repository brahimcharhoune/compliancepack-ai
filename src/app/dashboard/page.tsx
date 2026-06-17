"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./home.module.css";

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
  gaps: string[];
  activity: ActivityItem[];
}

const DEFAULT_MOCK_CONTROLS: ControlItem[] = [
  { controlId: "CC1.1", controlName: "Management Commitment", category: "Governance", status: "covered" },
  { controlId: "CC2.1", controlName: "Internal Communication", category: "Communication", status: "partial" },
  { controlId: "CC3.1", controlName: "Risk Identification", category: "Risk", status: "missing" },
  { controlId: "CC6.1", controlName: "Logical Access Controls", category: "Access", status: "covered" },
  { controlId: "CC6.6", controlName: "Unauthorized Access Prevention", category: "Access", status: "covered" },
  { controlId: "CC7.1", controlName: "Vulnerability Detection", category: "Operations", status: "partial" },
  { controlId: "CC7.2", controlName: "Security Event Monitoring", category: "Operations", status: "covered" },
  { controlId: "CC7.4", controlName: "Incident Response", category: "Operations", status: "missing" },
  { controlId: "CC8.1", controlName: "Change Management", category: "Change", status: "missing" },
  { controlId: "A1.1", controlName: "Availability Commitments", category: "Availability", status: "partial" },
];

const DEFAULT_MOCK_ACTIVITY: ActivityItem[] = [
  { icon: "📄", msg: "access_control_policy.pdf analyzed", time: "2 min ago", type: "success" },
  { icon: "🔍", msg: "AI detected 3 compliance gaps", time: "5 min ago", type: "warning" },
  { icon: "✅", msg: "CC6.1 control marked as covered", time: "12 min ago", type: "success" },
  { icon: "📤", msg: "infrastructure_diagram.png uploaded", time: "18 min ago", type: "info" },
  { icon: "📊", msg: "Project created: Acme Corp SOC 2", time: "1 hr ago", type: "info" },
];

export default function DashboardHome() {
  const [score, setScore] = useState(0);
  const [user, setUser] = useState<{ name: string; company: string } | null>(null);
  const [data, setData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem("cp_user");
    if (userData) setUser(JSON.parse(userData));

    const token = localStorage.getItem("cp_token");
    if (!token) {
      setLoading(false);
      // Fallback transition
      const timer = setTimeout(() => setScore(72), 300);
      return () => clearTimeout(timer);
    }

    async function fetchStats() {
      try {
        const res = await fetch("/api/dashboard/stats", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          setData(json);
          // Animate score from database
          setTimeout(() => setScore(json.project?.overallScore ?? 0), 200);
        } else {
          // Fallback animation
          setTimeout(() => setScore(72), 300);
        }
      } catch (err) {
        console.error("Failed to load live dashboard stats:", err);
        setTimeout(() => setScore(72), 300);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  // Determine variables based on live vs mock fallback
  const dbConnected = data?.dbActive ?? false;
  const isMock = !data;
  
  const filesCount = data ? data.stats.filesCount : 8;
  const controls = data ? data.controls : DEFAULT_MOCK_CONTROLS;
  const activity = data ? data.activity : DEFAULT_MOCK_ACTIVITY;
  const gaps = data ? data.gaps : [
    "MFA requirement not explicitly documented",
    "No multi-factor authentication requirement specified",
    "Encryption in transit not explicitly shown",
    "Backup infrastructure not depicted"
  ];
  
  const covered = controls.filter((c) => c.status === "covered").length;
  const partial = controls.filter((c) => c.status === "partial").length;
  const missing = controls.filter((c) => c.status === "missing").length;
  const total = controls.length;

  const circumference = 2 * Math.PI * 50;
  const offset = circumference - (score / 100) * circumference;

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "60vh", flexDirection: "column", gap: "var(--space-4)" }}>
        <svg className="animate-spin" width="36" height="36" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="rgba(37,99,235,0.2)" strokeWidth="3" />
          <path d="M12 2a10 10 0 0 1 10 10" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--text-sm)" }}>Loading compliance posture...</span>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
            Welcome back, {user?.name?.split(" ")[0] || "there"} 👋
            {dbConnected ? (
              <span className="badge badge-green" style={{ fontSize: "11px", fontWeight: "normal" }}>Supabase Connected</span>
            ) : (
              <span className="badge badge-yellow" style={{ fontSize: "11px", fontWeight: "normal" }}>Demo Mode (In-Memory)</span>
            )}
          </h1>
          <p className={styles.pageSubtitle}>
            {user?.company || "Your company"} — {data?.project?.name || "SOC 2 Readiness Pack"}
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link href="/dashboard/upload" className="btn btn-secondary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="17 8 12 3 7 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            Upload files
          </Link>
          <Link href="/dashboard/report" className="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Generate report
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className={styles.statsRow}>
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className={`stat-icon stat-icon-blue`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            {!isMock && filesCount > 0 && <span className="badge badge-blue">Real-time</span>}
          </div>
          <div className="stat-number">{filesCount}</div>
          <div className="stat-label">Files uploaded</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className={`stat-icon stat-icon-green`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span className="badge badge-green">{covered}/{total}</span>
          </div>
          <div className="stat-number">{covered}</div>
          <div className="stat-label">Controls covered</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className={`stat-icon stat-icon-yellow`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </div>
            <span className="badge badge-yellow">{missing > 0 ? "Needs attention" : "Excellent"}</span>
          </div>
          <div className="stat-number">{missing}</div>
          <div className="stat-label">Gaps detected</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div className={`stat-icon stat-icon-blue`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><polyline points="12 6 12 12 16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            </div>
            <span className="badge badge-blue">~48 hrs</span>
          </div>
          <div className="stat-number">2d</div>
          <div className="stat-label">Est. to completion</div>
        </div>
      </div>

      {/* Main grid */}
      <div className={styles.mainGrid}>
        {/* Readiness Score */}
        <div className={`card ${styles.scoreCard}`}>
          <div className="card-header">
            <h2 className={styles.cardTitle}>Overall Readiness Score</h2>
          </div>
          <div className="card-body">
            <div className={styles.scoreSection}>
              <div className={styles.scoreRingWrap}>
                <svg width="140" height="140" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-bg-muted)" strokeWidth="10"/>
                  <circle
                    cx="60" cy="60" r="50" fill="none"
                    stroke={score >= 80 ? "var(--color-success)" : score >= 60 ? "#f59e0b" : "var(--color-danger)"}
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    transform="rotate(-90 60 60)"
                    style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)" }}
                  />
                </svg>
                <div className={styles.scoreCenterText}>
                  <span className={styles.scoreValue}>{score}</span>
                  <span className={styles.scoreMax}>/100</span>
                </div>
              </div>

              <div className={styles.scoreLegend}>
                <div className={styles.legendItem}>
                  <div className={`${styles.legendDot} ${styles.legendDotGreen}`} />
                  <span>Covered</span>
                  <strong>{covered} controls</strong>
                </div>
                <div className={styles.legendItem}>
                  <div className={`${styles.legendDot} ${styles.legendDotYellow}`} />
                  <span>Partial</span>
                  <strong>{partial} controls</strong>
                </div>
                <div className={styles.legendItem}>
                  <div className={`${styles.legendDot} ${styles.legendDotRed}`} />
                  <span>Missing</span>
                  <strong>{missing} controls</strong>
                </div>
              </div>
            </div>

            <div className={styles.progressSection}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted">{data?.project?.framework || "SOC 2"} Completion</span>
                <span className="text-sm font-semibold">{total > 0 ? Math.round((covered / total) * 100) : 0}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${total > 0 ? (covered / total) * 100 : 0}%` }}
                />
              </div>
            </div>

            <Link href="/dashboard/report" className="btn btn-primary" style={{width: "100%", justifyContent: "center"}}>
              Generate audit report →
            </Link>
          </div>
        </div>

        {/* SOC 2 Controls Checklist */}
        <div className={`card ${styles.controlsCard}`}>
          <div className="card-header flex items-center justify-between">
            <h2 className={styles.cardTitle}>{data?.project?.framework || "SOC 2"} Controls Checklist</h2>
            <span className="badge badge-blue">{total} controls</span>
          </div>
          <div className={styles.controlsList}>
            {controls.map((ctrl) => (
              <div key={ctrl.controlId} className={styles.controlRow}>
                <div className={`${styles.ctrlStatus} ${styles[`ctrlStatus_${ctrl.status}`]}`}>
                  {ctrl.status === "covered" ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  ) : ctrl.status === "partial" ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
                  ) : (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
                  )}
                </div>
                <span className={styles.ctrlId}>{ctrl.controlId}</span>
                <span className={styles.ctrlName}>{ctrl.controlName}</span>
                <span className={`badge ${ctrl.status === "covered" ? "badge-green" : ctrl.status === "partial" ? "badge-yellow" : "badge-red"}`}>
                  {ctrl.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className={`card ${styles.activityCard}`}>
          <div className="card-header">
            <h2 className={styles.cardTitle}>Recent Activity</h2>
          </div>
          <div className={styles.activityList}>
            {activity.map((item, i) => (
              <div key={i} className={styles.activityItem}>
                <span className={styles.activityIcon}>{item.icon}</span>
                <div className={styles.activityContent}>
                  <span className={styles.activityMsg}>{item.msg}</span>
                  <span className={styles.activityTime}>{item.time}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="card-footer">
            <Link href="/dashboard/upload" className="btn btn-secondary btn-sm" style={{width: "100%", justifyContent: "center"}}>
              Upload more evidence →
            </Link>
          </div>
        </div>
      </div>

      {/* Alert banner */}
      {missing > 0 && (
        <div className="alert alert-warning" style={{marginTop: "var(--space-6)"}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" strokeWidth="2"/></svg>
          <div>
            <strong>{missing} readiness gap(s) detected.</strong>
            {isMock ? (
              <span> Upload incident response documentation, change management procedures, and availability SLA documents to improve your readiness score.</span>
            ) : (
              <span> Upload more evidence documents mapping to the missing controls listed above to increase your readiness score.</span>
            )}
            {" "}<Link href="/dashboard/upload" style={{color: "inherit", textDecoration: "underline", fontWeight: 600}}>Upload now →</Link>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// Data Store — Supabase PostgreSQL with in-memory fallback
// All functions are async. When Supabase env vars are present,
// data is persisted to PostgreSQL. Otherwise falls back to a
// module-level Map store (dev / no-DB mode).
// ============================================================

import { getSupabase, isDbConfigured } from "./supabase";
import { DocumentAnalysis } from "./gemini";

// ─── Shared Types ──────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  company: string;
  plan: "starter" | "pro" | "deal";
  createdAt: Date;
}

export interface Project {
  id: string;
  userId: string;
  name: string;
  framework: "SOC2" | "ISO27001";
  status: "in_progress" | "completed" | "archived";
  overallScore: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface UploadedFile {
  id: string;
  projectId: string;
  userId: string;
  originalName: string;
  size: number;
  type: string;
  content?: string; // base64 — held in memory only, not persisted
  uploadedAt: Date;
  analysisStatus: "pending" | "analyzing" | "done" | "error";
  analysis?: DocumentAnalysis;
}

export interface ControlCoverage {
  controlId: string;
  controlName: string;
  category: string;
  status: "covered" | "partial" | "missing";
  fileIds: string[];
}

// ─── In-memory fallback stores ─────────────────────────────

const _users = new Map<string, User>();
const _projects = new Map<string, Project>();
const _files = new Map<string, UploadedFile>();

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// ─── Row mappers (DB → interface) ──────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToUser(row: any): User {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    name: row.name,
    company: row.company,
    plan: row.plan ?? "starter",
    createdAt: new Date(row.created_at),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToProject(row: any): Project {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    framework: row.framework ?? "SOC2",
    status: row.status ?? "in_progress",
    overallScore: row.overall_score ?? 0,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToFile(row: any): UploadedFile {
  return {
    id: row.id,
    projectId: row.project_id,
    userId: row.user_id,
    originalName: row.original_name,
    size: row.size,
    type: row.type,
    uploadedAt: new Date(row.uploaded_at),
    analysisStatus: row.analysis_status ?? "pending",
    analysis: row.analysis ?? undefined,
  };
}

// ─── User operations ───────────────────────────────────────

export async function createUser(
  email: string,
  passwordHash: string,
  name: string,
  company: string
): Promise<User> {
  const id = generateId();
  const user: User = {
    id,
    email,
    passwordHash,
    name,
    company,
    plan: "starter",
    createdAt: new Date(),
  };

  const db = getSupabase();
  if (db) {
    const { error } = await db.from("users").insert({
      id,
      email,
      password_hash: passwordHash,
      name,
      company,
      plan: "starter",
    });
    if (error) {
      console.error("[Store] createUser error:", error.message);
      throw new Error(error.message);
    }
  } else {
    _users.set(id, user);
  }

  return user;
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const db = getSupabase();
  if (db) {
    const { data, error } = await db
      .from("users")
      .select("*")
      .eq("email", email)
      .maybeSingle();
    if (error) {
      console.error("[Store] getUserByEmail error:", error.message);
      return undefined;
    }
    return data ? rowToUser(data) : undefined;
  }
  return Array.from(_users.values()).find((u) => u.email === email);
}

export async function getUserById(id: string): Promise<User | undefined> {
  const db = getSupabase();
  if (db) {
    const { data, error } = await db
      .from("users")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      console.error("[Store] getUserById error:", error.message);
      return undefined;
    }
    return data ? rowToUser(data) : undefined;
  }
  return _users.get(id);
}

// ─── Project operations ────────────────────────────────────

export async function createProject(
  userId: string,
  name: string,
  framework: "SOC2" | "ISO27001" = "SOC2"
): Promise<Project> {
  const id = generateId();
  const project: Project = {
    id,
    userId,
    name,
    framework,
    status: "in_progress",
    overallScore: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const db = getSupabase();
  if (db) {
    const { error } = await db.from("projects").insert({
      id,
      user_id: userId,
      name,
      framework,
      status: "in_progress",
      overall_score: 0,
    });
    if (error) {
      console.error("[Store] createProject error:", error.message);
      throw new Error(error.message);
    }
  } else {
    _projects.set(id, project);
  }

  return project;
}

export async function getProjectsByUser(userId: string): Promise<Project[]> {
  const db = getSupabase();
  if (db) {
    const { data, error } = await db
      .from("projects")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[Store] getProjectsByUser error:", error.message);
      return [];
    }
    return (data ?? []).map(rowToProject);
  }
  return Array.from(_projects.values()).filter((p) => p.userId === userId);
}

export async function getProjectById(id: string): Promise<Project | undefined> {
  const db = getSupabase();
  if (db) {
    const { data, error } = await db
      .from("projects")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      console.error("[Store] getProjectById error:", error.message);
      return undefined;
    }
    return data ? rowToProject(data) : undefined;
  }
  return _projects.get(id);
}

export async function updateProjectScore(
  projectId: string,
  score: number
): Promise<void> {
  const db = getSupabase();
  if (db) {
    const { error } = await db
      .from("projects")
      .update({ overall_score: score, updated_at: new Date().toISOString() })
      .eq("id", projectId);
    if (error) console.error("[Store] updateProjectScore error:", error.message);
  } else {
    const p = _projects.get(projectId);
    if (p) {
      p.overallScore = score;
      p.updatedAt = new Date();
      _projects.set(projectId, p);
    }
  }
}

// ─── File operations ───────────────────────────────────────

export async function storeFile(
  projectId: string,
  userId: string,
  name: string,
  size: number,
  type: string,
  content: string // base64 — stored in memory only, NOT persisted to DB
): Promise<UploadedFile> {
  const id = generateId();
  const file: UploadedFile = {
    id,
    projectId,
    userId,
    originalName: name,
    size,
    type,
    content, // kept in memory for immediate Gemini use
    uploadedAt: new Date(),
    analysisStatus: "pending",
  };

  const db = getSupabase();
  if (db) {
    const { error } = await db.from("uploaded_files").insert({
      id,
      project_id: projectId,
      user_id: userId,
      original_name: name,
      size,
      type,
      analysis_status: "pending",
    });
    if (error) {
      console.error("[Store] storeFile error:", error.message);
      throw new Error(error.message);
    }
    // Keep in memory so callers can still read content within same request
    _files.set(id, file);
  } else {
    _files.set(id, file);
  }

  return file;
}

export async function getFilesByProject(projectId: string): Promise<UploadedFile[]> {
  const db = getSupabase();
  if (db) {
    const { data, error } = await db
      .from("uploaded_files")
      .select("*")
      .eq("project_id", projectId)
      .order("uploaded_at", { ascending: false });
    if (error) {
      console.error("[Store] getFilesByProject error:", error.message);
      return [];
    }
    return (data ?? []).map(rowToFile);
  }
  return Array.from(_files.values()).filter((f) => f.projectId === projectId);
}

export async function getFilesByUser(userId: string): Promise<UploadedFile[]> {
  const db = getSupabase();
  if (db) {
    const { data, error } = await db
      .from("uploaded_files")
      .select("*")
      .eq("user_id", userId)
      .order("uploaded_at", { ascending: false });
    if (error) {
      console.error("[Store] getFilesByUser error:", error.message);
      return [];
    }
    return (data ?? []).map(rowToFile);
  }
  return Array.from(_files.values()).filter((f) => f.userId === userId);
}

export async function updateFileAnalysis(
  fileId: string,
  analysis: DocumentAnalysis,
  status: "done" | "error" = "done"
): Promise<void> {
  const db = getSupabase();
  if (db) {
    const { error } = await db
      .from("uploaded_files")
      .update({ analysis, analysis_status: status })
      .eq("id", fileId);
    if (error) console.error("[Store] updateFileAnalysis error:", error.message);
  }
  // Always update in-memory too (for same-request reads)
  const f = _files.get(fileId);
  if (f) {
    f.analysis = analysis;
    f.analysisStatus = status;
    _files.set(fileId, f);
  }
}

export async function setFileAnalyzing(fileId: string): Promise<void> {
  const db = getSupabase();
  if (db) {
    const { error } = await db
      .from("uploaded_files")
      .update({ analysis_status: "analyzing" })
      .eq("id", fileId);
    if (error) console.error("[Store] setFileAnalyzing error:", error.message);
  }
  const f = _files.get(fileId);
  if (f) {
    f.analysisStatus = "analyzing";
    _files.set(fileId, f);
  }
}

// ─── SOC 2 Controls ────────────────────────────────────────

export const SOC2_CONTROLS: Omit<ControlCoverage, "status" | "fileIds">[] = [
  { controlId: "CC1.1", controlName: "Management Commitment",        category: "Governance" },
  { controlId: "CC1.2", controlName: "Board Oversight",              category: "Governance" },
  { controlId: "CC2.1", controlName: "Internal Communication",       category: "Communication" },
  { controlId: "CC3.1", controlName: "Risk Identification",          category: "Risk Assessment" },
  { controlId: "CC3.2", controlName: "Risk Analysis",                category: "Risk Assessment" },
  { controlId: "CC6.1", controlName: "Logical Access Controls",      category: "Logical Access" },
  { controlId: "CC6.2", controlName: "New Infrastructure Authorization", category: "Logical Access" },
  { controlId: "CC6.3", controlName: "Access Removal",               category: "Logical Access" },
  { controlId: "CC6.6", controlName: "Unauthorized Access Prevention", category: "Logical Access" },
  { controlId: "CC6.7", controlName: "Data Transmission Controls",   category: "Logical Access" },
  { controlId: "CC7.1", controlName: "Vulnerability Detection",      category: "System Operations" },
  { controlId: "CC7.2", controlName: "Security Event Monitoring",    category: "System Operations" },
  { controlId: "CC7.4", controlName: "Incident Response",            category: "System Operations" },
  { controlId: "CC8.1", controlName: "Change Management",            category: "Change Management" },
  { controlId: "CC9.1", controlName: "Risk Mitigation",              category: "Risk Mitigation" },
  { controlId: "A1.1",  controlName: "Availability Commitments",     category: "Availability" },
  { controlId: "A1.2",  controlName: "Performance Monitoring",       category: "Availability" },
];

export async function computeControlCoverage(
  projectId: string
): Promise<ControlCoverage[]> {
  const projectFiles = await getFilesByProject(projectId);
  const analyses = projectFiles
    .filter((f) => f.analysis)
    .map((f) => f.analysis!);

  const mappedControls = new Set(analyses.flatMap((a) => a.controlsMapped));

  return SOC2_CONTROLS.map((control) => {
    const isMapped = mappedControls.has(control.controlId);
    const partialMatch = analyses.some((a) =>
      a.results.some((r) =>
        r.category.toLowerCase().includes(control.category.toLowerCase())
      )
    );
    return {
      ...control,
      status: isMapped ? "covered" : partialMatch ? "partial" : "missing",
      fileIds: projectFiles
        .filter((f) => f.analysis?.controlsMapped.includes(control.controlId))
        .map((f) => f.id),
    };
  });
}

// ─── Helpers ──────────────────────────────────────────────

export function safeUser(user: User) {
  const { passwordHash: _, ...safe } = user;
  return safe;
}

export function isSupabaseActive(): boolean {
  return isDbConfigured();
}

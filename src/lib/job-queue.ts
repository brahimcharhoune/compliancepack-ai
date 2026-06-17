// ============================================================
// Batch Job Queue — Supabase with In-Memory Fallback
// ============================================================

import { getSupabase, isDbConfigured } from "./supabase";
import { BatchAnalysisResult } from "./batch-processor";
import { DocumentAnalysis } from "./gemini";

export type JobStatus =
  | "queued"
  | "preprocessing"
  | "analyzing"
  | "aggregating"
  | "done"
  | "error";

export interface BatchJob {
  id: string;
  userId: string;
  projectId: string;
  status: JobStatus;
  progress: number; // 0–100
  fileCount: number;
  processedCount: number;
  currentStep: string;
  currentChunk: number;
  totalChunks: number;
  result?: BatchAnalysisResult;
  error?: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface QueuedFile {
  fileName: string;
  mimeType: string;
  base64: string;
  size: number;
}

// ─── In-memory stores ──────────────────────────────────────
const jobs = new Map<string, BatchJob>();
const jobFiles = new Map<string, QueuedFile[]>();

// ─── Row mappers (DB → interface) ──────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToJob(row: any): BatchJob {
  return {
    id: row.id,
    userId: row.user_id,
    projectId: row.project_id,
    status: row.status as JobStatus,
    progress: row.progress ?? 0,
    fileCount: row.file_count ?? 0,
    processedCount: row.processed_count ?? 0,
    currentStep: row.current_step ?? "",
    currentChunk: 0,
    totalChunks: 0,
    result: row.result ?? undefined,
    error: row.error ?? undefined,
    createdAt: new Date(row.created_at),
    completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
  };
}

// ─── Job lifecycle ─────────────────────────────────────────

export async function createJob(
  userId: string,
  projectId: string,
  files: QueuedFile[]
): Promise<BatchJob> {
  const id = `job-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  const job: BatchJob = {
    id,
    userId,
    projectId,
    status: "queued",
    progress: 0,
    fileCount: files.length,
    processedCount: 0,
    currentStep: "Queued — waiting to start",
    currentChunk: 0,
    totalChunks: 0,
    createdAt: new Date(),
  };

  jobs.set(id, job);
  jobFiles.set(id, files);

  const db = getSupabase();
  if (db) {
    const { error } = await db.from("batch_jobs").insert({
      id,
      user_id: userId,
      project_id: projectId,
      status: "queued",
      progress: 0,
      file_count: files.length,
      processed_count: 0,
      current_step: "Queued — waiting to start",
    });
    if (error) {
      console.error("[JobQueue] createJob DB insert error:", error.message);
    }
  }

  // Kick off background processing (non-blocking — fire and forget)
  setImmediate(() => processJob(id));

  return job;
}

export async function getJob(id: string): Promise<BatchJob | undefined> {
  const db = getSupabase();
  if (db) {
    const { data, error } = await db
      .from("batch_jobs")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      console.error("[JobQueue] getJob error:", error.message);
      return undefined;
    }
    return data ? rowToJob(data) : undefined;
  }
  return jobs.get(id);
}

export async function updateJob(id: string, patch: Partial<BatchJob>): Promise<void> {
  const job = jobs.get(id);
  if (job) {
    jobs.set(id, { ...job, ...patch });
  }

  const db = getSupabase();
  if (db) {
    // Map fields carefully to match table schema
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const dbPatch: any = {};
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.progress !== undefined) dbPatch.progress = patch.progress;
    if (patch.fileCount !== undefined) dbPatch.file_count = patch.fileCount;
    if (patch.processedCount !== undefined) dbPatch.processed_count = patch.processedCount;
    if (patch.currentStep !== undefined) dbPatch.current_step = patch.currentStep;
    if (patch.result !== undefined) dbPatch.result = patch.result;
    if (patch.error !== undefined) dbPatch.error = patch.error;
    if (patch.completedAt !== undefined) {
      dbPatch.completed_at = patch.completedAt instanceof Date ? patch.completedAt.toISOString() : patch.completedAt;
    }

    if (Object.keys(dbPatch).length > 0) {
      const { error } = await db
        .from("batch_jobs")
        .update(dbPatch)
        .eq("id", id);
      if (error) {
        console.error("[JobQueue] updateJob error:", error.message);
      }
    }
  }
}

export function getJobFiles(id: string): QueuedFile[] {
  return jobFiles.get(id) ?? [];
}

// ─── Background processor ──────────────────────────────────

async function processJob(jobId: string): Promise<void> {
  const { processBatch } = await import("./batch-processor");

  try {
    const files = getJobFiles(jobId);
    if (!files.length) {
      await updateJob(jobId, { status: "error", error: "No files to process" });
      return;
    }

    await updateJob(jobId, {
      status: "preprocessing",
      progress: 5,
      currentStep: "Preprocessing files and building evidence bundle…",
    });

    const result = await processBatch(jobId, files);

    // Persist each file and its corresponding analysis in the database
    try {
      const { storeFile, updateFileAnalysis, getFilesByProject, updateProjectScore } = await import("./store");
      const job = await getJob(jobId);
      if (job && result.fileClassifications) {
        for (const fileClassification of result.fileClassifications) {
          const matchingQueuedFile = files.find((f) => f.fileName === fileClassification.fileName);
          const size = matchingQueuedFile?.size ?? 0;
          const mimeType = matchingQueuedFile?.mimeType ?? "application/octet-stream";
          const base64 = matchingQueuedFile?.base64 ?? "";

          // 1. Save file to the database
          const storedFile = await storeFile(
            job.projectId,
            job.userId,
            fileClassification.fileName,
            size,
            mimeType,
            base64
          );

          // 2. Parse into DocumentAnalysis
          const documentAnalysis: DocumentAnalysis = {
            fileName: fileClassification.fileName,
            fileType: mimeType,
            overallScore: fileClassification.completenessScore,
            summary: fileClassification.auditDescription,
            controlsMapped: fileClassification.relevantControls,
            criticalGaps: fileClassification.gaps,
            results: [
              {
                category: fileClassification.category,
                confidence: 0.9,
                evidencePoints: fileClassification.evidencePoints,
                gaps: fileClassification.gaps,
                suggestions: [],
                auditDescription: fileClassification.auditDescription,
                completenessScore: fileClassification.completenessScore,
              },
            ],
          };

          // 3. Save analysis to the database
          await updateFileAnalysis(storedFile.id, documentAnalysis, "done");
        }

        // 4. Update the project score based on all analyzed files
        const projectFiles = await getFilesByProject(job.projectId);
        const analyzedFiles = projectFiles.filter((f) => f.analysis);
        if (analyzedFiles.length > 0) {
          const avgScore = Math.round(
            analyzedFiles.reduce((sum, f) => sum + (f.analysis?.overallScore || 0), 0) /
              analyzedFiles.length
          );
          await updateProjectScore(job.projectId, avgScore);
        }
      }
    } catch (dbErr) {
      console.error("[JobQueue] Failed to save batch files/analyses to DB:", dbErr);
    }

    await updateJob(jobId, {
      status: "done",
      progress: 100,
      currentStep: "Analysis complete",
      result,
      processedCount: files.length,
      completedAt: new Date(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error(`[JobQueue] Job ${jobId} failed:`, message);
    await updateJob(jobId, {
      status: "error",
      error: message,
      currentStep: "Analysis failed",
      completedAt: new Date(),
    });
  }
}

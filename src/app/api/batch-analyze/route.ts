import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { createJob, QueuedFile } from "@/lib/job-queue";
import { getProjectsByUser, createProject } from "@/lib/store";

const ALLOWED_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB per file
const MAX_FILES = 50;

export async function POST(request: NextRequest) {
  try {
    // ── Auth ──────────────────────────────────────────────
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
    }

    const userId = payload.userId;

    // ── Parse multipart form ──────────────────────────────
    const formData = await request.formData();
    const rawFiles = formData.getAll("files") as File[];
    const projectId = formData.get("projectId") as string | null;

    if (!rawFiles || rawFiles.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    if (rawFiles.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Maximum ${MAX_FILES} files per batch` },
        { status: 400 }
      );
    }

    // ── Validate each file ────────────────────────────────
    const validationErrors: string[] = [];
    for (const file of rawFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        validationErrors.push(`${file.name}: unsupported type (${file.type})`);
      }
      if (file.size > MAX_FILE_SIZE) {
        validationErrors.push(`${file.name}: exceeds 10MB limit`);
      }
    }

    if (validationErrors.length > 0) {
      return NextResponse.json(
        { error: "Validation failed", details: validationErrors },
        { status: 400 }
      );
    }

    // ── Get or create project ──────────────────────────────
    let targetProjectId = projectId;
    if (!targetProjectId) {
      const userProjects = await getProjectsByUser(userId);
      if (userProjects.length > 0) {
        targetProjectId = userProjects[0].id;
      } else {
        const newProject = await createProject(userId, "My SOC 2 Pack");
        targetProjectId = newProject.id;
      }
    }

    // ── Convert files to base64 ────────────────────────────
    const queuedFiles: QueuedFile[] = [];
    for (const file of rawFiles) {
      const arrayBuffer = await file.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      queuedFiles.push({
        fileName: file.name,
        mimeType: file.type,
        base64,
        size: file.size,
      });
    }

    // ── Create job (non-blocking — processes in background) ─
    const job = await createJob(userId, targetProjectId, queuedFiles);

    return NextResponse.json({
      jobId: job.id,
      projectId: targetProjectId,
      fileCount: queuedFiles.length,
      status: job.status,
      message: `Batch of ${queuedFiles.length} file(s) queued for analysis`,
    });
  } catch (error) {
    console.error("[BatchAnalyze] Error:", error);
    return NextResponse.json(
      { error: "Failed to start batch analysis" },
      { status: 500 }
    );
  }
}

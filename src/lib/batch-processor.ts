// ============================================================
// Batch Processor — Core Engine
// Handles: chunking, multimodal Gemini calls, aggregation
// ============================================================

import { updateJob, getJobFiles, QueuedFile } from "./job-queue";

// ─── Types ─────────────────────────────────────────────────

export interface FileClassification {
  fileName: string;
  mimeType: string;
  category: string;
  relevantControls: string[];
  completenessScore: number;
  evidencePoints: string[];
  gaps: string[];
  auditDescription: string;
}

export interface ControlEntry {
  id: string;
  name: string;
  evidenceSource: string;
  confidence: number;
}

export interface PartialControlEntry {
  id: string;
  name: string;
  whatsMissing: string;
  evidenceSource?: string;
}

export interface MissingControlEntry {
  id: string;
  name: string;
  recommendedEvidence: string;
}

export interface BatchAnalysisResult {
  overallReadinessScore: number;
  batchSummary: string;
  executiveSummary: string;
  coveredControls: ControlEntry[];
  partialControls: PartialControlEntry[];
  missingControls: MissingControlEntry[];
  criticalGaps: string[];
  fileClassifications: FileClassification[];
  recommendations: string[];
  estimatedWeeksToCompletion: number;
  filesAnalyzed: number;
  totalChunks: number;
  geminiCallsUsed: number;
}

// A single chunk sent to Gemini in one API call
interface FileChunk {
  index: number;
  files: QueuedFile[];
  totalBase64Size: number;
}

// ─── Constants ─────────────────────────────────────────────

// Max base64 bytes per Gemini inline-data request (~15MB safe limit)
const MAX_CHUNK_BYTES = 15 * 1024 * 1024;

// Retry config
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1500;

// ─── File type grouping ────────────────────────────────────

function categorizeFile(fileName: string, mimeType: string): string {
  const name = fileName.toLowerCase();
  if (mimeType === "application/pdf" || name.endsWith(".pdf")) {
    if (name.includes("policy") || name.includes("procedure") || name.includes("standard"))
      return "Policy & Procedure";
    if (name.includes("incident") || name.includes("ir-"))
      return "Incident Response";
    if (name.includes("vendor") || name.includes("third"))
      return "Vendor Management";
    return "Documentation";
  }
  if (mimeType.startsWith("image/")) {
    if (name.includes("diagram") || name.includes("architecture") || name.includes("infra"))
      return "Infrastructure Diagram";
    if (name.includes("screenshot") || name.includes("config"))
      return "Configuration Evidence";
    return "Visual Evidence";
  }
  if (mimeType === "text/plain" || name.endsWith(".log") || name.endsWith(".txt")) {
    if (name.includes("log") || name.includes("audit") || name.includes("monitor"))
      return "Audit Log";
    return "Text Evidence";
  }
  return "Supporting Document";
}

// ─── Chunking logic ────────────────────────────────────────

function buildChunks(files: QueuedFile[]): FileChunk[] {
  const chunks: FileChunk[] = [];
  let currentFiles: QueuedFile[] = [];
  let currentSize = 0;

  for (const file of files) {
    const fileSize = file.base64.length;

    if (currentSize + fileSize > MAX_CHUNK_BYTES && currentFiles.length > 0) {
      chunks.push({
        index: chunks.length,
        files: currentFiles,
        totalBase64Size: currentSize,
      });
      currentFiles = [file];
      currentSize = fileSize;
    } else {
      currentFiles.push(file);
      currentSize += fileSize;
    }
  }

  if (currentFiles.length > 0) {
    chunks.push({
      index: chunks.length,
      files: currentFiles,
      totalBase64Size: currentSize,
    });
  }

  return chunks;
}

// ─── Gemini API call (with retry) ─────────────────────────

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

async function callGeminiWithRetry(
  parts: object[],
  attempt = 0
): Promise<string> {
  try {
    const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 8192,
          thinkingConfig: { thinkingBudget: 0 },
        },
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      // Retry on 429 (rate limit) or 503 (overloaded)
      if ((response.status === 429 || response.status === 503) && attempt < MAX_RETRIES) {
        const delay = RETRY_DELAY_MS * Math.pow(2, attempt);
        console.warn(`[Batch] Gemini ${response.status} — retrying in ${delay}ms (attempt ${attempt + 1})`);
        await new Promise((r) => setTimeout(r, delay));
        return callGeminiWithRetry(parts, attempt + 1);
      }
      throw new Error(`Gemini API ${response.status}: ${errBody.substring(0, 200)}`);
    }

    const data = await response.json();
    const text: string = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    return text;
  } catch (err) {
    if (attempt < MAX_RETRIES) {
      const delay = RETRY_DELAY_MS * Math.pow(2, attempt);
      await new Promise((r) => setTimeout(r, delay));
      return callGeminiWithRetry(parts, attempt + 1);
    }
    throw err;
  }
}

// ─── Parse JSON safely from Gemini text output ─────────────

function extractJSON<T>(text: string): T | null {
  // Try direct parse first
  try {
    return JSON.parse(text) as T;
  } catch {
    // Extract from code blocks or raw JSON
    const match = text.match(/```(?:json)?\s*([\s\S]*?)```/) ||
                  text.match(/(\{[\s\S]*\})/);
    if (match) {
      try {
        return JSON.parse(match[1].trim()) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

// ─── Single chunk analysis prompt ─────────────────────────

const CHUNK_SYSTEM_PROMPT = `You are a senior SOC 2 and ISO 27001 compliance expert performing an evidence review for a startup seeking audit certification. Analyze the provided evidence files holistically — not file by file, but as a complete evidence set.

IMPORTANT RULES:
- Be precise and conservative — only claim what you can actually observe
- Map evidence to specific SOC 2 Trust Service Criteria (CC1.x – CC9.x, A1.x)  
- Identify ALL gaps, including subtle ones
- Do NOT fabricate evidence or assume controls are met without proof
- Return ONLY valid JSON — no markdown, no explanations outside JSON`;

const CHUNK_ANALYSIS_PROMPT = `
Analyze ALL files above as a unified compliance evidence set.

Return ONLY this exact JSON structure (no markdown fences):
{
  "overallReadinessScore": <integer 0-100>,
  "batchSummary": "<2-3 sentence summary of the evidence set>",
  "executiveSummary": "<professional 150-200 word audit-ready summary>",
  "coveredControls": [
    { "id": "<CC6.1>", "name": "<control name>", "evidenceSource": "<which file proves it>", "confidence": <0.0-1.0> }
  ],
  "partialControls": [
    { "id": "<CC7.1>", "name": "<control name>", "whatsMissing": "<specific missing element>", "evidenceSource": "<partial source>" }
  ],
  "missingControls": [
    { "id": "<CC8.1>", "name": "<control name>", "recommendedEvidence": "<what document to provide>" }
  ],
  "criticalGaps": ["<high-priority gap 1>", "<high-priority gap 2>"],
  "fileClassifications": [
    {
      "fileName": "<file name>",
      "mimeType": "<mime type>",
      "category": "<Policy & Procedure | Audit Log | Infrastructure Diagram | Configuration Evidence | Incident Response | Vendor Management | Supporting Document>",
      "relevantControls": ["CC6.1", "CC6.2"],
      "completenessScore": <integer 0-100>,
      "evidencePoints": ["<specific evidence found>"],
      "gaps": ["<specific gap in this document>"],
      "auditDescription": "<professional 1-2 sentence description for auditors>"
    }
  ],
  "recommendations": ["<actionable recommendation 1>", "<actionable recommendation 2>"],
  "estimatedWeeksToCompletion": <integer>
}`;

async function analyzeChunk(
  chunk: FileChunk,
  projectName: string
): Promise<BatchAnalysisResult> {
  const parts: object[] = [];

  // System context
  parts.push({
    text: `${CHUNK_SYSTEM_PROMPT}\n\nClient: ${projectName}\nEvidence bundle: ${chunk.files.length} file(s) in this batch\n`,
  });

  // Add each file as multimodal inline data
  for (const file of chunk.files) {
    const category = categorizeFile(file.fileName, file.mimeType);
    parts.push({ text: `\n=== [${category.toUpperCase()}] ${file.fileName} ===\n` });
    parts.push({
      inlineData: {
        mimeType: file.mimeType,
        data: file.base64,
      },
    });
  }

  // Final analysis instruction
  parts.push({ text: CHUNK_ANALYSIS_PROMPT });

  const rawText = await callGeminiWithRetry(parts);
  const parsed = extractJSON<BatchAnalysisResult>(rawText);

  if (!parsed) {
    console.error("[Batch] Failed to parse Gemini response:", rawText.substring(0, 500));
    throw new Error("Gemini returned invalid JSON — falling back to mock");
  }

  // Ensure arrays always exist
  return {
    overallReadinessScore: parsed.overallReadinessScore ?? 0,
    batchSummary: parsed.batchSummary ?? "",
    executiveSummary: parsed.executiveSummary ?? "",
    coveredControls: parsed.coveredControls ?? [],
    partialControls: parsed.partialControls ?? [],
    missingControls: parsed.missingControls ?? [],
    criticalGaps: parsed.criticalGaps ?? [],
    fileClassifications: parsed.fileClassifications ?? [],
    recommendations: parsed.recommendations ?? [],
    estimatedWeeksToCompletion: parsed.estimatedWeeksToCompletion ?? 8,
    filesAnalyzed: chunk.files.length,
    totalChunks: 1,
    geminiCallsUsed: 1,
  };
}

// ─── Multi-chunk aggregation call ─────────────────────────

async function aggregateChunkResults(
  results: BatchAnalysisResult[],
  projectName: string
): Promise<BatchAnalysisResult> {
  // Merge all controls
  const allCovered = results.flatMap((r) => r.coveredControls);
  const allPartial = results.flatMap((r) => r.partialControls);
  const allMissing = results.flatMap((r) => r.missingControls);
  const allGaps = [...new Set(results.flatMap((r) => r.criticalGaps))];
  const allClassifications = results.flatMap((r) => r.fileClassifications);
  const allRecommendations = [...new Set(results.flatMap((r) => r.recommendations))];

  // Deduplicate controls by ID, keeping highest confidence
  const coveredMap = new Map<string, ControlEntry>();
  for (const ctrl of allCovered) {
    const existing = coveredMap.get(ctrl.id);
    if (!existing || ctrl.confidence > existing.confidence) {
      coveredMap.set(ctrl.id, ctrl);
    }
  }

  // Remove from partial/missing if now covered
  const coveredIds = new Set(coveredMap.keys());
  const deduplicatedPartial = allPartial.filter((c) => !coveredIds.has(c.id));
  const partialIds = new Set(deduplicatedPartial.map((c) => c.id));
  const deduplicatedMissing = allMissing.filter(
    (c) => !coveredIds.has(c.id) && !partialIds.has(c.id)
  );

  // Weighted average score
  const totalFiles = results.reduce((s, r) => s + r.filesAnalyzed, 0);
  const weightedScore = results.reduce(
    (s, r) => s + r.overallReadinessScore * r.filesAnalyzed,
    0
  );
  const avgScore = Math.round(weightedScore / Math.max(totalFiles, 1));

  const totalChunks = results.length;
  const totalGeminiCalls = results.reduce((s, r) => s + r.geminiCallsUsed, 0) + 1; // +1 for this aggregation

  // Generate final summary with Gemini if available
  let executiveSummary = results[0]?.executiveSummary ?? "";
  if (GEMINI_API_KEY && results.length > 1) {
    try {
      const summaryPrompt = `
You are a SOC 2 compliance expert. Write a professional executive summary for "${projectName}".

Evidence analyzed: ${totalFiles} files across ${totalChunks} groups
Overall readiness score: ${avgScore}/100
Covered controls: ${[...coveredMap.keys()].join(", ")}
Critical gaps: ${allGaps.slice(0, 5).join(", ")}

Write a 200-250 word executive summary suitable for presentation to auditors. Start with the readiness score. Do NOT make false certification claims.`;

      const summaryText = await callGeminiWithRetry([{ text: summaryPrompt }]);
      if (summaryText.length > 50) executiveSummary = summaryText.trim();
    } catch {
      // Use first chunk's summary as fallback
    }
  }

  return {
    overallReadinessScore: avgScore,
    batchSummary: `Analyzed ${totalFiles} files across ${totalChunks} processing groups. ${coveredMap.size} controls covered, ${deduplicatedMissing.length} missing.`,
    executiveSummary,
    coveredControls: [...coveredMap.values()],
    partialControls: deduplicatedPartial,
    missingControls: deduplicatedMissing,
    criticalGaps: allGaps,
    fileClassifications: allClassifications,
    recommendations: allRecommendations.slice(0, 8),
    estimatedWeeksToCompletion: Math.max(...results.map((r) => r.estimatedWeeksToCompletion)),
    filesAnalyzed: totalFiles,
    totalChunks,
    geminiCallsUsed: totalGeminiCalls,
  };
}

// ─── Mock fallback (no API key) ───────────────────────────

function buildMockResult(files: QueuedFile[]): BatchAnalysisResult {
  const score = Math.floor(65 + Math.random() * 20);
  return {
    overallReadinessScore: score,
    batchSummary: `Analyzed ${files.length} evidence file(s). Good foundational controls with several gaps requiring attention before formal audit.`,
    executiveSummary: `DEMO MODE — Add your GEMINI_API_KEY to .env.local for real AI analysis.\n\nThis ${files.length}-file evidence bundle demonstrates moderate SOC 2 readiness (${score}/100). Access control and policy documentation appear strong. Key gaps include incident response procedures and formal change management documentation. Estimated 6-8 weeks to full audit readiness.`,
    coveredControls: [
      { id: "CC6.1", name: "Logical Access Controls", evidenceSource: files[0]?.fileName ?? "uploaded file", confidence: 0.87 },
      { id: "CC6.6", name: "Unauthorized Access Prevention", evidenceSource: files[0]?.fileName ?? "uploaded file", confidence: 0.78 },
      { id: "CC7.2", name: "Security Event Monitoring", evidenceSource: files[Math.min(1, files.length - 1)]?.fileName ?? "uploaded file", confidence: 0.71 },
    ],
    partialControls: [
      { id: "CC2.1", name: "Internal Communication", whatsMissing: "Communication policy not formally documented", evidenceSource: files[0]?.fileName },
      { id: "CC7.1", name: "Vulnerability Detection", whatsMissing: "Vulnerability scan frequency not specified" },
    ],
    missingControls: [
      { id: "CC7.4", name: "Incident Response", recommendedEvidence: "Incident Response Plan (IRP) document" },
      { id: "CC8.1", name: "Change Management", recommendedEvidence: "Change management procedures and approval workflow" },
      { id: "CC9.1", name: "Risk Mitigation", recommendedEvidence: "Formal risk register and mitigation plans" },
    ],
    criticalGaps: [
      "No incident response plan found in evidence",
      "Change management procedures not documented",
      "Risk register not provided",
    ],
    fileClassifications: files.map((f, i) => ({
      fileName: f.fileName,
      mimeType: f.mimeType,
      category: categorizeFile(f.fileName, f.mimeType),
      relevantControls: i % 2 === 0 ? ["CC6.1", "CC6.2"] : ["CC7.1", "CC7.2"],
      completenessScore: Math.floor(60 + Math.random() * 30),
      evidencePoints: [`Document covers ${categorizeFile(f.fileName, f.mimeType)} requirements`],
      gaps: ["Additional detail recommended for audit"],
      auditDescription: `This file provides ${categorizeFile(f.fileName, f.mimeType)} evidence relevant to SOC 2 compliance. (Demo analysis — add Gemini API key for real results.)`,
    })),
    recommendations: [
      "Upload incident response plan to address critical CC7.4 gap",
      "Document formal change management procedures (CC8.1)",
      "Create and maintain a risk register (CC9.1)",
      "Ensure all policies include management approval signatures",
      "Add MFA evidence to access control documentation",
    ],
    estimatedWeeksToCompletion: 7,
    filesAnalyzed: files.length,
    totalChunks: 1,
    geminiCallsUsed: 0,
  };
}

// ─── Main entry point ──────────────────────────────────────

export async function processBatch(
  jobId: string,
  files: QueuedFile[]
): Promise<BatchAnalysisResult> {
  // Use mock data if no API key
  if (!GEMINI_API_KEY || GEMINI_API_KEY === "your_gemini_api_key_here") {
    updateJob(jobId, { status: "analyzing", progress: 50, currentStep: "Running demo analysis (no API key)…" });
    await new Promise((r) => setTimeout(r, 2000));
    return buildMockResult(files);
  }

  // Get project name from job store (graceful fallback)
  let projectName = "Evidence Bundle";
  try {
    const { getJob } = await import("./job-queue");
    const { getProjectsByUser } = await import("./store");
    const job = await getJob(jobId);
    if (job) {
      const projects = await getProjectsByUser(job.userId);
      if (projects.length > 0) projectName = projects[0].name;
    }
  } catch { /* ignore */ }

  // Build chunks based on size
  const chunks = buildChunks(files);
  const totalChunks = chunks.length;

  updateJob(jobId, {
    status: "analyzing",
    progress: 10,
    totalChunks,
    currentStep: `Sending ${files.length} file(s) to Gemini 2.5 Flash in ${totalChunks} batch(es)…`,
  });

  const chunkResults: BatchAnalysisResult[] = [];

  for (const chunk of chunks) {
    updateJob(jobId, {
      currentChunk: chunk.index + 1,
      progress: 10 + Math.round(((chunk.index + 0.5) / totalChunks) * 75),
      currentStep: `Analyzing batch ${chunk.index + 1} of ${totalChunks} (${chunk.files.length} file${chunk.files.length > 1 ? "s" : ""})…`,
    });

    const result = await analyzeChunk(chunk, projectName);
    chunkResults.push(result);

    updateJob(jobId, {
      processedCount: chunkResults.reduce((s, r) => s + r.filesAnalyzed, 0),
      progress: 10 + Math.round(((chunk.index + 1) / totalChunks) * 75),
    });
  }

  // If only one chunk, return directly
  if (chunkResults.length === 1) {
    return { ...chunkResults[0], totalChunks: 1, geminiCallsUsed: 1 };
  }

  // Aggregate multiple chunk results
  updateJob(jobId, {
    status: "aggregating",
    progress: 88,
    currentStep: "Aggregating results across all batches…",
  });

  return await aggregateChunkResults(chunkResults, projectName);
}

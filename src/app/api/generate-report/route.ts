import { verifyToken } from "@/lib/auth";
import { generateReportText, DocumentAnalysis } from "@/lib/gemini";
import {
  getProjectsByUser,
  getFilesByProject,
  computeControlCoverage,
  ControlCoverage,
} from "@/lib/store";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    if (!token) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return Response.json({ error: "Invalid token" }, { status: 401 });
    }

    const body = await request.json();
    const { projectId } = body;

    const userProjects = await getProjectsByUser(payload.userId);
    const project = projectId
      ? userProjects.find((p) => p.id === projectId)
      : userProjects[0];

    if (!project) {
      return Response.json({ error: "Project not found" }, { status: 404 });
    }

    const files = await getFilesByProject(project.id);
    const analyses = files.filter((f) => f.analysis).map((f) => f.analysis!);
    const controls = await computeControlCoverage(project.id);

    const reportText = await generateReportText(
      project.name,
      analyses,
      project.framework
    );

    const coveredCount = controls.filter((c) => c.status === "covered").length;
    const partialCount = controls.filter((c) => c.status === "partial").length;
    const missingCount = controls.filter((c) => c.status === "missing").length;

    return Response.json({
      report: {
        projectName: project.name,
        framework: project.framework,
        generatedAt: new Date().toISOString(),
        overallScore: project.overallScore,
        executiveSummary: reportText,
        fileCount: files.length,
        analysisCount: analyses.length,
        controls: {
          total: controls.length,
          covered: coveredCount,
          partial: partialCount,
          missing: missingCount,
        },
        controlDetails: controls,
        categories: getCategoryBreakdown(analyses),
        allGaps: analyses.flatMap((a) => a.criticalGaps),
        recommendations: getRecommendations(controls),
      },
    });
  } catch (error) {
    console.error("Report generation error:", error);
    return Response.json(
      { error: "Report generation failed" },
      { status: 500 }
    );
  }
}

function getCategoryBreakdown(analyses: DocumentAnalysis[]) {
  const breakdown: Record<string, { count: number; avgScore: number }> = {};
  analyses.forEach((a) => {
    a.results?.forEach((r) => {
      if (!breakdown[r.category]) {
        breakdown[r.category] = { count: 0, avgScore: 0 };
      }
      breakdown[r.category].count++;
      breakdown[r.category].avgScore += r.completenessScore || 0;
    });
  });

  return Object.entries(breakdown).map(([category, data]) => ({
    category,
    fileCount: data.count,
    avgScore: Math.round(data.avgScore / data.count),
  }));
}

function getRecommendations(
  controls: ControlCoverage[]
): string[] {
  const missing = controls.filter((c) => c.status === "missing");
  const partial = controls.filter((c) => c.status === "partial");

  const recs: string[] = [];

  if (missing.length > 0) {
    recs.push(
      `Upload evidence for ${missing.length} missing control area(s): ${missing
        .slice(0, 3)
        .map((c) => c.controlName)
        .join(", ")}${missing.length > 3 ? "..." : ""}`
    );
  }

  if (partial.length > 0) {
    recs.push(
      `Strengthen documentation for ${partial.length} partially-covered control(s)`
    );
  }

  recs.push("Schedule formal SOC 2 Type I audit with accredited auditor");
  recs.push("Implement continuous monitoring to maintain compliance posture");
  recs.push("Conduct quarterly internal compliance reviews");

  return recs;
}

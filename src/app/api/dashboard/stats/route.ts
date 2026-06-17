import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import {
  getProjectsByUser,
  createProject,
  getFilesByProject,
  computeControlCoverage,
  isSupabaseActive,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const userId = payload.userId;
    const userProjects = await getProjectsByUser(userId);

    let project;
    if (userProjects.length > 0) {
      project = userProjects[0];
    } else {
      project = await createProject(userId, "My Compliance Pack", "SOC2");
    }

    const files = await getFilesByProject(project.id);
    const controls = await computeControlCoverage(project.id);

    const coveredCount = controls.filter((c) => c.status === "covered").length;
    const partialCount = controls.filter((c) => c.status === "partial").length;
    const missingCount = controls.filter((c) => c.status === "missing").length;

    // Extract critical gaps
    const gaps = files
      .filter((f) => f.analysis)
      .flatMap((f) => f.analysis!.criticalGaps);

    // Build recent activity
    const activity: { icon: string; msg: string; time: string; type: string; date: Date }[] = [];

    // Add project creation activity
    activity.push({
      icon: "📊",
      msg: `Project created: ${project.name}`,
      time: "Initial setup",
      type: "info",
      date: project.createdAt,
    });

    // Add file upload activities
    files.forEach((f) => {
      activity.push({
        icon: f.type.includes("image") ? "🖼️" : "📄",
        msg: `${f.originalName} ${
          f.analysisStatus === "done"
            ? "analyzed"
            : f.analysisStatus === "analyzing"
            ? "is analyzing..."
            : f.analysisStatus === "error"
            ? "failed analysis"
            : "uploaded"
        }`,
        time: "",
        type: f.analysisStatus === "done" ? "success" : f.analysisStatus === "error" ? "warning" : "info",
        date: f.uploadedAt,
      });
    });

    // Sort activity by date descending
    activity.sort((a, b) => b.date.getTime() - a.date.getTime());

    // Format time-ago string for response
    const formattedActivity = activity.map((act) => {
      const diffMs = Date.now() - act.date.getTime();
      const diffMin = Math.floor(diffMs / 60000);
      const diffHr = Math.floor(diffMin / 60);
      const diffDays = Math.floor(diffHr / 24);

      let timeStr = "just now";
      if (diffDays > 0) {
        timeStr = `${diffDays}d ago`;
      } else if (diffHr > 0) {
        timeStr = `${diffHr}h ago`;
      } else if (diffMin > 0) {
        timeStr = `${diffMin}m ago`;
      }

      return {
        icon: act.icon,
        msg: act.msg,
        time: timeStr,
        type: act.type,
      };
    });

    return NextResponse.json({
      dbActive: isSupabaseActive(),
      project,
      stats: {
        filesCount: files.length,
        coveredCount,
        partialCount,
        missingCount,
        totalControls: controls.length,
      },
      controls,
      files,
      gaps,
      activity: formattedActivity.slice(0, 10),
    });
  } catch (error) {
    console.error("[DashboardStats] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}

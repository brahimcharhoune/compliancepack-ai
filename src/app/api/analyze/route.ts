import { verifyToken } from "@/lib/auth";
import { analyzeDocument } from "@/lib/gemini";
import {
  storeFile,
  setFileAnalyzing,
  updateFileAnalysis,
  getProjectsByUser,
  createProject,
  updateProjectScore,
  getFilesByProject,
} from "@/lib/store";

export async function POST(request: Request) {
  try {
    // Auth check
    const authHeader = request.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "");
    if (!token) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return Response.json({ error: "Invalid or expired token" }, { status: 401 });
    }

    const userId = payload.userId;

    // Parse form data
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const projectId = formData.get("projectId") as string | null;

    if (!file) {
      return Response.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file
    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "image/jpg",
      "image/webp",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      return Response.json(
        { error: "Unsupported file type" },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return Response.json({ error: "File exceeds 10MB limit" }, { status: 400 });
    }

    // Get or create project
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

    // Read file content
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    // Store file
    const storedFile = await storeFile(
      targetProjectId,
      userId,
      file.name,
      file.size,
      file.type,
      base64
    );

    // Mark as analyzing
    await setFileAnalyzing(storedFile.id);

    // Run Gemini analysis
    const analysis = await analyzeDocument(file.name, file.type, base64);

    // Store analysis results
    await updateFileAnalysis(storedFile.id, analysis);

    // Update project score
    const projectFiles = await getFilesByProject(targetProjectId);
    const analyzedFiles = projectFiles.filter((f) => f.analysis);
    if (analyzedFiles.length > 0) {
      const avgScore = Math.round(
        analyzedFiles.reduce((sum, f) => sum + (f.analysis?.overallScore || 0), 0) /
          analyzedFiles.length
      );
      await updateProjectScore(targetProjectId, avgScore);
    }

    return Response.json({
      fileId: storedFile.id,
      projectId: targetProjectId,
      analysis,
      message: "File analyzed successfully",
    });
  } catch (error) {
    console.error("Analysis error:", error);
    return Response.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 }
    );
  }
}

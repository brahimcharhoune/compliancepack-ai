import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";
import { getJob } from "@/lib/job-queue";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await context.params;

  // Auth check
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.replace("Bearer ", "");
  if (!token || !verifyToken(token)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const encoder = new TextEncoder();

  // Build SSE stream that polls job store every 600ms
  let closed = false;
  let intervalId: ReturnType<typeof setInterval>;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (payload: object) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
          );
        } catch {
          closed = true;
        }
      };

      // Send initial state immediately
      const initial = await getJob(jobId);
      if (!initial) {
        send({ error: "Job not found", jobId });
        try { controller.close(); } catch { /* ignore */ }
        return;
      }
      send(initial);

      intervalId = setInterval(async () => {
        if (closed) {
          clearInterval(intervalId);
          return;
        }

        const job = await getJob(jobId);
        if (!job) {
          send({ error: "Job not found", jobId });
          clearInterval(intervalId);
          try { controller.close(); } catch { /* ignore */ }
          return;
        }

        send(job);

        if (job.status === "done" || job.status === "error") {
          clearInterval(intervalId);
          setTimeout(() => {
            closed = true;
            try { controller.close(); } catch { /* ignore */ }
          }, 200);
        }
      }, 600);
    },
    cancel() {
      closed = true;
      clearInterval(intervalId);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

// Also support simple JSON polling (fallback for environments without SSE)
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await context.params;

  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.replace("Bearer ", "");
  if (!token || !verifyToken(token)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const job = await getJob(jobId);
  if (!job) {
    return Response.json({ error: "Job not found" }, { status: 404 });
  }

  return Response.json(job);
}

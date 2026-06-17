import { loginUser, registerUser } from "@/lib/auth";
import { getUserByEmail, createProject } from "@/lib/store";

// Demo account — auto-created on first login attempt
const DEMO_EMAIL = "demo@compliancepack.ai";
const DEMO_PASSWORD = "demo1234";

async function ensureDemoAccount() {
  const existing = await getUserByEmail(DEMO_EMAIL);
  if (!existing) {
    const result = await registerUser(
      DEMO_EMAIL,
      DEMO_PASSWORD,
      "Demo User",
      "Acme Corp"
    );
    if (result.user) {
      await createProject(result.user.id, "Acme Corp — SOC 2 Pack", "SOC2");
    }
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return Response.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Auto-seed demo account if it doesn't exist yet
    if (email === DEMO_EMAIL) {
      await ensureDemoAccount();
    }

    const result = await loginUser(email, password);

    if (result.error) {
      return Response.json({ error: result.error }, { status: 401 });
    }

    return Response.json({
      user: result.user,
      token: result.token,
      message: "Login successful",
    });
  } catch (error) {
    console.error("Login error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

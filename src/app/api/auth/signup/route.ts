import { registerUser } from "@/lib/auth";
import { createProject } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, name, company } = body;

    if (!email || !password || !name || !company) {
      return Response.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return Response.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    const result = await registerUser(email, password, name, company);

    if (result.error) {
      return Response.json({ error: result.error }, { status: 409 });
    }

    // Create default project for new user
    if (result.user) {
      await createProject(result.user.id, `${company} — SOC 2 Pack`, "SOC2");
    }

    return Response.json(
      {
        user: result.user,
        token: result.token,
        message: "Account created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

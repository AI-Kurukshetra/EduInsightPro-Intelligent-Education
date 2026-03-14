import { NextResponse } from "next/server";
import { connectTeacher } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["teacher", "admin"]);
    const body = (await request.json()) as { name?: string; email?: string };
    await connectTeacher(viewer, {
      name: body.name ?? "",
      email: body.email ?? "",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to connect teacher." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}

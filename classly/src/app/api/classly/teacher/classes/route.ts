import { NextResponse } from "next/server";
import { createClassroom } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["teacher", "admin"]);
    const body = (await request.json()) as {
      name?: string;
      subject?: string;
      gradeLevel?: string;
    };
    await createClassroom(viewer, {
      name: body.name ?? "",
      subject: body.subject ?? "",
      gradeLevel: body.gradeLevel ?? "",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create class." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}

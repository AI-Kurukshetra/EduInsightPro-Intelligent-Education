import { NextResponse } from "next/server";
import { enrollStudent } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["teacher", "admin"]);
    const body = (await request.json()) as {
      classId?: number;
      studentName?: string;
      gradeLevel?: string;
      email?: string;
    };
    await enrollStudent(viewer, {
      classId: Number(body.classId),
      studentName: body.studentName ?? "",
      gradeLevel: body.gradeLevel ?? "",
      email: body.email ?? "",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to enroll student." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}

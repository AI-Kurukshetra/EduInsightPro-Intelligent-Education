import { NextResponse } from "next/server";
import { boostStudentGoal } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["student", "parent"]);
    const body = (await request.json()) as { studentId?: number; subject?: string };
    await boostStudentGoal(viewer, Number(body.studentId), body.subject ?? "");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update goal progress." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}

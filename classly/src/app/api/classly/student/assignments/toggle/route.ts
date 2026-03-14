import { NextResponse } from "next/server";
import { toggleStudentAssignment } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["student", "parent"]);
    const body = (await request.json()) as { progressId?: number };
    await toggleStudentAssignment(viewer, Number(body.progressId));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update assignment." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}

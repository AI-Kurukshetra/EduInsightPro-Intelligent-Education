import { NextResponse } from "next/server";
import { createIntervention } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["teacher", "admin"]);
    const body = (await request.json()) as {
      studentId?: number;
      classId?: number;
      title?: string;
      detail?: string;
      status?: "Open" | "Closed";
    };
    await createIntervention(viewer, {
      studentId: Number(body.studentId),
      classId: Number(body.classId),
      title: body.title ?? "",
      detail: body.detail ?? "",
      status: body.status === "Closed" ? "Closed" : "Open",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create intervention." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}

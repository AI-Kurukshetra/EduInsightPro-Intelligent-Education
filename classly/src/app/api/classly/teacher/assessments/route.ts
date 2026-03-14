import { NextResponse } from "next/server";
import { createAssessment } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["teacher", "admin"]);
    const body = (await request.json()) as {
      classId?: number;
      title?: string;
      dueAt?: string;
      questionCount?: number;
      estimatedMinutes?: number;
      status?: "Draft" | "Published";
      questions?: string[];
    };
    await createAssessment(viewer, {
      classId: Number(body.classId),
      title: body.title ?? "",
      dueAt: body.dueAt ?? "",
      questionCount: Number(body.questionCount),
      estimatedMinutes: Number(body.estimatedMinutes),
      status: body.status === "Draft" ? "Draft" : "Published",
      questions: Array.isArray(body.questions) ? body.questions : [],
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create assessment." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}

import { NextResponse } from "next/server";
import { submitStudentAnswers } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["student", "parent"]);
    const body = (await request.json()) as {
      progressId?: number;
      answers?: Array<{ questionId?: number; answer?: string }>;
    };

    await submitStudentAnswers(viewer, {
      progressId: Number(body.progressId),
      answers: Array.isArray(body.answers)
        ? body.answers.map((item) => ({
            questionId: Number(item.questionId),
            answer: item.answer ?? "",
          }))
        : [],
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to submit answers." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}

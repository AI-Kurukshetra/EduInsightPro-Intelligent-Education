import { NextResponse } from "next/server";
import { createMessage } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["teacher", "admin"]);
    const body = (await request.json()) as {
      studentId?: number;
      subject?: string;
      body?: string;
    };
    await createMessage(viewer, {
      studentId: Number(body.studentId),
      subject: body.subject ?? "",
      body: body.body ?? "",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to save message." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}

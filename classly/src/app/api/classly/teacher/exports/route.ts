import { NextResponse } from "next/server";
import { createExport } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function POST(request: Request) {
  try {
    const viewer = await requireCurrentUser(["teacher", "admin"]);
    const body = (await request.json()) as {
      title?: string;
      section?: string;
    };
    await createExport(viewer, {
      title: body.title ?? "",
      section: body.section ?? "",
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to save export log." },
      { status: error instanceof AuthError ? error.status : 400 },
    );
  }
}

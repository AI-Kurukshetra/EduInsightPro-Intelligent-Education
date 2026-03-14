import { NextResponse } from "next/server";
import { getStudentWorkspaceData } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function GET(request: Request) {
  try {
    const viewer = await requireCurrentUser(["student", "parent"]);
    const { searchParams } = new URL(request.url);
    const studentIdValue = searchParams.get("studentId");
    const studentId =
      studentIdValue && !Number.isNaN(Number(studentIdValue))
        ? Number(studentIdValue)
        : undefined;
    const data = await getStudentWorkspaceData(viewer, studentId);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load workspace." },
      { status: error instanceof AuthError ? error.status : 401 },
    );
  }
}

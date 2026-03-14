import { NextResponse } from "next/server";
import { getTeacherWorkspaceData } from "@/lib/classly-db";
import { AuthError, requireCurrentUser } from "@/lib/classly-auth";

export async function GET() {
  try {
    const viewer = await requireCurrentUser(["teacher", "admin"]);
    const data = await getTeacherWorkspaceData(viewer);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load workspace." },
      { status: error instanceof AuthError ? error.status : 401 },
    );
  }
}

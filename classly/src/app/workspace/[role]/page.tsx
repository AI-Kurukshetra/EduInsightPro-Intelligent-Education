import Link from "next/link";
import { redirect } from "next/navigation";
import {
  DashboardShell,
  RoleBadge,
  type WorkspaceSection,
} from "@/components/classly-ui";
import { classlyRoles } from "@/lib/classly-roles";
import { StudentWorkspace } from "@/components/student-workspace";
import { TeacherAssessmentWorkspace } from "@/components/teacher-assessment-workspace";
import {
  getStudentWorkspaceData,
  getTeacherWorkspaceData,
} from "@/lib/classly-db";
import { getCurrentUser } from "@/lib/classly-auth";
import { isRole } from "@/lib/classly-data";

const workspaceSections: WorkspaceSection[] = [
  "dashboard",
  "assessments",
  "analytics",
  "attendance",
  "reports",
  "messages",
  "users",
  "schools",
  "classes",
  "interventions",
  "exports",
];

type WorkspacePageProps = {
  params: Promise<{
    role: string;
  }>;
  searchParams: Promise<{
    section?: string;
    studentId?: string;
  }>;
};

export default async function WorkspacePage({
  params,
  searchParams,
}: WorkspacePageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const role = resolvedParams.role;
  const viewer = await getCurrentUser();

  if (!viewer) {
    redirect("/");
  }

  if (!isRole(role)) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-950 px-6 text-white">
        <div className="max-w-lg rounded-[2rem] border border-white/10 bg-white/5 p-8 text-center">
          <RoleBadge tone="amber">Unknown role</RoleBadge>
          <h1 className="mt-5 text-3xl font-semibold">Workspace not found</h1>
          <p className="mt-3 text-base leading-7 text-slate-300">
            Choose one of the seeded Classly roles to preview the platform.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950"
          >
            Back to login
          </Link>
        </div>
      </main>
    );
  }

  if (viewer.role !== role) {
    redirect(`/workspace/${viewer.role}`);
  }

  const currentRole = classlyRoles.find((entry) => entry.id === role)!;
  const section = workspaceSections.includes(
    resolvedSearchParams.section as WorkspaceSection,
  )
    ? (resolvedSearchParams.section as WorkspaceSection)
    : "dashboard";
  const studentId = resolvedSearchParams.studentId
    ? Number(resolvedSearchParams.studentId)
    : undefined;

  if (role === "teacher" || role === "admin") {
    return (
      <DashboardShell currentRole={currentRole} currentSection={section} viewer={viewer}>
        <TeacherAssessmentWorkspace
          initialData={await getTeacherWorkspaceData(viewer)}
          currentSection={section}
          readOnly={role === "admin"}
        />
      </DashboardShell>
    );
  }

  return (
    <DashboardShell currentRole={currentRole} currentSection={section} viewer={viewer}>
      <StudentWorkspace
        initialData={await getStudentWorkspaceData(viewer, studentId)}
        currentSection={section}
        readOnly={role === "parent"}
      />
    </DashboardShell>
  );
}

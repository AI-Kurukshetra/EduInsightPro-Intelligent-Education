"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useTransition } from "react";
import { RoleBadge, type WorkspaceSection } from "@/components/classly-ui";
import type { StudentWorkspaceData } from "@/lib/classly-types";

type Props = {
  initialData: StudentWorkspaceData;
  currentSection: WorkspaceSection;
  readOnly?: boolean;
};

export function StudentWorkspace({
  initialData,
  currentSection,
  readOnly = false,
}: Props) {
  const [workspace, setWorkspace] = useState(initialData);
  const [draftAnswers, setDraftAnswers] = useState<Record<number, Record<number, string>>>(
    buildDraftAnswers(initialData),
  );
  const [message, setMessage] = useState<string | null>(null);
  const [planNote, setPlanNote] = useState(
    "Choose one real assignment, finish it, then log how confident you feel.",
  );
  const [, startTransition] = useTransition();
  const [isSprintRunning, setIsSprintRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);

  useEffect(() => {
    if (!isSprintRunning) {
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setIsSprintRunning(false);
          setMessage("Study sprint complete.");
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isSprintRunning]);

  const pendingAssignments = useMemo(
    () => workspace.assignments.filter((item) => !item.completed),
    [workspace.assignments],
  );

  const quickStats = useMemo(
    () => [
      { label: "Assignments left", value: String(pendingAssignments.length) },
      { label: "Subjects tracked", value: String(workspace.goals.length) },
      { label: "Average mastery", value: `${workspace.reports.averageMastery}%` },
    ],
    [pendingAssignments.length, workspace.goals.length, workspace.reports.averageMastery],
  );

  async function refreshWorkspace(studentId?: number) {
    const query = studentId ? `?studentId=${studentId}` : "";
    const response = await fetch(`/api/classly/student/workspace${query}`, {
      cache: "no-store",
    });
    const data = (await response.json()) as StudentWorkspaceData;
    setWorkspace(data);
    setDraftAnswers(buildDraftAnswers(data));
  }

  function submit(
    endpoint: string,
    payload: Record<string, number | string | { questionId: number; answer: string }[]>,
    successMessage: string,
  ) {
    startTransition(async () => {
      setMessage(null);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setMessage(result.error ?? "Request failed.");
        return;
      }
      await refreshWorkspace(workspace.activeStudent?.id);
      setMessage(successMessage);
    });
  }

  if (currentSection === "dashboard") {
    return (
      <div className="space-y-6">
        {message ? <Notice message={message} /> : null}
        <div className="grid gap-6 md:grid-cols-3">
          {quickStats.map((item) => (
            <StatCard key={item.label} label={item.label} value={item.value} />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
          <ChartCard title="Daily study rhythm" subtitle="Minutes logged vs. goal.">
            <BarChart
              items={[
                { label: "Mon", primary: 50, secondary: 35 },
                { label: "Tue", primary: 62, secondary: 40 },
                { label: "Wed", primary: 45, secondary: 32 },
                { label: "Thu", primary: 72, secondary: 46 },
                { label: "Fri", primary: 60, secondary: 38 },
                { label: "Sat", primary: 80, secondary: 52 },
                { label: "Sun", primary: 68, secondary: 44 },
              ]}
            />
          </ChartCard>
          <div className="grid gap-6">
            <ChartCard title="Mastery focus" subtitle="Confidence by subject.">
              <DonutChart
                items={[
                  { label: "Math", value: 48, color: "#F59E0B" },
                  { label: "Science", value: 32, color: "#60A5FA" },
                  { label: "Reading", value: 20, color: "#34D399" },
                ]}
              />
            </ChartCard>
            <BannerCard
              title="Today’s tiny win"
              body="Complete one short-response question to keep your streak going."
              meta="Focus suggestion"
            />
          </div>
        </div>
        <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
          <Card title={readOnly ? "Child selector" : "Student selector"}>
            <Field label={readOnly ? "Child" : "Student"}>
              <select
                value={workspace.activeStudent?.id ?? ""}
                onChange={(event) => {
                  const nextId = Number(event.target.value);
                  startTransition(async () => {
                    await refreshWorkspace(nextId);
                  });
                }}
                className="input"
              >
                <option value="">Select student</option>
                {workspace.students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name} - {student.gradeLevel}
                  </option>
                ))}
              </select>
            </Field>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
              <p className="text-sm text-slate-500">{readOnly ? "Parent view" : "Student view"}</p>
              <p className="mt-2 font-semibold text-slate-950">
                {workspace.activeStudent ? workspace.activeStudent.name : "No student selected"}
              </p>
            </div>
          </Card>
          <Card title="Study sprint">
            <div className="text-4xl font-semibold text-slate-950">{formatTime(secondsLeft)}</div>
            <div className="flex flex-wrap gap-3">
              <ActionButton onClick={() => setIsSprintRunning((current) => !current)}>
                {isSprintRunning ? "Pause sprint" : "Start sprint"}
              </ActionButton>
              <ActionButton
                onClick={() => {
                  setIsSprintRunning(false);
                  setSecondsLeft(25 * 60);
                }}
              >
                Reset timer
              </ActionButton>
            </div>
            <textarea
              rows={4}
              value={planNote}
              onChange={(event) => setPlanNote(event.target.value)}
              className="input"
            />
          </Card>
        </div>
      </div>
    );
  }

  if (currentSection === "assessments") {
    return (
      <div className="space-y-6">
        {message ? <Notice message={message} /> : null}
        <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5">
          <p className="text-sm font-semibold text-slate-950">Live assignment queue</p>
          <div className="mt-4 space-y-4">
            {workspace.assignments.length > 0 ? (
              workspace.assignments.map((item) => (
                <div
                  key={item.progressId}
                  className="rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-950">{item.title}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-500">
                        {item.className} - {item.dueLabel} - {item.estimatedMinutes} minutes -
                        mastery {item.mastery}%
                      </p>
                      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-400">
                        {item.questions.length} questions
                        {item.submittedAt ? ` - last submitted ${item.submittedAt}` : ""}
                      </p>
                    </div>
                    <RoleBadge tone={item.completed ? "emerald" : "amber"}>
                      {item.completed ? "Completed" : "In progress"}
                    </RoleBadge>
                  </div>

                  <div className="mt-4 space-y-4">
                    {item.questions.map((question) => (
                      <label key={question.id} className="block space-y-2">
                        <span className="text-sm font-medium text-slate-700">
                          Question {question.position}
                        </span>
                        <p className="text-sm leading-6 text-slate-500">{question.prompt}</p>
                        <textarea
                          rows={3}
                          disabled={readOnly}
                          value={draftAnswers[item.progressId]?.[question.id] ?? ""}
                          onChange={(event) =>
                            setDraftAnswers((current) => ({
                              ...current,
                              [item.progressId]: {
                                ...current[item.progressId],
                                [question.id]: event.target.value,
                              },
                            }))
                          }
                          className="input"
                        />
                      </label>
                    ))}
                  </div>

                  {!readOnly ? (
                    <div className="mt-4 flex flex-wrap gap-3">
                      <ActionButton
                        onClick={() =>
                          submit(
                            "/api/classly/student/answers",
                            {
                              progressId: item.progressId,
                              answers: item.questions.map((question) => ({
                                questionId: question.id,
                                answer: draftAnswers[item.progressId]?.[question.id] ?? "",
                              })),
                            },
                            "Answers submitted.",
                          )
                        }
                      >
                        Submit answers
                      </ActionButton>
                      <ActionButton
                        onClick={() =>
                          submit(
                            "/api/classly/student/assignments/toggle",
                            { progressId: item.progressId },
                            item.completed ? "Assignment reopened." : "Assignment completed.",
                          )
                        }
                      >
                        {item.completed ? "Reopen" : "Mark complete"}
                      </ActionButton>
                    </div>
                  ) : null}
                </div>
              ))
            ) : (
              <div className="rounded-[1.2rem] border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                No live assignments yet.
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  if (currentSection === "analytics") {
    return (
      <div className="space-y-6">
        {message ? <Notice message={message} /> : null}
        <div className="grid gap-6 md:grid-cols-2">
          <SectionList
            title="Subject goals"
            emptyMessage="No goal data yet."
            items={workspace.goals.map((goal) => ({
              title: goal.subject,
              detail: `${goal.current}% current - target ${goal.target}% - ${goal.pendingAssignments} open assignments`,
              action:
                !readOnly && workspace.activeStudent
                  ? {
                      label: "Log progress",
                      onClick: () =>
                        submit(
                          "/api/classly/student/goals/boost",
                          { studentId: workspace.activeStudent?.id ?? 0, subject: goal.subject },
                          `Goal progress updated for ${goal.subject}.`,
                        ),
                    }
                  : undefined,
              badge: `${goal.target}%`,
            }))}
          />
          <SectionList
            title="Coach tips"
            emptyMessage="No coach tips yet."
            items={workspace.coachTips.map((tip) => ({
              title: tip.title,
              detail: tip.detail,
            }))}
          />
        </div>
      </div>
    );
  }

  if (currentSection === "attendance") {
    return (
      <SectionList
        message={message}
        title="Attendance history"
        emptyMessage="No attendance records yet."
        items={workspace.attendance.map((item) => ({
          title: `${item.studentName} - ${item.status}`,
          detail: `${item.className} - ${item.attendanceDate}`,
        }))}
      />
    );
  }

  if (currentSection === "messages") {
    return (
      <SectionList
        message={message}
        title="Messages"
        emptyMessage="No messages yet."
        items={workspace.messages.map((item) => ({
          title: item.subject,
          detail: `${item.createdAt} - ${item.body}`,
          badge: item.recipientName,
        }))}
      />
    );
  }

  return (
    <SectionList
      message={message}
      title="Report summary"
      emptyMessage="No report data yet."
      items={[
        {
          title: "Assignments",
          detail: `${workspace.reports.completedAssignments}/${workspace.reports.totalAssignments} completed`,
        },
        {
          title: "Average mastery",
          detail: `${workspace.reports.averageMastery}% overall mastery`,
        },
      ]}
    />
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-950">{title}</p>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500">
          Weekly
        </span>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function BarChart({
  items,
}: {
  items: { label: string; primary: number; secondary: number }[];
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[color:var(--primary)]" />
          Logged
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-slate-200" />
          Goal
        </span>
      </div>
      <div className="grid grid-cols-7 items-end gap-3">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-2">
            <div className="flex h-28 items-end gap-1">
              <div
                className="w-3 rounded-full bg-slate-200"
                style={{ height: `${item.secondary}%` }}
              />
              <div
                className="w-3 rounded-full bg-[color:var(--primary)]"
                style={{ height: `${item.primary}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-slate-400">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DonutChart({
  items,
}: {
  items: { label: string; value: number; color: string }[];
}) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const segments = items
    .reduce(
      (acc, item) => {
        const start = acc.offset;
        const end = start + (item.value / total) * 360;
        return {
          offset: end,
          segments: [...acc.segments, `${item.color} ${start}deg ${end}deg`],
        };
      },
      { offset: 0, segments: [] as string[] },
    )
    .segments.join(", ");

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="grid h-32 w-32 place-items-center rounded-full"
        style={{ background: `conic-gradient(${segments})` }}
      >
        <div className="grid h-20 w-20 place-items-center rounded-full bg-white text-xl font-semibold text-slate-950">
          {items[0]?.value ?? 0}%
        </div>
      </div>
      <div className="grid gap-2 text-xs text-slate-500">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
            <span className="font-semibold text-slate-600">{item.label}</span>
            <span>{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function BannerCard({
  title,
  body,
  meta,
}: {
  title: string;
  body: string;
  meta: string;
}) {
  return (
    <section className="relative overflow-hidden rounded-[1.6rem] border border-[color:var(--primary-soft-border)] bg-[linear-gradient(135deg,#fff3df,#ffe6c3)] p-5">
      <div className="absolute -right-4 -top-6 h-24 w-24 rounded-full bg-white/40 blur-2xl" />
      <div className="flex items-start gap-4">
        <div className="rounded-2xl bg-white/70 p-3 shadow-[0_10px_30px_rgba(232,147,40,0.16)]">
          <Image src="/classly-logo.svg" alt="Classly mascot" width={44} height={44} />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-950">{title}</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--primary-strong)]">
            {meta}
          </p>
        </div>
      </div>
    </section>
  );
}

function Notice({ message }: { message: string }) {
  return (
    <div className="rounded-[1.4rem] border border-[color:var(--primary-soft-border)] bg-[color:var(--primary-soft)] px-4 py-3 text-sm font-medium text-[color:var(--primary-strong)]">
      {message}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      {children}
    </label>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5">
      <p className="text-sm font-semibold text-slate-950">{title}</p>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function ActionButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full bg-[color:var(--primary)] px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(232,147,40,0.2)] transition hover:brightness-95"
    >
      {children}
    </button>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.4rem] border border-slate-200 bg-white px-4 py-4">
      <p className="text-2xl font-semibold text-slate-950">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  );
}

function SectionList({
  title,
  emptyMessage,
  items,
  message,
}: {
  title: string;
  emptyMessage: string;
  items: { title: string; detail: string; badge?: string; action?: { label: string; onClick: () => void } }[];
  message?: string | null;
}) {
  return (
    <div className="space-y-6">
      {message ? <Notice message={message} /> : null}
      <section className="rounded-[1.6rem] border border-slate-200 bg-white p-5">
        <p className="text-sm font-semibold text-slate-950">{title}</p>
        <div className="mt-4 space-y-3">
          {items.length > 0 ? (
            items.map((item) => (
              <div key={`${item.title}-${item.detail}`} className="rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-950">{item.title}</p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">{item.detail}</p>
                  </div>
                  {item.badge ? <RoleBadge tone="amber">{item.badge}</RoleBadge> : null}
                </div>
                {item.action ? (
                  <button type="button" onClick={item.action.onClick} className="mt-4 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white">
                    {item.action.label}
                  </button>
                ) : null}
              </div>
            ))
          ) : (
            <div className="rounded-[1.2rem] border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
              {emptyMessage}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function buildDraftAnswers(workspace: StudentWorkspaceData) {
  return Object.fromEntries(
    workspace.assignments.map((assignment) => [
      assignment.progressId,
      Object.fromEntries(
        assignment.questions.map((question) => [question.id, question.answer]),
      ),
    ]),
  );
}

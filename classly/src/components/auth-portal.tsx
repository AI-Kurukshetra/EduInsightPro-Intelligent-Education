"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type AuthMode = "login" | "teacher-signup" | "student-signup";

export function AuthPortal() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [login, setLogin] = useState({ email: "", password: "" });
  const [teacherSignup, setTeacherSignup] = useState({
    organizationName: "",
    fullName: "",
    email: "",
    password: "",
  });
  const [studentSignup, setStudentSignup] = useState({
    organizationSlug: "",
    fullName: "",
    gradeLevel: "",
    email: "",
    password: "",
  });

  function submit(endpoint: string, payload: object) {
    startTransition(async () => {
      setMessage(null);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { error?: string; redirectTo?: string };
      if (!response.ok) {
        setMessage(result.error ?? "Something went wrong.");
        return;
      }
      router.push(result.redirectTo ?? "/");
      router.refresh();
    });
  }

  return (
    <div className="rounded-[2rem] border border-[color:var(--panel-border)] bg-white/92 p-6 shadow-[0_28px_70px_rgba(71,45,12,0.10)] backdrop-blur md:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
          Welcome
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Choose login or signup to continue.
        </p>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-2 rounded-[1.5rem] bg-[color:var(--secondary-soft)] p-2">
        <ModeButton active={mode === "login"} onClick={() => setMode("login")}>
          Login
        </ModeButton>
        <ModeButton
          active={mode === "teacher-signup"}
          onClick={() => setMode("teacher-signup")}
        >
          Teacher Signup
        </ModeButton>
        <ModeButton
          active={mode === "student-signup"}
          onClick={() => setMode("student-signup")}
        >
          Student Signup
        </ModeButton>
      </div>

      {message ? (
        <div className="mb-5 rounded-[1.4rem] border border-[#f3d5c8] bg-[#fff3ed] px-4 py-3 text-sm font-medium text-[#af5f35]">
          {message}
        </div>
      ) : null}

      {mode === "login" ? (
        <div className="space-y-4">
          <Field label="Email">
            <input
              className="input"
              value={login.email}
              onChange={(event) => setLogin((current) => ({ ...current, email: event.target.value }))}
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              className="input"
              value={login.password}
              onChange={(event) =>
                setLogin((current) => ({ ...current, password: event.target.value }))
              }
            />
          </Field>
          <SubmitButton
            disabled={isPending}
            onClick={() => submit("/api/auth/login", login)}
          >
            {isPending ? "Signing in..." : "Sign in"}
          </SubmitButton>
        </div>
      ) : null}

      {mode === "teacher-signup" ? (
        <div className="space-y-4">
          <Field label="School or organization name">
            <input
              className="input"
              value={teacherSignup.organizationName}
              onChange={(event) =>
                setTeacherSignup((current) => ({
                  ...current,
                  organizationName: event.target.value,
                }))
              }
            />
          </Field>
          <Field label="Full name">
            <input
              className="input"
              value={teacherSignup.fullName}
              onChange={(event) =>
                setTeacherSignup((current) => ({ ...current, fullName: event.target.value }))
              }
            />
          </Field>
          <Field label="Email">
            <input
              className="input"
              value={teacherSignup.email}
              onChange={(event) =>
                setTeacherSignup((current) => ({ ...current, email: event.target.value }))
              }
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              className="input"
              value={teacherSignup.password}
              onChange={(event) =>
                setTeacherSignup((current) => ({ ...current, password: event.target.value }))
              }
            />
          </Field>
          <SubmitButton
            disabled={isPending}
            onClick={() => submit("/api/auth/teacher-signup", teacherSignup)}
          >
            {isPending ? "Creating workspace..." : "Create teacher account"}
          </SubmitButton>
        </div>
      ) : null}

      {mode === "student-signup" ? (
        <div className="space-y-4">
          <Field label="School code">
            <input
              className="input"
              value={studentSignup.organizationSlug}
              onChange={(event) =>
                setStudentSignup((current) => ({
                  ...current,
                  organizationSlug: event.target.value,
                }))
              }
            />
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Full name">
              <input
                className="input"
                value={studentSignup.fullName}
                onChange={(event) =>
                  setStudentSignup((current) => ({ ...current, fullName: event.target.value }))
                }
              />
            </Field>
            <Field label="Grade level">
              <input
                className="input"
                value={studentSignup.gradeLevel}
                onChange={(event) =>
                  setStudentSignup((current) => ({ ...current, gradeLevel: event.target.value }))
                }
              />
            </Field>
          </div>
          <Field label="Email">
            <input
              className="input"
              value={studentSignup.email}
              onChange={(event) =>
                setStudentSignup((current) => ({ ...current, email: event.target.value }))
              }
            />
          </Field>
          <Field label="Password">
            <input
              type="password"
              className="input"
              value={studentSignup.password}
              onChange={(event) =>
                setStudentSignup((current) => ({ ...current, password: event.target.value }))
              }
            />
          </Field>
          <SubmitButton
            disabled={isPending}
            onClick={() => submit("/api/auth/student-signup", studentSignup)}
          >
            {isPending ? "Joining school..." : "Create student account"}
          </SubmitButton>
        </div>
      ) : null}
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[1.1rem] px-3 py-3 text-sm font-semibold transition ${
        active
          ? "bg-white text-[color:var(--primary-strong)] shadow-[0_10px_20px_rgba(232,147,40,0.10)]"
          : "text-slate-500"
      }`}
    >
      {children}
    </button>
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

function SubmitButton({
  disabled,
  onClick,
  children,
}: {
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="w-full rounded-full bg-[color:var(--primary)] px-5 py-4 text-sm font-semibold text-white shadow-[0_16px_32px_rgba(232,147,40,0.22)] transition hover:brightness-95 disabled:opacity-60"
    >
      {children}
    </button>
  );
}

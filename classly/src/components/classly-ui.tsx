"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RoleDashboard, RoleDefinition } from "@/lib/classly-data";
import { classlyRoles } from "@/lib/classly-roles";
import type { SessionUser } from "@/lib/classly-types";

export type WorkspaceSection =
  | "dashboard"
  | "assessments"
  | "analytics"
  | "attendance"
  | "reports"
  | "messages"
  | "users"
  | "schools"
  | "classes"
  | "interventions"
  | "exports";

type SidebarItem = {
  key: WorkspaceSection;
  label: string;
  icon: React.ReactNode;
};

type BadgeTone = "emerald" | "sky" | "amber" | "rose" | "slate";

const badgeTones: Record<BadgeTone, string> = {
  emerald: "border border-[color:var(--primary-soft-border)] bg-[color:var(--primary-soft)] text-[color:var(--primary-strong)]",
  sky: "border border-[color:var(--secondary-border)] bg-[color:var(--secondary-soft)] text-[color:var(--secondary-strong)]",
  amber: "border border-[#f2d7b1] bg-[#fff4e6] text-[#af6511]",
  rose: "border border-[#f5d3c4] bg-[#fff1ea] text-[#b05828]",
  slate: "border border-[color:var(--panel-border)] bg-white text-[color:var(--foreground-muted)]",
};

export { classlyRoles };

const sidebarIconBase =
  "h-5 w-5 text-current transition group-hover:text-[color:var(--primary-strong)]";

function SidebarIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={sidebarIconBase}
    >
      <path d={path} />
    </svg>
  );
}

export function BrandMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: 40,
    md: 48,
    lg: 64,
  };

  return (
    <Image
      src="/classly-logo.svg"
      alt="Classly logo"
      width={sizes[size]}
      height={sizes[size]}
      className="shrink-0"
      priority={size === "lg"}
    />
  );
}

export function BrandLockup({
  subtitle,
  size = "md",
}: {
  subtitle?: string;
  size?: "sm" | "md" | "lg";
}) {
  const titleClass =
    size === "lg" ? "text-xl" : size === "sm" ? "text-base" : "text-lg";
  const subtitleClass =
    size === "lg" ? "text-sm" : size === "sm" ? "text-xs" : "text-sm";

  return (
    <div className="flex items-center gap-3">
      <BrandMark size={size} />
      <div>
        <p className={`font-semibold tracking-tight text-slate-950 ${titleClass}`}>Classly</p>
        {subtitle ? (
          <p className={`text-slate-500 ${subtitleClass}`}>{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}

export function RoleBadge({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: BadgeTone;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}

export function LoginPreviewCard({ role }: { role: RoleDefinition }) {
  return (
    <div className="rounded-[1.6rem] border border-[color:var(--panel-border)] bg-white/92 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
      <div className="flex items-center gap-3">
        <div className={`grid h-11 w-11 place-items-center rounded-2xl ${role.swatch}`}>
          <span className="text-sm font-black text-white">{role.short}</span>
        </div>
        <div>
          <p className="font-semibold text-slate-950">{role.label}</p>
          <p className="text-sm text-slate-500">{role.entryCopy}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{role.summary}</p>
    </div>
  );
}

export function DashboardShell({
  currentRole,
  currentSection,
  viewer,
  children,
}: {
  currentRole: RoleDefinition;
  currentSection?: WorkspaceSection;
  viewer: SessionUser;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const sections = getSidebarSections(currentRole.id);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#fffaf4_0%,#f7efe3_100%)] text-slate-900">
      <div className="mx-auto max-w-[1750px] px-4 py-4 md:px-6">
        <div
          className={`grid gap-5 ${
            collapsed ? "xl:grid-cols-[96px_minmax(0,1fr)]" : "xl:grid-cols-[292px_minmax(0,1fr)]"
          }`}
        >
          <aside
            className={`relative rounded-[2rem] border border-[color:var(--panel-border)] bg-[linear-gradient(180deg,#fffdf9_0%,#fff5e8_100%)] shadow-[0_24px_70px_rgba(71,45,12,0.08)] xl:sticky xl:top-4 xl:h-[calc(100vh-2rem)] xl:overflow-auto ${
              collapsed ? "p-4" : "p-5"
            }`}
          >
            <button
              type="button"
              onClick={() => setCollapsed((current) => !current)}
              className={`absolute top-4 rounded-full border border-[color:var(--panel-border)] bg-white px-3 py-2 text-xs font-semibold text-[color:var(--primary-strong)] transition hover:bg-[color:var(--primary-soft)] ${
                collapsed ? "left-1/2 -translate-x-1/2" : "right-4"
              }`}
            >
              {collapsed ? ">" : "<"}
            </button>
            <div className={`flex items-center ${collapsed ? "justify-center pt-8" : "justify-between pt-8"} gap-3`}>
              {collapsed ? <BrandMark size="sm" /> : <BrandLockup />}
              {collapsed ? null : (
                <div className="rounded-full border border-[color:var(--panel-border)] bg-white px-3 py-1 text-xs font-semibold text-[color:var(--primary-strong)]">
                  {viewer.organizationSlug}
                </div>
              )}
            </div>

            {collapsed ? null : (
              <div className="mt-7 rounded-[1.6rem] border border-[color:var(--primary-soft-border)] bg-[linear-gradient(180deg,#fff6ea_0%,#fff1df_100%)] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[color:var(--primary-strong)]">
                  Active Space
                </p>
                <p className="mt-3 text-lg font-semibold text-slate-950">{currentRole.label}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {viewer.organizationName}
                </p>
              </div>
            )}

            <div className={`mt-7 ${collapsed ? "space-y-4" : "space-y-7"}`}>
              <SidebarSection
                title="Overview"
                items={sections.overview}
                active={currentSection ?? "dashboard"}
                roleId={currentRole.id}
                collapsed={collapsed}
              />
              {sections.management.length > 0 ? (
                <SidebarSection
                  title="Management"
                  items={sections.management}
                  active={currentSection ?? "dashboard"}
                  roleId={currentRole.id}
                  collapsed={collapsed}
                />
              ) : null}
            </div>
          </aside>

          <section className="overflow-hidden rounded-[2rem] border border-[color:var(--panel-border)] bg-[linear-gradient(180deg,#fffefd_0%,#fff9f1_100%)] p-4 shadow-[0_24px_70px_rgba(71,45,12,0.08)] md:p-6">
            <TopBar currentRole={currentRole} viewer={viewer} />
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}

function SidebarSection({
  title,
  items,
  active,
  roleId,
  collapsed,
}: {
  title: string;
  items: SidebarItem[];
  active: WorkspaceSection;
  roleId: RoleDefinition["id"];
  collapsed: boolean;
}) {
  return (
    <div>
      {collapsed ? null : (
        <p className="mb-3 px-1 text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
          {title}
        </p>
      )}
      <div className="space-y-1.5">
        {items.map((item) => {
          const isActive = item.key === active;
          return (
            <Link
              key={item.key}
              href={`/workspace/${roleId}?section=${item.key}`}
              className={`group flex items-center ${
                collapsed ? "justify-center px-3 py-3" : "justify-between px-4 py-3"
              } rounded-[1.1rem] text-sm font-medium transition ${
                isActive
                  ? "border border-[color:var(--primary-soft-border)] bg-[color:var(--primary-soft)] text-[color:var(--primary-strong)] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]"
                  : "border border-transparent text-slate-600 hover:border-[color:var(--panel-border)] hover:bg-white"
              }`}
            >
              <span className="flex items-center gap-3">
                {item.icon}
                {collapsed ? null : <span>{item.label}</span>}
              </span>
              {collapsed ? null : (
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    isActive ? "bg-[color:var(--primary)]" : "bg-slate-200"
                  }`}
                />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function getSidebarSections(roleId: RoleDefinition["id"]): {
  overview: SidebarItem[];
  management: SidebarItem[];
} {
  const overview: SidebarItem[] = [
    { key: "dashboard", label: "Dashboard", icon: <SidebarIcon path="M3.5 11.5L12 4l8.5 7.5v7.5a1 1 0 0 1-1 1h-4.5v-6H9v6H4.5a1 1 0 0 1-1-1z" /> },
    { key: "assessments", label: "Assessments", icon: <SidebarIcon path="M7 4h10a1 1 0 0 1 1 1v12a3 3 0 0 1-3 3H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm3 5h6M10 12h6M10 15h4" /> },
    { key: "analytics", label: "Analytics", icon: <SidebarIcon path="M4 19V5m5 14v-7m5 7v-4m5 4V8" /> },
    { key: "attendance", label: "Attendance", icon: <SidebarIcon path="M6 7h12m-9 4h6m-8 6h10M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" /> },
    { key: "reports", label: "Reports", icon: <SidebarIcon path="M5 4h9l5 5v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm9 0v5h5M8 13h8M8 16h6" /> },
    { key: "messages", label: "Messages", icon: <SidebarIcon path="M4 5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" /> },
  ];

  if (roleId === "teacher" || roleId === "admin") {
    return {
      overview,
      management: [
        { key: "users", label: "Users", icon: <SidebarIcon path="M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zM3 20a6 6 0 0 1 18 0" /> },
        { key: "schools", label: "Schools", icon: <SidebarIcon path="M3 9l9-4 9 4-9 4-9-4zm2 4v6m14-6v6M8 19h8" /> },
        { key: "classes", label: "Classes", icon: <SidebarIcon path="M4 6h16v10H4zM4 6l8 5 8-5M8 20h8" /> },
        { key: "interventions", label: "Interventions", icon: <SidebarIcon path="M12 3v6m0 6v6m-6-6h12" /> },
        { key: "exports", label: "Exports", icon: <SidebarIcon path="M12 3v12m0 0l4-4m-4 4l-4-4M5 21h14" /> },
      ],
    };
  }

  return {
    overview,
    management: [],
  };
}

function TopBar({
  currentRole,
  viewer,
}: {
  currentRole: RoleDefinition;
  viewer: SessionUser;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-[color:var(--panel-border)] pb-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-4">
        <div className={`grid h-14 w-14 place-items-center rounded-[1.25rem] ${currentRole.swatch} shadow-[0_14px_35px_rgba(232,147,40,0.2)]`}>
          <span className="text-sm font-black tracking-[0.2em] text-white">{currentRole.short}</span>
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">{viewer.organizationName}</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
              {currentRole.label} Workspace
            </h1>
            <RoleBadge tone={currentRole.badgeTone}>{viewer.organizationSlug}</RoleBadge>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-[220px] rounded-full border border-[color:var(--panel-border)] bg-white px-4 py-3 text-sm text-slate-400 shadow-[0_8px_24px_rgba(15,23,42,0.03)]">
          Search something...
        </div>
        <div className="rounded-full border border-[color:var(--panel-border)] bg-white px-4 py-3 text-sm font-medium text-slate-600">
          {viewer.name}
        </div>
        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="rounded-full bg-[color:var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(232,147,40,0.24)] transition hover:brightness-95"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}

export function HeroCard({
  eyebrow,
  title,
  description,
  cta,
  secondary,
  stats,
  accent,
}: RoleDashboard["hero"]) {
  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-[color:var(--panel-border)] bg-[linear-gradient(135deg,#fff8ec,#fff3e0_56%,#fbe2bf)] px-6 py-7 shadow-[0_24px_70px_rgba(232,147,40,0.12)] md:px-8 md:py-9">
      <div className={`absolute right-[-5%] top-[-10%] h-56 w-56 rounded-full opacity-70 blur-3xl ${accent}`} />
      <div className="absolute left-10 top-10 h-24 w-24 rounded-full border border-white/60" />
      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_260px] lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[color:var(--primary-strong)]">
            {eyebrow}
          </p>
          <h2 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-slate-950 md:text-5xl">
            {title}
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
            {description}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <span className="rounded-full bg-[color:var(--primary)] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(232,147,40,0.2)]">
              {cta}
            </span>
            <span className="rounded-full border border-[color:var(--panel-border)] bg-white px-5 py-3 text-sm font-semibold text-slate-700">
              {secondary}
            </span>
          </div>
        </div>
        <div className="space-y-3 rounded-[1.6rem] border border-white/60 bg-white/65 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-[1.2rem] border border-[color:var(--panel-border)] bg-white px-4 py-4"
            >
              <p className="text-2xl font-semibold text-slate-950">{stat.value}</p>
              <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.9rem] border border-[color:var(--panel-border)] bg-white p-5 shadow-[0_18px_45px_rgba(71,45,12,0.06)] md:p-6">
      <SectionHeading title={title} subtitle={subtitle} />
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <h3 className="text-2xl font-semibold tracking-tight text-slate-950">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

export function MetricGrid({ items }: { items: RoleDashboard["metrics"] }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {items.map((metric) => (
        <div
          key={metric.label}
          className="rounded-[1.8rem] border border-[color:var(--panel-border)] bg-white p-5 shadow-[0_18px_45px_rgba(71,45,12,0.05)]"
        >
          <p className="text-sm font-medium text-slate-500">{metric.label}</p>
          <div className="mt-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-5xl font-semibold tracking-tight text-slate-950">
                {metric.value}
              </p>
              <p className={`mt-3 text-sm font-semibold ${metric.changeTone}`}>
                {metric.change}
              </p>
            </div>
            <div className="flex h-14 items-end gap-1">
              {metric.spark.map((value, index) => (
                <div
                  key={`${metric.label}-${index}`}
                  className={`w-2.5 rounded-full ${metric.barTone}`}
                  style={{ height: `${value}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DataTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: string[][];
}) {
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-[color:var(--panel-border)]">
      <div
        className="grid bg-[color:var(--secondary-soft)] text-sm font-semibold text-slate-500"
        style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
      >
        {columns.map((column) => (
          <div key={column} className="px-4 py-4">
            {column}
          </div>
        ))}
      </div>
      <div>
        {rows.map((row, index) => (
          <div
            key={`${row[0]}-${index}`}
            className="grid border-t border-[color:var(--panel-border)] bg-white text-sm text-slate-700"
            style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
          >
            {row.map((cell, cellIndex) => (
              <div key={`${cell}-${cellIndex}`} className="px-4 py-4">
                {cellIndex === columns.length - 1 && cell.includes("Ready") ? (
                  <RoleBadge tone="emerald">{cell}</RoleBadge>
                ) : cellIndex === columns.length - 1 &&
                  (cell.includes("Monitor") || cell.includes("Draft")) ? (
                  <RoleBadge tone="amber">{cell}</RoleBadge>
                ) : cellIndex === columns.length - 1 && cell.includes("Urgent") ? (
                  <RoleBadge tone="rose">{cell}</RoleBadge>
                ) : (
                  cell
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function InsightList({
  items,
  compact,
}: {
  items: { title: string; detail: string; tone: BadgeTone }[];
  compact?: boolean;
}) {
  const spacingClass = compact ? "space-y-3" : "space-y-4";
  const cardClass = compact ? "px-4 py-4" : "px-5 py-5";

  return (
    <div className={spacingClass}>
      {items.map((item) => (
        <div
          key={item.title}
          className={`rounded-[1.4rem] border border-[color:var(--panel-border)] bg-[color:var(--secondary-soft)] ${cardClass}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-slate-950">{item.title}</p>
              <p className="mt-1 text-sm leading-6 text-slate-500">{item.detail}</p>
            </div>
            <RoleBadge tone={item.tone}>Live</RoleBadge>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProgressList({
  items,
}: {
  items: { label: string; value: string; percent: number; tone: string }[];
}) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-[1.4rem] border border-[color:var(--panel-border)] bg-white p-4"
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-950">{item.label}</p>
              <p className="text-sm text-slate-500">{item.value}</p>
            </div>
            <p className="text-sm font-semibold text-slate-700">{item.percent}%</p>
          </div>
          <div className="h-3 rounded-full bg-[color:var(--secondary-soft)]">
            <div
              className={`h-3 rounded-full ${item.tone}`}
              style={{ width: `${item.percent}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TrendBars({
  items,
}: {
  items: { label: string; value: number; caption: string; tone: string }[];
}) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-2 flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-950">{item.label}</p>
              <p className="text-sm text-slate-500">{item.caption}</p>
            </div>
            <p className="text-sm font-semibold text-slate-700">{item.value}%</p>
          </div>
          <div className="h-3 rounded-full bg-[color:var(--secondary-soft)]">
            <div
              className={`h-3 rounded-full ${item.tone}`}
              style={{ width: `${item.value}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

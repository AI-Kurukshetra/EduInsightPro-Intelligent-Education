import { RoleDefinition } from "@/lib/classly-data";

export const classlyRoles: RoleDefinition[] = [
  {
    id: "admin",
    label: "Administrator",
    short: "AD",
    summary: "District analytics, intervention tracking, and reporting controls.",
    entryCopy: "District View",
    badgeTone: "emerald",
    swatch: "bg-[linear-gradient(135deg,#e89328,#f6be74)]",
  },
  {
    id: "teacher",
    label: "Teacher",
    short: "TC",
    summary: "Assessment publishing, class management, and submission review.",
    entryCopy: "Classroom View",
    badgeTone: "sky",
    swatch: "bg-[linear-gradient(135deg,#d98013,#f1ae58)]",
  },
  {
    id: "parent",
    label: "Parent",
    short: "PR",
    summary: "Family progress, attendance, messages, and learner updates.",
    entryCopy: "Family View",
    badgeTone: "amber",
    swatch: "bg-[linear-gradient(135deg,#e89328,#f4c37e)]",
  },
  {
    id: "student",
    label: "Student",
    short: "ST",
    summary: "Assignments, answers, goals, and progress in one workspace.",
    entryCopy: "Learner View",
    badgeTone: "rose",
    swatch: "bg-[linear-gradient(135deg,#d87a0b,#f0a74b)]",
  },
];

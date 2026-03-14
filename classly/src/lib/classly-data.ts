export type RoleId = "admin" | "teacher" | "parent" | "student";

export type RoleDefinition = {
  id: RoleId;
  label: string;
  short: string;
  summary: string;
  entryCopy: string;
  badgeTone: "emerald" | "sky" | "amber" | "rose";
  swatch: string;
};

type InsightItem = {
  title: string;
  detail: string;
  tone: "emerald" | "sky" | "amber" | "rose" | "slate";
};

type ProgressItem = {
  label: string;
  value: string;
  percent: number;
  tone: string;
};

export type RoleDashboard = {
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    cta: string;
    secondary: string;
    accent: string;
    stats: { label: string; value: string }[];
  };
  spotlight: {
    title: string;
    subtitle: string;
    kicker: string;
    headline: string;
    body: string;
    items: InsightItem[];
  };
  metrics: {
    label: string;
    value: string;
    change: string;
    changeTone: string;
    barTone: string;
    spark: number[];
  }[];
  primaryPanel:
    | {
        title: string;
        subtitle: string;
        type: "table";
        columns: string[];
        rows: string[][];
      }
    | {
        title: string;
        subtitle: string;
        type: "builder";
        formTitle: string;
        formSubtitle: string;
        fields: { label: string; value: string }[];
        actions: { label: string; tone: string }[];
        progressItems: ProgressItem[];
      };
  sidePanel: {
    title: string;
    subtitle: string;
    trend: { label: string; value: number; caption: string; tone: string }[];
  };
  sideList: {
    title: string;
    subtitle: string;
    items: InsightItem[];
  };
  bottomPanels: {
    title: string;
    subtitle: string;
    kind: "progress" | "list";
    items: ProgressItem[] | InsightItem[];
  }[];
};

const dashboards: Record<RoleId, RoleDashboard> = {
  admin: {
    hero: {
      eyebrow: "District Command Center",
      title: "Measure progress before it turns into intervention debt.",
      description:
        "Classly pulls together assessment performance, attendance drift, and family engagement so district leaders can act early instead of reporting late.",
      cta: "Generate district report",
      secondary: "Review early warnings",
      accent: "bg-emerald-500/30",
      stats: [
        { label: "District proficiency", value: "84%" },
        { label: "Attendance stability", value: "96.1%" },
        { label: "Open interventions", value: "27" },
      ],
    },
    spotlight: {
      title: "District pulse",
      subtitle: "Benchmarking, risk review, and leadership actions.",
      kicker: "Featured insight",
      headline: "Grade 8 math recovered 7 points after attendance outreach.",
      body: "Riverside and Northfield both cleared the intervention threshold after counselors contacted families with three-week absentee streaks.",
      items: [
        {
          title: "Board deck ready",
          detail: "Weekly executive summary is staged for export with district, school, and cohort slices.",
          tone: "emerald",
        },
        {
          title: "Benchmark gap narrowing",
          detail: "ELA subgroup variance dropped from 11 points to 6 points in the last reporting window.",
          tone: "sky",
        },
        {
          title: "Review this cohort",
          detail: "Freshman literacy attendance correlation is still above the caution threshold.",
          tone: "amber",
        },
      ],
    },
    metrics: [
      {
        label: "Active learners",
        value: "18,765",
        change: "+2.6% last 7 days",
        changeTone: "text-emerald-600",
        barTone: "bg-emerald-500",
        spark: [22, 18, 36, 58, 70, 41, 43],
      },
      {
        label: "Assessments submitted",
        value: "4,876",
        change: "+0.2% last 7 days",
        changeTone: "text-sky-600",
        barTone: "bg-sky-500",
        spark: [16, 28, 64, 41, 35, 48, 54],
      },
      {
        label: "At-risk alerts",
        value: "678",
        change: "-0.1% last 7 days",
        changeTone: "text-rose-600",
        barTone: "bg-rose-500",
        spark: [35, 48, 62, 30, 74, 42, 68],
      },
    ],
    primaryPanel: {
      title: "Intervention queue",
      subtitle: "Students and cohorts that need district attention this week.",
      type: "table",
      columns: ["Cohort", "School", "Priority", "Owner", "Status"],
      rows: [
        ["Grade 8 Math", "Riverside", "Attendance drift", "Counselor team", "Ready"],
        ["Freshman ELA", "Northfield", "Below benchmark", "Academic lead", "Monitor"],
        ["Grade 5 Reading", "Summit", "Family outreach", "Principal", "Ready"],
        ["Special programs", "Districtwide", "Support staffing", "Operations", "Urgent"],
      ],
    },
    sidePanel: {
      title: "School momentum",
      subtitle: "Average proficiency compared with last reporting window.",
      trend: [
        { label: "Riverside", value: 88, caption: "+6 points from last month", tone: "bg-emerald-500" },
        { label: "Northfield", value: 74, caption: "+3 points from last month", tone: "bg-sky-500" },
        { label: "Summit", value: 81, caption: "+5 points from last month", tone: "bg-amber-500" },
      ],
    },
    sideList: {
      title: "Recommended actions",
      subtitle: "High-value moves surfaced by the demo analytics layer.",
      items: [
        {
          title: "Deploy literacy coaches to Northfield",
          detail: "The support need is concentrated in three Grade 9 sections, making targeted staffing efficient.",
          tone: "emerald",
        },
        {
          title: "Send chronic absence parent digest",
          detail: "Twelve families crossed the 3-absence threshold this week.",
          tone: "amber",
        },
      ],
    },
    bottomPanels: [
      {
        title: "District health",
        subtitle: "Cross-functional operating metrics.",
        kind: "progress",
        items: [
          { label: "Benchmark coverage", value: "Assessments mapped to standards", percent: 91, tone: "bg-emerald-500" },
          { label: "Counselor follow-up", value: "Interventions closed within 72 hours", percent: 76, tone: "bg-sky-500" },
          { label: "Family portal usage", value: "Parents active this month", percent: 68, tone: "bg-amber-500" },
        ],
      },
      {
        title: "Leadership notes",
        subtitle: "Narrative context for the next district review.",
        kind: "list",
        items: [
          {
            title: "Attendance outreach is working",
            detail: "Students with outreach logged improved average submission rates by 12 points.",
            tone: "emerald",
          },
          {
            title: "Summer bridge watchlist prepared",
            detail: "A preliminary list of 34 learners is ready for principal review.",
            tone: "sky",
          },
        ],
      },
    ],
  },
  teacher: {
    hero: {
      eyebrow: "Classroom Intelligence",
      title: "See who needs support before the next quiz makes it obvious.",
      description:
        "Build assessments, watch mastery move in real time, and turn warning flags into calm, practical teacher action.",
      cta: "Create new assessment",
      secondary: "Open intervention notes",
      accent: "bg-sky-500/30",
      stats: [
        { label: "Students on track", value: "26/31" },
        { label: "This week submissions", value: "94%" },
        { label: "Support flags", value: "5" },
      ],
    },
    spotlight: {
      title: "Class snapshot",
      subtitle: "Your current class performance and next-best actions.",
      kicker: "Featured insight",
      headline: "Short-response practice lifted algebra explanation scores by 11%.",
      body: "Students who completed the reflection prompt outperformed the class average on conceptual questions in the next checkpoint.",
      items: [
        {
          title: "Three learners need reteach",
          detail: "Slope-intercept translation remains the most missed standard this week.",
          tone: "amber",
        },
        {
          title: "Attendance and performance stable",
          detail: "Your current section has no new chronic absence alerts.",
          tone: "emerald",
        },
        {
          title: "Parent digest drafted",
          detail: "Family updates for below-target learners are ready to send.",
          tone: "sky",
        },
      ],
    },
    metrics: [
      {
        label: "Average class score",
        value: "82%",
        change: "+4.2% since last assessment",
        changeTone: "text-emerald-600",
        barTone: "bg-emerald-500",
        spark: [22, 38, 44, 57, 68, 61, 73],
      },
      {
        label: "Assignments graded",
        value: "128",
        change: "+18 graded today",
        changeTone: "text-sky-600",
        barTone: "bg-sky-500",
        spark: [14, 34, 28, 56, 72, 63, 58],
      },
      {
        label: "Students below target",
        value: "5",
        change: "-2 from last week",
        changeTone: "text-amber-600",
        barTone: "bg-amber-500",
        spark: [62, 58, 51, 45, 40, 34, 29],
      },
    ],
    primaryPanel: {
      title: "Assessment builder",
      subtitle: "Seeded form showing the intended classroom workflow.",
      type: "builder",
      formTitle: "Launch Algebra Checkpoint 05",
      formSubtitle: "Create a standards-aligned quiz in under a minute.",
      fields: [
        { label: "Class", value: "Grade 8 Math - Section B" },
        { label: "Question mix", value: "4 MCQ, 2 short response, 1 rubric reflection" },
        { label: "Standards", value: "CCSS.8.EE.B.5, CCSS.8.F.A.3" },
        { label: "Due date", value: "March 18, 2026 at 10:00 AM" },
      ],
      actions: [
        { label: "Auto-grade objective items", tone: "bg-emerald-100 text-emerald-800" },
        { label: "Notify parents on low score", tone: "bg-sky-100 text-sky-800" },
        { label: "Save draft", tone: "bg-slate-100 text-slate-700" },
      ],
      progressItems: [
        { label: "Linear equations mastery", value: "23 students at or above target", percent: 74, tone: "bg-emerald-500" },
        { label: "Reasoning in writing", value: "18 students at or above target", percent: 58, tone: "bg-sky-500" },
        { label: "Intervention follow-up", value: "4 notes due this week", percent: 36, tone: "bg-amber-500" },
      ],
    },
    sidePanel: {
      title: "Standard mastery",
      subtitle: "Current section performance by learning target.",
      trend: [
        { label: "Solve equations", value: 87, caption: "Strong across both sections", tone: "bg-emerald-500" },
        { label: "Graph interpretation", value: 76, caption: "Improving with practice", tone: "bg-sky-500" },
        { label: "Written reasoning", value: 58, caption: "Needs small-group reteach", tone: "bg-amber-500" },
      ],
    },
    sideList: {
      title: "Teacher workflow",
      subtitle: "Suggested next actions to keep the class moving.",
      items: [
        {
          title: "Assign small-group reteach",
          detail: "Students Maya, Ethan, and Jordan missed the same concept cluster.",
          tone: "amber",
        },
        {
          title: "Publish mastery celebration",
          detail: "Seventeen learners have maintained a three-assessment growth streak.",
          tone: "emerald",
        },
      ],
    },
    bottomPanels: [
      {
        title: "Classroom health",
        subtitle: "Quick operating signals for today.",
        kind: "progress",
        items: [
          { label: "Attendance", value: "Present today", percent: 96, tone: "bg-emerald-500" },
          { label: "Assignment completion", value: "Last 7 days", percent: 89, tone: "bg-sky-500" },
          { label: "Family responses", value: "Open messages acknowledged", percent: 62, tone: "bg-amber-500" },
        ],
      },
      {
        title: "Intervention notes",
        subtitle: "Recent classroom context from the seed data.",
        kind: "list",
        items: [
          {
            title: "Jordan needs confidence support",
            detail: "Accuracy improves in 1:1 checks but falls during timed work.",
            tone: "rose",
          },
          {
            title: "Maya responded well to peer modeling",
            detail: "Next step is one more short-response practice set.",
            tone: "sky",
          },
        ],
      },
    ],
  },
  parent: {
    hero: {
      eyebrow: "Family Portal",
      title: "Stay informed while there is still time to help.",
      description:
        "One simple place for grades, attendance, teacher feedback, and the milestones your child is working toward this week.",
      cta: "View weekly summary",
      secondary: "Message homeroom teacher",
      accent: "bg-amber-500/30",
      stats: [
        { label: "Current average", value: "88%" },
        { label: "Attendance this term", value: "97%" },
        { label: "Teacher notes", value: "3 new" },
      ],
    },
    spotlight: {
      title: "Student spotlight",
      subtitle: "Family-friendly summary for Jordan Franklin.",
      kicker: "Featured insight",
      headline: "Jordan is showing steady growth in science and reading stamina.",
      body: "A small dip in math reasoning appeared this week, but the teacher has already assigned a targeted practice group and follow-up note.",
      items: [
        {
          title: "Celebrate this",
          detail: "Jordan completed every assignment on time for two straight weeks.",
          tone: "emerald",
        },
        {
          title: "Watch this",
          detail: "Math explanation questions are the only current yellow flag.",
          tone: "amber",
        },
        {
          title: "Teacher outreach sent",
          detail: "A classroom note with suggested home support is waiting in Messages.",
          tone: "sky",
        },
      ],
    },
    metrics: [
      {
        label: "Assignments completed",
        value: "23",
        change: "+5 this week",
        changeTone: "text-emerald-600",
        barTone: "bg-emerald-500",
        spark: [18, 28, 34, 49, 58, 62, 76],
      },
      {
        label: "Average score",
        value: "88%",
        change: "+3 points this month",
        changeTone: "text-sky-600",
        barTone: "bg-sky-500",
        spark: [42, 46, 51, 58, 64, 69, 72],
      },
      {
        label: "Attendance rate",
        value: "97%",
        change: "1 late arrival this month",
        changeTone: "text-amber-600",
        barTone: "bg-amber-500",
        spark: [80, 82, 84, 86, 88, 90, 92],
      },
    ],
    primaryPanel: {
      title: "Recent progress updates",
      subtitle: "A readable family view of grades, attendance, and communication.",
      type: "table",
      columns: ["Area", "Update", "Teacher", "Next check-in"],
      rows: [
        ["Mathematics", "Reasoning responses need practice", "Ms. Rivera", "Monitor"],
        ["Science", "Lab reflections improved strongly", "Mr. Cole", "Ready"],
        ["Reading", "On target and building confidence", "Ms. Singh", "Ready"],
        ["Attendance", "One late arrival logged", "Office", "Draft"],
      ],
    },
    sidePanel: {
      title: "Weekly progress",
      subtitle: "How Jordan is moving across key academic habits.",
      trend: [
        { label: "Homework completion", value: 94, caption: "Consistent all month", tone: "bg-emerald-500" },
        { label: "Class participation", value: 79, caption: "Teacher reports positive engagement", tone: "bg-sky-500" },
        { label: "Math confidence", value: 63, caption: "Practice packet recommended", tone: "bg-amber-500" },
      ],
    },
    sideList: {
      title: "Family actions",
      subtitle: "Simple next steps suggested for home support.",
      items: [
        {
          title: "Review the practice packet together",
          detail: "Ten minutes on explanation prompts should be enough for this week.",
          tone: "amber",
        },
        {
          title: "Reply to the teacher note",
          detail: "Confirm whether after-school support on Thursday works for your schedule.",
          tone: "sky",
        },
      ],
    },
    bottomPanels: [
      {
        title: "Strengths and growth",
        subtitle: "Parent-facing learning trend summary.",
        kind: "progress",
        items: [
          { label: "Science", value: "Strong experimental thinking", percent: 91, tone: "bg-emerald-500" },
          { label: "Reading", value: "Steady comprehension growth", percent: 84, tone: "bg-sky-500" },
          { label: "Math written reasoning", value: "Needs extra reps", percent: 61, tone: "bg-amber-500" },
        ],
      },
      {
        title: "Teacher notes",
        subtitle: "Seeded communication excerpts in plain language.",
        kind: "list",
        items: [
          {
            title: "Jordan participates well in group work",
            detail: "The next step is transferring that confidence into independent explanation questions.",
            tone: "emerald",
          },
          {
            title: "A quick home check-in can help",
            detail: "Asking Jordan to explain one solved math problem aloud would reinforce classroom work.",
            tone: "amber",
          },
        ],
      },
    ],
  },
  student: {
    hero: {
      eyebrow: "Student Workspace",
      title: "Know what is due, what is improving, and what to tackle next.",
      description:
        "Classly turns school data into a clear weekly plan so students can build momentum without guessing where to focus.",
      cta: "Open my study plan",
      secondary: "Check assignment queue",
      accent: "bg-fuchsia-500/30",
      stats: [
        { label: "Goal streak", value: "12 days" },
        { label: "Assignments due", value: "3" },
        { label: "Mastery gained", value: "+9%" },
      ],
    },
    spotlight: {
      title: "Momentum snapshot",
      subtitle: "Personal progress in a calmer, student-friendly voice.",
      kicker: "Featured insight",
      headline: "You are strongest when you slow down on explanation questions.",
      body: "Your recent work shows that accuracy stays high when you use the reflection checklist before submitting. Keep that pattern for math and science this week.",
      items: [
        {
          title: "Current win",
          detail: "Reading stamina improved across the last three assignments.",
          tone: "emerald",
        },
        {
          title: "Focus area",
          detail: "Math written reasoning is still the one area below your target.",
          tone: "amber",
        },
        {
          title: "Upcoming checkpoint",
          detail: "Science lab reflection opens tomorrow at 9:00 AM.",
          tone: "sky",
        },
      ],
    },
    metrics: [
      {
        label: "Overall average",
        value: "86%",
        change: "+4 points this month",
        changeTone: "text-emerald-600",
        barTone: "bg-emerald-500",
        spark: [34, 42, 47, 54, 62, 66, 70],
      },
      {
        label: "Assignments completed",
        value: "31",
        change: "3 due this week",
        changeTone: "text-sky-600",
        barTone: "bg-sky-500",
        spark: [22, 29, 37, 44, 51, 59, 65],
      },
      {
        label: "Mastery streak",
        value: "72%",
        change: "+9% over last 30 days",
        changeTone: "text-rose-600",
        barTone: "bg-rose-500",
        spark: [18, 26, 33, 41, 49, 60, 72],
      },
    ],
    primaryPanel: {
      title: "This week plan",
      subtitle: "A learner checklist based on the seeded data.",
      type: "builder",
      formTitle: "Suggested focus plan",
      formSubtitle: "Three actions to keep momentum going this week.",
      fields: [
        { label: "Top priority", value: "Practice two math explanation prompts" },
        { label: "Quick win", value: "Submit science reflection before Thursday" },
        { label: "Teacher support", value: "Ask Ms. Rivera to review one sample answer" },
        { label: "Goal", value: "Reach 80% mastery in written reasoning" },
      ],
      actions: [
        { label: "Mark plan started", tone: "bg-emerald-100 text-emerald-800" },
        { label: "Open study timer", tone: "bg-rose-100 text-rose-800" },
        { label: "Share with parent", tone: "bg-slate-100 text-slate-700" },
      ],
      progressItems: [
        { label: "Math explanation", value: "Current mastery", percent: 61, tone: "bg-amber-500" },
        { label: "Science reflection", value: "Current mastery", percent: 82, tone: "bg-emerald-500" },
        { label: "Reading stamina", value: "Current mastery", percent: 88, tone: "bg-sky-500" },
      ],
    },
    sidePanel: {
      title: "Personal targets",
      subtitle: "How close you are to your goals this week.",
      trend: [
        { label: "Homework submitted", value: 92, caption: "Almost perfect this month", tone: "bg-emerald-500" },
        { label: "Study plan completion", value: 73, caption: "One task left for this week", tone: "bg-sky-500" },
        { label: "Confidence in math writing", value: 58, caption: "Worth asking for feedback", tone: "bg-rose-500" },
      ],
    },
    sideList: {
      title: "Coach tips",
      subtitle: "Supportive guidance surfaced from the activity trend.",
      items: [
        {
          title: "Use the checklist before you submit",
          detail: "Your strongest work happens when you review evidence and explanations one more time.",
          tone: "emerald",
        },
        {
          title: "Ask for one example answer",
          detail: "Seeing one teacher-approved model could unlock the next jump in confidence.",
          tone: "sky",
        },
      ],
    },
    bottomPanels: [
      {
        title: "Mastery by subject",
        subtitle: "Current progress across your main learning areas.",
        kind: "progress",
        items: [
          { label: "Science", value: "Strong understanding", percent: 89, tone: "bg-emerald-500" },
          { label: "Reading", value: "Growing steadily", percent: 85, tone: "bg-sky-500" },
          { label: "Math reasoning", value: "Needs more reps", percent: 61, tone: "bg-rose-500" },
        ],
      },
      {
        title: "Upcoming work",
        subtitle: "Seeded assignments and reminders.",
        kind: "list",
        items: [
          {
            title: "Science lab reflection",
            detail: "Due Thursday at 9:00 AM. You already completed the experiment notes.",
            tone: "sky",
          },
          {
            title: "Math checkpoint corrections",
            detail: "Redo two explanation items and compare with the rubric.",
            tone: "amber",
          },
        ],
      },
    ],
  },
};

export function isRole(value: string): value is RoleId {
  return value in dashboards;
}

export function getRoleDashboard(role: RoleId): RoleDashboard {
  return dashboards[role];
}

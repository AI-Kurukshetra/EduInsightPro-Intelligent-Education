# Classly

Classly is a Next.js school operations SaaS foundation with local SQLite persistence, secure account login, and organization-scoped teacher and student workspaces.

## Current product foundation

- SaaS landing page at `/`
- Teacher signup creates a new organization and signs the teacher in
- Student signup joins an existing organization using the school code
- Email/password login backed by hashed credentials and server-side sessions
- Protected teacher workspace at `/workspace/teacher`
- Protected student workspace at `/workspace/student`
- Organization-scoped data stored in `data/classly.db`

## Core flow

1. Create a teacher account and organization from `/`.
2. Copy the organization slug shown in the teacher dashboard for student onboarding.
3. Create classes, enroll students, publish assessments, log attendance, send messages, and track interventions.
4. Students can sign up with the organization slug and access their own live assignment and progress data.

## Run locally

```bash
npm run dev
```

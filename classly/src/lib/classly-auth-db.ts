import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { RoleId } from "@/lib/classly-data";
import type {
  LoginInput,
  SessionUser,
  StudentSignupInput,
  TeacherSignupInput,
} from "@/lib/classly-types";
import { query, queryOne } from "@/lib/classly-core-db";

const SESSION_TTL_DAYS = 30;

type AuthResult = {
  viewer: SessionUser;
  token: string;
};

type SessionRow = {
  id: number;
  orgId: number;
  organizationName: string;
  organizationSlug: string;
  role: RoleId;
  name: string;
  email: string;
};

export async function registerTeacherAccount(input: TeacherSignupInput): Promise<AuthResult> {
  const organizationName = input.organizationName.trim();
  const fullName = input.fullName.trim();
  const email = normalizeEmail(input.email);
  const password = input.password.trim();

  if (!organizationName || !fullName || !email || password.length < 8) {
    throw new Error("Organization, full name, email, and an 8 character password are required.");
  }
  if (await findUserByEmail(email)) {
    throw new Error("An account with that email already exists.");
  }

  const organizationSlug = await createUniqueOrganizationSlug(organizationName);
  const orgRow = await queryOne<{ id: number }>(
    "INSERT INTO organizations (name, slug) VALUES (?, ?) RETURNING id",
    [organizationName, organizationSlug],
  );
  if (!orgRow) {
    throw new Error("Unable to create organization.");
  }
  const orgId = orgRow.id;

  const userRow = await queryOne<{ id: number }>(
    `
      INSERT INTO app_users (org_id, role, name, email, password_hash, status)
      VALUES (?, 'teacher', ?, ?, ?, 'active')
      RETURNING id
    `,
    [orgId, fullName, email, hashPassword(password)],
  );
  if (!userRow) {
    throw new Error("Unable to create user.");
  }

  await createDefaultSchool(orgId, organizationName);
  return createSessionForUser(userRow.id);
}

export async function registerStudentAccount(input: StudentSignupInput): Promise<AuthResult> {
  const organizationSlug = input.organizationSlug.trim().toLowerCase();
  const fullName = input.fullName.trim();
  const email = normalizeEmail(input.email);
  const password = input.password.trim();
  const gradeLevel = input.gradeLevel.trim();

  if (!organizationSlug || !fullName || !email || password.length < 8 || !gradeLevel) {
    throw new Error("School code, full name, grade level, email, and an 8 character password are required.");
  }
  if (await findUserByEmail(email)) {
    throw new Error("An account with that email already exists.");
  }

  const organization = await queryOne<{ id: number }>(
    "SELECT id FROM organizations WHERE lower(slug) = lower(?) LIMIT 1",
    [organizationSlug],
  );
  if (!organization) {
    throw new Error("School code not found. Ask your teacher for the organization slug.");
  }

  const userRow = await queryOne<{ id: number }>(
    `
      INSERT INTO app_users (org_id, role, name, email, password_hash, status)
      VALUES (?, 'student', ?, ?, ?, 'active')
      RETURNING id
    `,
    [organization.id, fullName, email, hashPassword(password)],
  );
  if (!userRow) {
    throw new Error("Unable to create user.");
  }

  await query(
    `
      INSERT INTO students (org_id, user_id, name, grade_level)
      VALUES (?, ?, ?, ?)
    `,
    [organization.id, userRow.id, fullName, gradeLevel],
  );

  return createSessionForUser(userRow.id);
}

export async function authenticateUser(input: LoginInput): Promise<AuthResult> {
  const email = normalizeEmail(input.email);
  const password = input.password.trim();
  if (!email || !password) {
    throw new Error("Email and password are required.");
  }

  const user = await findUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error("Invalid email or password.");
  }

  return createSessionForUser(user.id);
}

export async function getSessionUser(token: string): Promise<SessionUser | null> {
  const row = await queryOne<SessionRow>(
    `
      SELECT
        u.id,
        u.org_id AS "orgId",
        o.name AS "organizationName",
        o.slug AS "organizationSlug",
        u.role,
        u.name,
        u.email
      FROM sessions s
      INNER JOIN app_users u ON u.id = s.user_id
      INNER JOIN organizations o ON o.id = u.org_id
      WHERE s.session_token_hash = ? AND s.expires_at > ?
      LIMIT 1
    `,
    [sha256(token), new Date().toISOString()],
  );

  return row ? { ...row } : null;
}

export async function deleteSession(token: string) {
  await query("DELETE FROM sessions WHERE session_token_hash = ?", [sha256(token)]);
}

async function createSessionForUser(userId: number): Promise<AuthResult> {
  await query("DELETE FROM sessions WHERE user_id = ?", [userId]);

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await query(
    `
      INSERT INTO sessions (user_id, session_token_hash, expires_at)
      VALUES (?, ?, ?)
    `,
    [userId, sha256(token), expiresAt],
  );

  const viewer = await getViewerByUserId(userId);
  if (!viewer) {
    throw new Error("Unable to create session.");
  }

  return { viewer, token };
}

async function getViewerByUserId(userId: number): Promise<SessionUser | null> {
  const row = await queryOne<SessionRow>(
    `
      SELECT
        u.id,
        u.org_id AS "orgId",
        o.name AS "organizationName",
        o.slug AS "organizationSlug",
        u.role,
        u.name,
        u.email
      FROM app_users u
      INNER JOIN organizations o ON o.id = u.org_id
      WHERE u.id = ?
      LIMIT 1
    `,
    [userId],
  );
  return row ? { ...row } : null;
}

async function findUserByEmail(email: string) {
  return queryOne<{ id: number; passwordHash: string }>(
    `
      SELECT id, password_hash AS "passwordHash"
      FROM app_users
      WHERE lower(email) = lower(?)
      LIMIT 1
    `,
    [email],
  );
}

async function createDefaultSchool(orgId: number, organizationName: string) {
  const existing = await queryOne<{ id: number }>(
    "SELECT id FROM schools WHERE org_id = ? LIMIT 1",
    [orgId],
  );
  if (existing) {
    return;
  }

  await query(
    `
      INSERT INTO schools (org_id, name, district_name, address)
      VALUES (?, ?, ?, ?)
    `,
    [orgId, organizationName, "Classly District", "Update the school address in settings."],
  );
}

async function createUniqueOrganizationSlug(organizationName: string) {
  const base = slugify(organizationName);
  let candidate = base;
  let index = 1;

  while (
    await queryOne<{ id: number }>(
      "SELECT id FROM organizations WHERE slug = ? LIMIT 1",
      [candidate],
    )
  ) {
    index += 1;
    candidate = `${base}-${index}`;
  }

  return candidate;
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return slug || "classly-school";
}

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, encoded: string) {
  const [salt, expectedHash] = encoded.split(":");
  if (!salt || !expectedHash) {
    return false;
  }
  const passwordHash = scryptSync(password, salt, 64);
  const storedHash = Buffer.from(expectedHash, "hex");
  if (passwordHash.length !== storedHash.length) {
    return false;
  }
  return timingSafeEqual(passwordHash, storedHash);
}

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

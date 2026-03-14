import postgres from "postgres";

type GlobalWithDb = typeof globalThis & {
  __classlySql?: postgres.Sql;
};

function getDb() {
  const globalWithDb = globalThis as GlobalWithDb;
  if (!globalWithDb.__classlySql) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error("DATABASE_URL is not configured.");
    }
    globalWithDb.__classlySql = postgres(databaseUrl, {
      ssl: "require",
      max: 5,
      idle_timeout: 20,
    });
  }
  return globalWithDb.__classlySql;
}

function normalizePlaceholders(text: string) {
  let index = 0;
  return text.replace(/\?/g, () => `$${++index}`);
}

export async function query<T>(text: string, params: postgres.ParameterOrJSON<unknown>[] = []) {
  const sql = getDb();
  const normalized = normalizePlaceholders(text);
  const rows = (await sql.unsafe(
    normalized,
    params as postgres.ParameterOrJSON<never>[],
  )) as T[];
  return rows;
}

export async function queryOne<T>(text: string, params: postgres.ParameterOrJSON<unknown>[] = []) {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export function listPlain<T>(rows: T[]) {
  return rows.map((row) => ({ ...row })) as T[];
}

export function optionalPlain<T>(row: T | null) {
  if (!row) {
    return null;
  }
  return { ...(row as Record<string, unknown>) } as T;
}

export function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

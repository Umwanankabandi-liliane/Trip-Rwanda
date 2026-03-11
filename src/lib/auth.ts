import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getDb } from "./db";
import { newId } from "./id";

const SESSION_COOKIE = "tr_session";

export type Role = "owner" | "admin";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export async function getUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!sessionId) return null;

  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT u.id, u.name, u.email, u.role
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.id = ? AND s.expires_at > ?
    `
    )
    .get(sessionId, new Date().toISOString()) as
    | { id: string; name: string; email: string; role: Role }
    | undefined;

  if (!row) return null;
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}

export async function signIn(email: string, password: string) {
  const db = getDb();
  const user = db
    .prepare(
      `SELECT id, name, email, role, password_hash FROM users WHERE email = ?`
    )
    .get(email.toLowerCase()) as
    | {
        id: string;
        name: string;
        email: string;
        role: Role;
        password_hash: string;
      }
    | undefined;

  if (!user) return { ok: false as const, message: "Invalid credentials." };
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return { ok: false as const, message: "Invalid credentials." };

  const sessionId = newId("sess");
  const now = new Date();
  const expires = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 7); // 7 days

  db.prepare(
    `INSERT INTO sessions (id, user_id, created_at, expires_at) VALUES (?,?,?,?)`
  ).run(sessionId, user.id, now.toISOString(), expires.toISOString());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires,
  });

  return { ok: true as const, role: user.role };
}

export async function signOut() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE)?.value;
  if (sessionId) {
    const db = getDb();
    db.prepare(`DELETE FROM sessions WHERE id = ?`).run(sessionId);
  }
  cookieStore.delete(SESSION_COOKIE);
}


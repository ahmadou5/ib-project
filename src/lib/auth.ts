import { compare, hash } from "bcryptjs";
import { sign, verify, type JwtPayload } from "jsonwebtoken";
import { cookies } from "next/headers";
import { findDummyUserById } from "./dummy-data";

const JWT_SECRET = process.env.JWT_SECRET || "change-me-in-production";
const JWT_EXPIRES_IN = "7d";

export type UserRole =
  | "ADMIN"
  | "DEPARTMENT_PUBLISHER"
  | "CLUB_OFFICER"
  | "VIEWER";

export interface SessionUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  departmentId?: number | null;
  clubId?: number | null;
}

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 10);
}

export async function verifyPassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  return compare(plainPassword, hashedPassword);
}

export function signToken(payload: {
  id: number;
  email: string;
  role: string;
}): string {
  return sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string): JwtPayload | string | null {
  try {
    return verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("session-token")?.value;
  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded || typeof decoded === "string") return null;

  const user = findDummyUserById(Number(decoded.id));
  if (!user) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    departmentId: user.departmentId,
    clubId: user.clubId,
  };
}

export async function requireAuth(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    const error = new Error("Unauthorized") as Error & { status?: number };
    error.status = 401;
    throw error;
  }
  return session;
}

export async function requireRole(
  allowedRoles: UserRole[]
): Promise<SessionUser> {
  const session = await requireAuth();
  if (!allowedRoles.includes(session.role)) {
    const error = new Error("Forbidden") as Error & { status?: number };
    error.status = 403;
    throw error;
  }
  return session;
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  };
}

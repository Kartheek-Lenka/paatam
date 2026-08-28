import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { prisma, type Role } from "@/lib/prisma";

const COOKIE_NAME = "paatam_session";
const SECRET = process.env.AUTH_SECRET || "dev-only-insecure-secret";

type SessionPayload = {
  sub: string;
  email: string;
  role: Role;
  name?: string | null;
  exp: number;
};

function sign(data: string) {
  return createHmac("sha256", SECRET).update(data).update(`:${SECRET.length}`).digest("base64url");
}

function encode(payload: SessionPayload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

function decode(token: string): SessionPayload | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export async function createSession(user: {
  id: string;
  email: string;
  role: Role;
  name?: string | null;
}) {
  const cookieStore = await cookies();
  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name ?? null,
    exp: Date.now() + SESSION_TTL_MS,
  };
  cookieStore.set(COOKIE_NAME, encode(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return decode(token);
});

export async function requireUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  return user ?? null;
}

export async function requireRole(role: Role | Role[]) {
  const session = await getSession();
  if (!session) return null;
  const roles = Array.isArray(role) ? role : [role];
  if (!roles.includes(session.role)) return null;
  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  return user ?? null;
}

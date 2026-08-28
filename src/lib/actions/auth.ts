"use server";

import { z } from "zod";
import { hash, compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession } from "@/lib/auth";
import { revalidatePath } from "next/cache";

const signupSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type ActionState = { error?: string; fieldErrors?: Record<string, string[] | undefined> };

export async function signupAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "auth.emailInUse" };

  const passwordHash = await hash(password, 10);
  let user;
  try {
    user = await prisma.user.create({
      data: { email, passwordHash, name, role: "USER" },
    });
  } catch {
    return { error: "auth.serverError" };
  }

  await createSession({ id: user.id, email: user.email, role: user.role, name: user.name });
  revalidatePath("/", "layout");
  return {};
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.passwordHash) return { error: "auth.invalidCredentials" };

  const ok = await compare(password, user.passwordHash);
  if (!ok) return { error: "auth.invalidCredentials" };

  await createSession({ id: user.id, email: user.email, role: user.role, name: user.name });
  revalidatePath("/", "layout");
  return {};
}

export async function logoutAction() {
  await destroySession();
  revalidatePath("/", "layout");
}

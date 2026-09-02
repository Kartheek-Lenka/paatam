"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { signupAction, loginAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const t = useTranslations();
  const router = useRouter();
  const action = mode === "signup" ? signupAction : loginAction;
  const [state, formAction, pending] = useActionState(action, {});
  const isFirstRender = useRef(true);

  useEffect(() => {
    /* The initial state is {} which looks like a successful result, so we
       skip the first render and only navigate after a real submit. */
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (state && !state.error && !state.fieldErrors) {
      router.push("/dashboard");
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={formAction} className="space-y-4">
      {mode === "signup" && (
        <Field label={t("auth.name")}>
          <Input name="name" autoComplete="name" placeholder={t("auth.namePlaceholder")} />
        </Field>
      )}
      <Field label={t("auth.email")}>
        <Input name="email" type="email" autoComplete="email" placeholder="you@example.com" />
      </Field>
      <Field label={t("auth.password")}>
        <Input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} />
      </Field>

      {state.error && (
        <p className="text-sm text-error">{t(state.error)}</p>
      )}

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? t("auth.loading") : mode === "login" ? t("auth.login") : t("auth.signup")}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {mode === "login" ? (
          <>
            {t("auth.noAccount")}{" "}
            <Link href="/auth/signup" className="font-medium text-primary hover:underline">
              {t("auth.signup")}
            </Link>
          </>
        ) : (
          <>
            {t("auth.haveAccount")}{" "}
            <Link href="/auth/login" className="font-medium text-primary hover:underline">
              {t("auth.login")}
            </Link>
          </>
        )}
      </p>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}

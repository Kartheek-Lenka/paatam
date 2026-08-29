"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/shell/language-toggle";
import { ThemeToggle } from "@/components/shell/theme-toggle";

export function MarketingNav() {
  const t = useTranslations("landing.nav");
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-sm">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="PAATAM">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground shadow-[var(--shadow-soft)]">
            పా
          </div>
          <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
            PAATAM
          </span>
        </Link>

        <div className="ml-6 hidden items-center gap-1 md:flex">
          <Link
            href="/#exams"
            className="rounded-[var(--radius-btn)] px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {t("exams")}
          </Link>
          <Link
            href="/#method"
            className="rounded-[var(--radius-btn)] px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {t("how")}
          </Link>
          <Link
            href="/#features"
            className="rounded-[var(--radius-btn)] px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {t("features")}
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <LanguageToggle />
          <ThemeToggle />
          <Link
            href="/auth/login"
            className="hidden rounded-[var(--radius-btn)] px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex"
          >
            {t("signIn")}
          </Link>
          <Link
            href="/auth/signup"
            className="inline-flex h-10 items-center justify-center rounded-[var(--radius-btn)] bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-soft)] transition-all hover:bg-primary/90 active:translate-y-px"
          >
            {t("start")}
          </Link>
        </div>
      </nav>
    </header>
  );
}

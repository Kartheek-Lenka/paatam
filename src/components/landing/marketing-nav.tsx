"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/shell/language-toggle";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { cn } from "@/lib/utils";
import { IconArrowRight } from "@/components/icons";

const links = [
  { href: "/exams", key: "exams" },
  { href: "/materials", key: "materials" },
  { href: "/mocks", key: "mocks" },
  { href: "/previous-papers", key: "papers" },
  { href: "/current-affairs", key: "currentAffairs" },
];

export function MarketingNav({ signedIn = false }: { signedIn?: boolean }) {
  const t = useTranslations("landing.nav");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-all duration-200",
        scrolled
          ? "border-b border-border bg-background/85 shadow-xs backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <nav className="mx-auto flex h-[4.25rem] max-w-7xl items-center gap-2 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" aria-label="PAATAM">
          <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-brand to-brand-active text-sm font-extrabold text-white shadow-sm">
            పా
          </div>
          <span className="font-display text-[1.15rem] font-extrabold tracking-tight text-foreground">
            PAATAM
          </span>
        </Link>

        <div className="hidden items-center gap-0.5 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-[var(--radius-btn)] px-3 py-2 text-sm font-medium text-foreground-secondary transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              {t(l.key)}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <LanguageToggle />
          <ThemeToggle />
          {signedIn ? (
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-btn)] bg-brand px-4 text-sm font-bold text-white shadow-sm transition-all hover:bg-brand-hover active:translate-y-px"
            >
              <span>{t("start")}</span>
              <IconArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="hidden rounded-[var(--radius-btn)] px-3.5 py-2 text-sm font-semibold text-foreground-secondary transition-colors hover:bg-surface-muted hover:text-foreground sm:inline-flex"
              >
                {t("signIn")}
              </Link>
              <Link
                href="/auth/signup"
                className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-btn)] bg-brand px-4 text-sm font-bold text-white shadow-sm transition-all hover:bg-brand-hover active:translate-y-px"
              >
                <span className="hidden sm:inline">{t("start")}</span>
                <span className="sm:hidden">{t("signIn")}</span>
                <IconArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
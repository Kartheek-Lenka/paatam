"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { HeroVisual } from "@/components/landing/hero-visual";
import { Reveal } from "@/components/landing/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/utils";
import {
  IconArrowRight,
  IconMaterial,
  IconPractice,
  IconTimer,
  IconPapers,
  IconNewspaper,
  IconAnalytics,
  IconGovt,
  IconCheckCircle,
  IconXCircle,
  IconTarget,
  IconPlay,
  IconFlag,
  IconTrend,
  IconSparkle,
  IconBookOpen,
} from "@/components/icons";

/* ---------------------------------------------------------------- Hero */

function Hero() {
  const t = useTranslations("landing.hero");
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="grid-paper absolute inset-0" />
        <div className="glow-indigo absolute -top-32 right-[-10%] h-[34rem] w-[34rem]" />
        <div className="glow-sky absolute bottom-[-20%] left-[-12%] h-[30rem] w-[30rem]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/30 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-16 sm:px-6 sm:pt-24 lg:pb-24">
        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-3.5 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.12em] text-brand-active shadow-xs">
                <IconSparkle className="h-3.5 w-3.5 text-brand" />
                {t("eyebrow")}
              </span>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mt-6 font-display text-[2.6rem] font-extrabold leading-[1.06] tracking-tight text-foreground sm:text-6xl">
                {t("title1")}
              </h1>
            </Reveal>
            <Reveal delay={140}>
              <h1 className="font-display text-[2.6rem] font-extrabold leading-[1.06] tracking-tight sm:text-6xl">
                <span className="bg-gradient-to-r from-brand to-info bg-clip-text text-transparent">
                  {t("title2")}
                </span>
              </h1>
            </Reveal>

            <Reveal delay={200}>
              <p className="mt-6 max-w-xl text-[1.08rem] font-semibold leading-relaxed text-foreground">
                {t("lead")}
              </p>
            </Reveal>
            <Reveal delay={260}>
              <p className="mt-3 max-w-xl text-[1.02rem] leading-relaxed text-foreground-secondary">
                {t("body")}
              </p>
            </Reveal>

            <Reveal delay={320}>
              <div className="mt-9 flex flex-col items-start gap-3 sm:flex-row">
                <Link
                  href="/auth/signup"
                  className="group inline-flex h-12 items-center gap-2 rounded-[var(--radius-btn)] bg-brand px-6 text-base font-bold text-white shadow-md transition-all hover:bg-brand-hover active:translate-y-px"
                >
                  {t("primaryCta")}
                  <IconArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/exams"
                  className="inline-flex h-12 items-center gap-2 rounded-[var(--radius-btn)] border border-border bg-surface px-6 text-base font-semibold text-foreground shadow-xs transition-colors hover:border-border-strong hover:bg-surface-muted"
                >
                  {t("secondaryCta")}
                </Link>
              </div>
            </Reveal>

            <Reveal delay={380}>
              <p className="mt-7 text-[0.85rem] font-medium text-muted-foreground">
                {t("supporting")}
              </p>
            </Reveal>
          </div>

          <Reveal delay={200} className="lg:justify-self-end">
            <HeroVisual />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- Features */

const featureIcons = [
  IconMaterial,
  IconPractice,
  IconTimer,
  IconPapers,
  IconNewspaper,
  IconAnalytics,
];

function Features() {
  const t = useTranslations("landing.features");
  const keys = [
    "study",
    "practice",
    "mock",
    "paper",
    "current",
    "analytics",
  ] as const;

  return (
    <section className="relative border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          lead={t("lead")}
        />

        <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {keys.map((k, i) => {
            const Icon = featureIcons[i];
            const reversed = i % 2 === 1;
            return (
              <Reveal key={k} delay={i * 60}>
                <div
                  className={cn(
                    "group h-full rounded-[var(--radius-lg)] border border-border bg-background p-6 transition-all duration-200 hover:border-border-strong hover:shadow-md",
                    reversed && "lg:-translate-y-3"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-[12px] transition-transform duration-200 group-hover:scale-105",
                      i % 3 === 0 && "tint-indigo text-brand-active",
                      i % 3 === 1 && "tint-mint text-success-foreground",
                      i % 3 === 2 && "tint-sky text-info-foreground"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-foreground">
                    {t(`${k}Title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
                    {t(`${k}Body`)}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- Exam discovery */

function ExamDiscovery() {
  const t = useTranslations("landing.exams");
  const regions = [
    {
      key: "central",
      tint: "tint-indigo",
      accent: "text-brand-active",
      href: "/exams?scope=central",
      count: "20+",
      icon: IconGovt,
    },
    {
      key: "andhra",
      tint: "tint-mint",
      accent: "text-success-foreground",
      href: "/exams?scope=andhra-pradesh",
      count: "12+",
      icon: IconTarget,
    },
    {
      key: "telangana",
      tint: "tint-sky",
      accent: "text-info-foreground",
      href: "/exams?scope=telangana",
      count: "14+",
      icon: IconFlag,
    },
  ] as const;

  return (
    <section className="relative overflow-hidden">
      <div className="glow-indigo absolute right-[-10%] top-10 h-96 w-96" />
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <SectionHeading
            align="left"
            eyebrow={t("eyebrow")}
            title={t("title")}
            lead={t("lead")}
          />
          <Reveal delay={100}>
            <Link
              href="/exams"
              className="group inline-flex h-11 items-center gap-2 rounded-[var(--radius-btn)] border border-border bg-surface px-5 text-sm font-semibold text-foreground shadow-xs transition-colors hover:border-border-strong hover:bg-surface-muted"
            >
              {t("cta")}
              <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {regions.map((r, i) => {
            const Icon = r.icon;
            return (
              <Reveal key={r.key} delay={i * 80}>
                <Link
                  href={r.href}
                  className="group relative block overflow-hidden rounded-[var(--radius-xl)] border border-border p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className={cn("absolute inset-0", r.tint)} />
                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-surface/90 shadow-sm">
                        <Icon className={cn("h-6 w-6", r.accent)} />
                      </div>
                      <span
                        className={cn(
                          "rounded-full bg-surface/80 px-2.5 py-1 font-display text-sm font-bold",
                          r.accent
                        )}
                      >
                        {r.count}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-foreground">
                      {t(`${r.key}Title`)}
                    </h3>
                    <p className="mt-2 text-sm font-medium leading-relaxed text-foreground-secondary">
                      {t(`${r.key}Body`)}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                      {t("startNow")}
                      <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- How it works */

function Process() {
  const t = useTranslations("landing.system");
  const steps = [1, 2, 3, 4, 5, 6].map((n) => ({
    title: t(`step${n}Title`),
    body: t(`step${n}Body`),
  }));

  return (
    <section className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          lead={t("lead")}
        />

        <div className="relative mt-16">
          <div className="pointer-events-none absolute inset-x-0 top-7 hidden h-px bg-gradient-to-r from-brand/10 via-brand/40 to-brand/10 lg:block" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-6 lg:gap-5">
            {steps.map((s, i) => (
              <Reveal key={i} delay={i * 70}>
                <div className="relative text-center lg:text-left">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-brand/25 bg-surface font-display text-lg font-extrabold text-brand shadow-sm lg:mx-0">
                    0{i + 1}
                  </div>
                  <h3 className="mt-4 font-display text-[0.95rem] font-bold text-foreground">
                    {s.title}
                  </h3>
                  <p className="mt-1.5 text-[0.82rem] leading-relaxed text-foreground-secondary">
                    {s.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Mock test show */

function MockShowcase() {
  const t = useTranslations("landing.mockSection");
  return (
    <section className="relative overflow-hidden">
      <div className="glow-indigo absolute left-[-10%] bottom-0 h-96 w-96" />
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionHeading
              align="left"
              eyebrow={t("eyebrow")}
              title={t("title")}
              lead={t("lead")}
            />
            <div className="mt-8 space-y-3">
              {[
                { l: t("accuracyLabel"), v: "84%" },
                { l: t("scoreLabel"), v: "148 / 200" },
              ].map((s) => (
                <div
                  key={s.l}
                  className="flex items-center justify-between rounded-[12px] border border-border bg-surface px-4 py-3"
                >
                  <span className="text-sm font-medium text-foreground-secondary">
                    {s.l}
                  </span>
                  <span className="font-display text-base font-extrabold text-foreground">
                    {s.v}
                  </span>
                </div>
              ))}
              <div className="rounded-[12px] border border-border bg-surface px-4 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground-secondary">
                    {t("weakLabel")}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-error-soft px-2 py-0.5 text-xs font-semibold text-error-foreground">
                    <IconXCircle className="h-3.5 w-3.5" /> {t("wrongLabel")}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div className="h-full w-2/3 rounded-full bg-brand" />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-foreground-secondary">
                  {t("recommendation")}
                </p>
              </div>
            </div>
          </div>

          <Reveal delay={120}>
            <div className="overflow-hidden rounded-[var(--radius-hero)] border border-border bg-surface shadow-md">
              <div className="flex items-center justify-between border-b border-border bg-surface-muted/70 px-5 py-3">
                <div className="flex items-center gap-2">
                  <IconTimer className="h-4 w-4 text-brand" />
                  <span className="text-sm font-bold text-foreground">SSC CGL · Full Mock</span>
                </div>
                <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-xs font-bold tabular-nums text-warning-foreground">
                  24:12 left
                </span>
              </div>
              <div className="space-y-4 p-6">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <IconCheckCircle className="h-3.5 w-3.5 text-success" />
                  Question palette: 18 answered · 4 marked · 8 left
                </div>
                <div className="rounded-[12px] border border-border bg-background p-5">
                  <div className="text-sm text-muted-foreground">Q. 12</div>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-foreground">
                    If 15% of a number is 45, what is 40% of that number?
                  </p>
                  <div className="mt-4 grid gap-2">
                    {["96", "120", "112", "132"].map((o, i) => (
                      <div
                        key={o}
                        className={cn(
                          "flex items-center justify-between rounded-[10px] border px-3.5 py-2.5 text-sm",
                          i === 1
                            ? "border-brand bg-brand-soft font-semibold text-brand-active"
                            : "border-border bg-surface text-foreground"
                        )}
                      >
                        {o}
                        {i === 1 && <IconCheckCircle className="h-4 w-4 text-success" />}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success-foreground">
                    <IconCheckCircle className="h-3.5 w-3.5" /> {t("correctLabel")}: 18
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-error-soft px-2.5 py-1 text-xs font-semibold text-error-foreground">
                    <IconXCircle className="h-3.5 w-3.5" /> {t("wrongLabel")}: 4
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------- Papers show */

function PaperShowcase() {
  const t = useTranslations("landing.paperSection");
  return (
    <section className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal delay={120} className="order-2 lg:order-1">
            <div className="overflow-hidden rounded-[var(--radius-hero)] border border-border bg-surface shadow-md">
              <div className="border-b border-border bg-surface-muted/70 px-5 py-4">
                <span className="font-display text-base font-extrabold text-foreground">
                  {t("exam")} · {t("year")} · {t("stage")}
                </span>
                <div className="mt-1 text-xs font-medium text-foreground-secondary">
                  {t("subject")}
                </div>
              </div>
              <div className="space-y-2 p-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-[10px] border border-border bg-background px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-[8px] tint-indigo">
                        <IconPapers className="h-4 w-4 text-brand-active" />
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-foreground">
                          Paper {2024 - i}
                        </div>
                        <div className="text-xs text-muted-foreground">Tier 1 · General</div>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
                        i % 2 === 0
                          ? "bg-success-soft text-success-foreground"
                          : "bg-warning-soft text-warning-foreground"
                      )}
                    >
                      {i % 2 === 0 ? "100 Qs" : "75 Qs"}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border px-5 py-4">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-brand px-4 py-2 text-xs font-bold text-white">
                    {t("practice")}
                  </span>
                  <span className="rounded-full border border-border px-4 py-2 text-xs font-semibold text-foreground">
                    {t("view")}
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          <div className="order-1 lg:order-2">
            <SectionHeading
              align="left"
              eyebrow={t("eyebrow")}
              title={t("title")}
              lead={t("lead")}
            />
            <p className="mt-6 flex items-center gap-2 text-sm font-medium text-foreground-secondary">
              <IconTrend className="h-4 w-4 text-info" />
              {t("questions")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------- Analytics show */

function AnalyticsShowcase() {
  const t = useTranslations("landing.analyticsSection");
  const bars = [52, 58, 56, 66, 70, 74];
  return (
    <section className="relative overflow-hidden">
      <div className="glow-sky absolute right-[-10%] top-1/3 h-96 w-96" />
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          lead={t("lead")}
        />

        <div className="mt-16 grid gap-5 md:grid-cols-4">
          {[
            { k: "questionsSolved", v: "1,248", ic: IconBookOpen, tint: "tint-indigo", tc: "text-brand-active" },
            { k: "testsCompleted", v: "24", ic: IconTarget, tint: "tint-sky", tc: "text-info-foreground" },
            { k: "studyTime", v: "186h", ic: IconTimer, tint: "tint-mint", tc: "text-success-foreground" },
            { k: "streak", v: "24 days", ic: IconFlag, tint: "tint-amber", tc: "text-warning-foreground" },
          ].map((s, i) => {
            const Icon = s.ic;
            return (
              <Reveal key={s.k} delay={i * 60}>
                <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5">
                  <div className={cn("flex h-10 w-10 items-center justify-center rounded-[10px]", s.tint)}>
                    <Icon className={cn("h-5 w-5", s.tc)} />
                  </div>
                  <div className="mt-4 font-display text-2xl font-extrabold tabular-nums text-foreground">
                    {s.v}
                  </div>
                  <div className="text-xs font-medium text-muted-foreground">{t(s.k)}</div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={120}>
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-foreground">{t("trendNote")}</div>
                <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success-foreground">
                  <IconTrend className="h-3.5 w-3.5" /> {t("improving")}
                </span>
              </div>
              <div className="mt-6 flex h-40 items-end gap-3">
                {bars.map((h, i) => (
                  <TrendBar key={i} h={h} i={i} />
                ))}
              </div>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6">
              <div className="text-sm font-bold text-foreground">
                {t("strong")} / {t("weak")}
              </div>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">Reasoning</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success-foreground">
                    {t("strong")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">Quant</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-active">
                    {t("steady")}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">GK</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning-foreground">
                    {t("weak")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function TrendBar({ h, i }: { h: number; i: number }) {
  return (
    <div
      className="flex flex-1 flex-col items-center gap-2"
      key={i}
    >
      <div
        className="w-full rounded-t-[6px] bg-gradient-to-t from-brand to-info transition-all duration-500"
        style={{ height: `${h * 1.9}px` }}
      />
      <span className="text-[0.65rem] font-semibold text-muted-foreground">W{i + 1}</span>
    </div>
  );
}

/* ----------------------------------------------------------- Final CTA */

function FinalCTA() {
  const t = useTranslations("landing.finalCta");
  return (
    <section className="relative overflow-hidden border-t border-border bg-gradient-to-b from-surface to-background">
      <div className="pointer-events-none absolute inset-0">
        <div className="dot-grid absolute inset-0 opacity-40" />
        <div className="glow-indigo absolute bottom-[-30%] left-1/2 h-[28rem] w-[28rem] -translate-x-1/2" />
      </div>
      <div className="relative mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 sm:py-32">
        <Reveal>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3.5 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-brand-active">
            <IconPlay className="h-3.5 w-3.5" />
            {t("badge")}
          </span>
          <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl">
            {t("title")}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-foreground-secondary">
            {t("lead")}
          </p>
        </Reveal>
        <Reveal delay={120}>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/auth/signup"
              className="group inline-flex h-[3.25rem] items-center gap-2 rounded-[var(--radius-btn)] bg-brand px-8 text-base font-bold text-white shadow-md transition-all hover:bg-brand-hover active:translate-y-px"
            >
              {t("cta")}
              <IconArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/exams"
              className="inline-flex h-[3.25rem] items-center gap-2 rounded-[var(--radius-btn)] border border-border bg-surface px-8 text-base font-semibold text-foreground shadow-xs transition-colors hover:border-border-strong hover:bg-surface-muted"
            >
              {t("secondaryCta")}
            </Link>
          </div>
          <p className="mt-5 text-sm font-medium text-muted-foreground">{t("note")}</p>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Export */

export function LandingContent() {
  return (
    <>
      <Hero />
      <Features />
      <ExamDiscovery />
      <Process />
      <MockShowcase />
      <PaperShowcase />
      <AnalyticsShowcase />
      <FinalCTA />
    </>
  );
}
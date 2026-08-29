"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  IconBook,
  IconTarget,
  IconClock,
  IconTrend,
  IconLayers,
  IconRefresh,
  IconShield,
  IconSparkle,
  IconArrowRight,
} from "@/components/icons";

function SectionHeading({
  badge,
  title,
  lead,
}: {
  badge?: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {badge && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent-foreground">
          <IconSparkle className="h-3.5 w-3.5" />
          {badge}
        </span>
      )}
      <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h2>
      {lead && (
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          {lead}
        </p>
      )}
    </div>
  );
}

function Hero() {
  const t = useTranslations("landing.hero");
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="dot-grid absolute inset-0" />
        <div className="glow-saffron absolute -top-24 right-0 h-96 w-96" />
        <div className="glow-teal absolute bottom-0 left-0 h-80 w-80" />
        <div className="glow-navy absolute left-1/3 top-10 h-72 w-72" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-medium text-muted-foreground shadow-[var(--shadow-soft)]">
            <span className="h-2 w-2 rounded-full bg-accent" />
            {t("badge")}
          </span>

          <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-6xl">
            {t("title1")}
            <span className="block text-secondary">{t("title2")}</span>
            <span className="block text-accent">{t("title3")}</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {t("lead")}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/auth/signup"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-btn)] bg-primary px-7 text-base font-semibold text-primary-foreground shadow-[var(--shadow-pop)] transition-all hover:bg-primary/90 active:translate-y-px"
            >
              {t("primaryCta")}
              <IconArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/exams"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-btn)] border border-border bg-surface px-7 text-base font-semibold text-foreground shadow-[var(--shadow-soft)] transition-colors hover:border-foreground/15 hover:bg-muted"
            >
              {t("secondaryCta")}
            </Link>
          </div>

          <ul className="mt-12 flex flex-col items-center justify-center gap-3 text-sm font-medium text-muted-foreground sm:flex-row sm:gap-8">
            <li className="flex items-center gap-2">
              <IconBook className="h-4 w-4 text-accent" />
              {t("trust1")}
            </li>
            <li className="flex items-center gap-2">
              <IconTarget className="h-4 w-4 text-accent" />
              {t("trust2")}
            </li>
            <li className="flex items-center gap-2">
              <IconClock className="h-4 w-4 text-accent" />
              {t("trust3")}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

const methodSteps = [
  { icon: IconLayers, key: "understand", title: "Understand", desc: "Grasp each concept through clear, exam-focused explanations instead of memorising snippets." },
  { icon: IconTarget, key: "practice", title: "Practice", desc: "Apply what you learn with purpose-built questions that mirror real exam patterns." },
  { icon: IconClock, key: "revise", title: "Revise", desc: "Spaced, scheduled revision surfaces what you are about to forget — at the right time." },
  { icon: IconTrend, key: "master", title: "Master", desc: "Track mastery across every topic and walk in confident on exam day." },
];

function Method() {
  const t = useTranslations("landing.method");
  return (
    <section id="method" className="bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <SectionHeading badge={t("badge")} title={t("title")} lead={t("lead")} />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {methodSteps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div
                key={step.key}
                className="surface group relative p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[var(--shadow-soft)]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="font-display text-4xl font-extrabold text-border">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Why() {
  const t = useTranslations("landing.why");
  const points = [
    { icon: IconShield, title: "Exam-specific", desc: "Everything is mapped to the exact syllabus and pattern of the exam you are targeting." },
    { icon: IconRefresh, title: "Built to retain", desc: "Revision and mastery loops are designed around how memory actually works." },
    { icon: IconTrend, title: "Measure what matters", desc: "See your progress and weak areas at a glance, so you always know what to do next." },
  ];
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
      <SectionHeading badge={t("badge")} title={t("title")} lead={t("lead")} />
      <div className="mt-14 grid gap-6 sm:grid-cols-3">
        {points.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="surface p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15 text-accent-foreground">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-lg font-bold text-foreground">
                {p.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {p.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function FinalCTA() {
  const t = useTranslations("landing.finalCta");
  return (
    <section className="relative overflow-hidden bg-primary">
      <div className="dot-grid absolute inset-0 opacity-[0.1]" />
      <div className="glow-saffron absolute -bottom-32 -right-16 h-96 w-96 opacity-30" />
      <div className="glow-teal absolute -left-16 top-0 h-72 w-72 opacity-20" />
      <div className="relative mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 sm:py-24">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/25 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent">
          <IconSparkle className="h-3.5 w-3.5" />
          {t("badge")}
        </span>
        <h2 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-primary-foreground sm:text-5xl">
          {t("title")}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-primary-foreground/80">
          {t("lead")}
        </p>
        <Link
          href="/auth/signup"
          className="mt-9 inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-btn)] bg-accent px-7 text-base font-bold text-accent-foreground shadow-[var(--shadow-pop)] transition-all hover:bg-accent/90 active:translate-y-px"
        >
          {t("cta")}
          <IconArrowRight className="h-5 w-5" />
        </Link>
        <p className="mt-4 text-sm font-medium text-primary-foreground/60">
          {t("note")}
        </p>
      </div>
    </section>
  );
}

export function LandingContent() {
  return (
    <>
      <Hero />
      <Method />
      <Why />
      <FinalCTA />
    </>
  );
}

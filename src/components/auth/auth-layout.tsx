import type { ReactNode } from "react";
import Link from "next/link";
import { IconArrowRight, IconTarget, IconBrain, IconTimer } from "@/components/icons";

function BrandMark() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-base font-bold text-white shadow-md">
      పా
    </div>
  );
}

const highlights = [
  {
    icon: IconTarget,
    title: "Find your exam",
    body: "Every competitive exam, its pattern, syllabus and past papers.",
  },
  {
    icon: IconBrain,
    title: "Learn with focus",
    body: "Concise concept notes that respect your prep time.",
  },
  {
    icon: IconTimer,
    title: "Practice on purpose",
    body: "Mock tests and PYQs with instant, honest analysis.",
  },
];

export function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* Form side */}
      <div className="flex flex-col px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-sm flex-1 space-y-8">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div className="leading-tight">
              <div className="font-display text-lg font-extrabold tracking-tight text-foreground">
                PAATAM
              </div>
              <div className="text-[0.65rem] uppercase tracking-wider text-foreground-muted">
                Learn · Practice · Master
              </div>
            </div>
          </div>

          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-[0.95rem] font-medium text-foreground-secondary">{subtitle}</p>
            )}
          </div>

          {children}
        </div>
      </div>

      {/* Brand side */}
      <div className="surface relative hidden overflow-hidden border-l border-border lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="dot-grid absolute inset-0 opacity-[0.10]" />
        <div className="glow-indigo absolute -bottom-24 -right-20 h-96 w-96" />
        <div className="glow-sky absolute -left-16 top-24 h-72 w-72 opacity-80" />

        <Link
          href="/"
          className="focus-ring relative flex items-center gap-2.5 text-foreground hover:opacity-90"
        >
          <BrandMark />
          <span className="font-display text-lg font-extrabold">PAATAM</span>
        </Link>

        <div className="relative max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand-active">
            Intelligent preparation
          </div>
          <h2 className="mt-5 font-display text-4xl font-extrabold leading-tight tracking-tight text-foreground">
            Master your exam with a system that remembers.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-foreground-secondary">
            Understand concepts, practice with purpose, revise at the right
            time, and master what matters.
          </p>

          <ul className="mt-8 space-y-3">
            {highlights.map((h) => {
              const Icon = h.icon;
              return (
                <li key={h.title} className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-soft">
                    <Icon className="h-4.5 w-4.5 text-brand-active" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-foreground">{h.title}</div>
                    <div className="text-sm font-medium text-foreground-secondary">{h.body}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <Link
          href="/exams"
          className="group relative inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline"
        >
          Explore exams
          <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
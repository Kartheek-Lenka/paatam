import type { ReactNode } from "react";
import Link from "next/link";

function BrandMark() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground shadow-[var(--shadow-soft)]">
      పా
    </div>
  );
}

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
        <div className="mx-auto w-full max-w-sm flex-1 space-y-6">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div className="leading-tight">
              <div className="font-display text-lg font-extrabold tracking-tight text-foreground">
                PAATAM
              </div>
              <div className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                Learn · Practice · Master
              </div>
            </div>
          </div>

          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-muted-foreground">{subtitle}</p>
            )}
          </div>

          {children}
        </div>
      </div>

      {/* Brand side */}
      <div className="relative hidden overflow-hidden bg-primary lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="dot-grid absolute inset-0 opacity-[0.12]" />
        <div className="glow-saffron absolute -bottom-24 -right-20 h-96 w-96 opacity-40" />
        <div className="glow-teal absolute -left-16 top-24 h-72 w-72 opacity-30" />

        <Link
          href="/"
          className="focus-ring relative flex items-center gap-2.5 text-primary-foreground hover:opacity-90"
        >
          <BrandMark />
          <span className="font-display text-lg font-extrabold">PAATAM</span>
        </Link>

        <div className="relative max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/25 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent">
            Intelligent preparation
          </div>
          <h2 className="mt-5 font-display text-4xl font-extrabold leading-tight tracking-tight text-primary-foreground">
            Master your exam with a system that remembers.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-primary-foreground/80">
            Understand concepts, practice with purpose, revise at the right
            time, and master what matters.
          </p>
        </div>

        <div className="relative flex items-center gap-4">
          <div className="h-px flex-1 bg-primary-foreground/15" />
          <span className="font-display text-2xl font-extrabold tracking-tight text-primary-foreground">
            Learn · Practice · Master
          </span>
          <div className="h-px flex-1 bg-primary-foreground/15" />
        </div>
      </div>
    </div>
  );
}

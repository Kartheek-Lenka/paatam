import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/queries/dashboard";
import { ProgressRing } from "@/components/ui/progress-ring";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import {
  IconArrowRight,
  IconFlame,
  IconZap,
  IconTimer,
  IconTarget,
  IconBookOpen,
  IconPlay,
  IconBrain,
  IconStar,
} from "@/components/icons";
import { cn } from "@/lib/utils";

async function greeting(t: Awaited<ReturnType<typeof getTranslations>>) {
  const hour = new Date().getUTCHours() + 5.5;
  if (hour < 12) return t("home.greetingMorning");
  if (hour < 17) return t("home.greetingAfternoon");
  return t("home.greetingEvening");
}

const tasksIcons = [
  { icon: IconBookOpen, tint: "tint-sky", tc: "text-info-foreground" },
  { icon: IconZap, tint: "tint-indigo", tc: "text-brand-active" },
  { icon: IconPlay, tint: "tint-mint", tc: "text-success-foreground" },
  { icon: IconTimer, tint: "tint-amber", tc: "text-warning-foreground" },
];

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const session = await requireUser();
  if (!session) {
    redirect({ href: "/auth/login", locale });
    return null;
  }

  const data = await getDashboardData(session.id);

  const prepLevel = data.totalAttempts > 0 ? Math.min(85, 15 + Math.round(data.totalAttempts / 18)) : 8;
  const avgAcc = Math.round(data.avgAccuracy * 10) / 10;
  const examName =
    locale === "te" && data.primaryExam?.nameTe
      ? data.primaryExam.nameTe
      : data.primaryExam?.name ?? "";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[1.7rem] font-extrabold tracking-tight text-foreground">
            {await greeting(t)}
            {session?.name ? `, ${session.name.split(" ")[0]}.` : "."}
          </h1>
          <p className="mt-1 text-[0.95rem] font-medium text-foreground-secondary">
            {t("dash.title")}
          </p>
        </div>
        {examName && (
          <Link
            href={data.primaryExam ? `/exams/${data.primaryExam.slug}` : "/exams"}
            className="group inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm font-bold text-foreground shadow-xs transition-colors hover:border-border-strong"
          >
            <IconTarget className="h-4 w-4 text-brand" />
            {examName}
            <IconArrowRight className="h-3.5 w-3.5 text-foreground-muted transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      {/* Top area — mixed, not identical stat cards */}
      <div className="grid gap-5 lg:grid-cols-[1.15fr_1.85fr]">
        <div className="surface relative overflow-hidden p-6">
          <div className="glow-indigo absolute -right-10 -top-10 h-48 w-48" />
          <div className="relative flex items-center gap-6">
            <ProgressRing
              value={prepLevel}
              size={112}
              stroke={9}
              tone="primary"
              sublabel={t("dash.overall")}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <IconFlame className="h-5 w-5 text-warning" />
                <span className="font-display text-2xl font-extrabold tabular-nums text-foreground">
                  {data.streak}
                </span>
                <span className="text-sm font-semibold text-foreground-secondary">
                  {t("dash.streak")}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-2 text-foreground-secondary">
                <IconTarget className="h-4 w-4 text-brand" />
                <span className="text-sm font-medium">{examName || t("dash.noPlan")}</span>
              </div>
              <div className="mt-2 h-1.5 w-full max-w-[12rem] overflow-hidden rounded-full bg-surface-muted">
                <div className="h-full rounded-full bg-gradient-to-r from-warning to-brand" style={{ width: `${Math.min(100, data.streak * 6)}%` }} />
              </div>
              <p className="mt-3 text-xs text-foreground-muted">{t("dash.day")} {data.streak} · {t("dash.noAttempts")}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            {
              label: t("dash.questionsSolved"),
              value: data.totalAttempts.toLocaleString(),
              icon: IconZap,
              tint: "tint-indigo",
              tc: "text-brand-active",
              href: "/practice",
            },
            {
              label: t("dash.mockTests"),
              value: String(data.mockCount),
              icon: IconTimer,
              tint: "tint-sky",
              tc: "text-info-foreground",
              href: "/mocks",
            },
            {
              label: t("dash.accuracy"),
              value: `${Math.round(avgAcc)}%`,
              icon: IconTarget,
              tint: "tint-mint",
              tc: "text-success-foreground",
              href: "/analytics",
            },
            {
              label: t("dash.streak"),
              value: `${data.streak} ${t("dash.days")}`,
              icon: IconFlame,
              tint: "tint-amber",
              tc: "text-warning-foreground",
              href: "/progress",
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.label}
                href={s.href}
                className="surface surface-interactive group flex flex-col justify-between p-4"
              >
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-[10px]", s.tint)}>
                  <Icon className={cn("h-4.5 w-4.5", s.tc)} />
                </div>
                <div className="mt-4">
                  <div className="font-display text-2xl font-extrabold tabular-nums text-foreground">
                    {s.value}
                  </div>
                  <div className="text-xs font-semibold text-foreground-muted">{s.label}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Main grid — continue learning + plan | recommendations */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Continue learning */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-[1.05rem] font-bold text-foreground">
                {t("dash.continueLearning")}
              </h2>
              <Link href="/materials" className="text-sm font-bold text-brand hover:underline">
                {t("dash.viewAll")}
              </Link>
            </div>
            {data.materials.length === 0 ? (
              <EmptyState
                title={t("dash.noPlan")}
                icon={<IconBookOpen className="h-5 w-5" />}
              />
            ) : (
              <div className="space-y-3">
                {data.materials.map((c) => {
                  const name = locale === "te" && c.nameTe ? c.nameTe : c.name;
                  const topicName =
                    locale === "te" && c.topic?.nameTe ? c.topic.nameTe : c.topic?.name;
                  const href = `/learn/${c.subject?.slug ?? "general-studies"}/${c.topic?.slug ?? "indian-polity"}/${c.slug}`;
                  return (
                    <Link
                      key={c.id}
                      href={href}
                      className="surface surface-interactive group flex items-center gap-4 p-4"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] tint-indigo">
                        <IconBookOpen className="h-5 w-5 text-brand-active" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-foreground-muted">
                          <span>{topicName}</span>
                          <span className="text-foreground-muted/50">·</span>
                          <span>{c._count.questions} {t("dash.questions")}</span>
                        </div>
                        <div className="mt-0.5 truncate font-semibold text-foreground">
                          {name}
                        </div>
                      </div>
                      <span className="hidden items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1.5 text-xs font-bold text-brand-active sm:inline-flex">
                        {t("dash.continue")}
                        <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Today's plan */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-[1.05rem] font-bold text-foreground">
                {t("dash.todaysPlan")}
              </h2>
              <Link href="/study-plan" className="text-sm font-bold text-brand hover:underline">
                {t("dash.viewAll")}
              </Link>
            </div>
            {data.plan && data.plan.items.length > 0 ? (
              <div className="surface divide-y divide-border">
                {data.plan.items.map((item, i) => {
                  const T = tasksIcons[i % tasksIcons.length];
                  const Icon = T.icon;
                  return (
                    <div key={item.id} className="flex items-center gap-4 px-4 py-3.5">
                      <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]", T.tint)}>
                        <Icon className={cn("h-4 w-4", T.tc)} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-foreground">{item.title}</div>
                        <div className="text-xs font-medium text-foreground-muted">
                          {item.taskType.toLowerCase()} · {item.day > 1 ? `${item.day} ${t("dash.days")}` : t("dash.day")}
                        </div>
                      </div>
                      <Badge tone={item.done ? "success" : "neutral"} dot>
                        {item.done ? t("dash.mockDone") : t("dash.day")}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title={t("dash.noPlan")}
                body={t("dash.noPlanBody")}
                icon={<IconBrain className="h-5 w-5" />}
                action={
                  <Link href="/study-plan">
                    <Button size="sm">{t("dash.createPlan")}</Button>
                  </Link>
                }
              />
            )}
          </section>
        </div>

        {/* Recommended */}
        <aside className="space-y-6">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-[1.05rem] font-bold text-foreground">
                {t("dash.recommended")}
              </h2>
            </div>
            <div className="space-y-3">
              <RecoCard
                icon={<IconBrain className="h-4 w-4 text-brand-active" />}
                tint="tint-indigo"
                title={t("dash.revise")}
                body="Percentages · Percent Concepts"
                href="/practice?mode=revision"
                cta={t("dash.revise")}
              />
              <RecoCard
                icon={<IconZap className="h-4 w-4 text-info-foreground" />}
                tint="tint-sky"
                title={t("dash.practice")}
                body="Indian Polity · 20 Questions"
                href="/practice?topic=indian-polity"
                cta={t("dash.practice")}
              />
              <RecoCard
                icon={<IconTimer className="h-4 w-4 text-success-foreground" />}
                tint="tint-mint"
                title={t("dash.takeTest")}
                body="SSC CGL · Quantitative Sectional"
                href="/mocks"
                cta={t("dash.takeTest")}
              />
            </div>
          </section>

          <section className="surface p-5">
            <div className="flex items-center gap-2">
              <IconStar className="h-4 w-4 text-warning" />
              <h3 className="font-display text-sm font-bold text-foreground">{t("dash.yourProgress")}</h3>
            </div>
            <div className="mt-4 space-y-4">
              {data.mockAttempts.length > 0 ? (
                data.mockAttempts.slice(0, 3).map((m) => (
                  <div key={m.id}>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-foreground-secondary">Mock</span>
                      <span className="tabular-nums text-foreground">
                        {Math.round(m.accuracy ?? 0)}%
                      </span>
                    </div>
                    <ProgressBar
                      value={m.accuracy ?? 0}
                      tone={m.accuracy != null && m.accuracy >= 70 ? "success" : "primary"}
                      className="mt-1.5"
                      max={100}
                    />
                  </div>
                ))
              ) : (
                <p className="text-xs leading-relaxed text-foreground-muted">{t("dash.noAttempts")}</p>
              )}
            </div>
            <Link
              href="/mocks"
              className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline"
            >
              {t("dash.viewAll")}
              <IconArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

function RecoCard({
  icon,
  tint,
  title,
  body,
  href,
  cta,
}: {
  icon: React.ReactNode;
  tint: string;
  title: string;
  body: string;
  href: string;
  cta: string;
}) {
  return (
    <Link
      href={href}
      className="surface surface-interactive group flex items-center gap-3.5 p-4"
    >
      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px]", tint)}>
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-bold text-foreground">{title}</div>
        <div className="truncate text-xs font-medium text-foreground-muted">{body}</div>
      </div>
      <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
        {cta}
        <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
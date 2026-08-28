"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import {
  IconClock,
  IconCheck,
  IconFlag,
  IconChevronRight,
  IconChevronLeft,
} from "@/components/icons";

export type MockQuestionClient = {
  id: string;
  question: string;
  options: { index: number; text: string }[];
};

type Result = {
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  skipped: number;
  attempted: number;
  accuracy: number;
};

export function MockRunner({
  questions,
  mockVersionId,
  durationMinutes,
}: {
  questions: MockQuestionClient[];
  mockVersionId: string;
  durationMinutes: number | null;
}) {
  const t = useTranslations();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<Result | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(
    (durationMinutes ?? questions.length * 1) * 60
  );
  const [error, setError] = useState(false);

  const total = questions.length;
  const q = questions[idx];
  const selected = answers[q?.id];

  useEffect(() => {
    if (result) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [result]);

  const answeredCount = useMemo(
    () => Object.values(answers).filter((v) => v != null).length,
    [answers]
  );

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  async function submit() {
    setError(false);
    try {
      const res = await fetch("/api/mock-attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mockVersionId,
          answers: questions.map((qq) => ({
            questionId: qq.id,
            selectedIndex: answers[qq.id] ?? null,
            wasMarked: marked.has(qq.id),
          })),
        }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setResult(data);
    } catch {
      setError(true);
    }
  }

  if (result) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <h2 className="text-2xl font-bold text-foreground">{t("mocks.result")}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat label={t("mocks.score")} value={`${result.score}/${result.maxScore}`} />
          <Stat label={t("mocks.accuracy")} value={`${Math.round(result.accuracy)}%`} />
          <Stat label={t("mocks.attemptRate")} value={`${Math.round((result.attempted / total) * 100)}%`} />
          <Stat label={t("mocks.correct")} value={String(result.correct)} tone="success" />
          <Stat label={t("mocks.wrong")} value={String(result.wrong)} tone="error" />
          <Stat label={t("mocks.skipped")} value={String(result.skipped)} />
        </div>
        <Button onClick={() => location.reload()} variant="outline">
          {t("mocks.startAgain")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="sticky top-16 z-20 -mx-4 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <IconClock className="h-4 w-4" />
          <span className="tabular-nums">{mm}:{ss}</span>
        </div>
        <ProgressBar
          value={(answeredCount / total) * 100}
          tone="success"
          className="flex-1 max-w-[10rem]"
        />
        <div className="ml-auto flex items-center gap-2">
          <Badge tone="neutral">{answeredCount}/{total}</Badge>
          <Button size="sm" variant="accent" onClick={() => setConfirming(true)}>
            {t("mocks.submitTest")}
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_13rem]">
        <Card>
          <CardContent className="p-5">
            <div className="mb-3 text-xs text-muted-foreground">
              {t("practice.question")} {idx + 1} {t("practice.of")} {total}
              {marked.has(q?.id) && (
                <span className="ml-2 inline-flex items-center gap-1 text-warning">
                  <IconFlag className="h-3 w-3" /> {t("practice.markForReview")}
                </span>
              )}
            </div>
            <p className="text-[1.05rem] font-medium leading-relaxed text-foreground">
              {q.question}
            </p>
            <div className="mt-4 space-y-2">
              {q.options.map((opt) => {
                const isSelected = selected === opt.index;
                return (
                  <button
                    key={opt.index}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: opt.index }))}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-[var(--radius-input)] border px-4 py-3 text-left text-sm transition-colors",
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-muted"
                    )}
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs">
                      {String.fromCharCode(65 + opt.index)}
                    </span>
                    <span className="min-w-0 flex-1 leading-relaxed">{opt.text}</span>
                    {isSelected && <IconCheck className="mt-1 h-4 w-4 shrink-0 text-primary" />}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Card>
            <CardContent className="p-4">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("mocks.questions")}
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {questions.map((qq, i) => {
                  const state = answers[qq.id] != null
                    ? "answered"
                    : marked.has(qq.id)
                    ? "marked"
                    : "unanswered";
                  return (
                    <button
                      key={qq.id}
                      onClick={() => setIdx(i)}
                      aria-label={`${t("practice.question")} ${i + 1}`}
                      className={cn(
                        "flex h-8 items-center justify-center rounded-[6px] text-xs font-medium tabular-nums",
                        state === "answered" && "bg-success/15 text-success",
                        state === "marked" && "bg-warning/15 text-warning",
                        state === "unanswered" && "bg-muted text-muted-foreground"
                      )}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                <PaletteLegend tone="bg-success/15 text-success" label={t("mocks.answered")} />
                <PaletteLegend tone="bg-warning/15 text-warning" label={t("mocks.marked")} />
                <PaletteLegend tone="bg-muted" label={t("mocks.unanswered")} />
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}>
              <IconChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() =>
                setMarked((prev) => {
                  const next = new Set(prev);
                  if (next.has(q.id)) next.delete(q.id);
                  else next.add(q.id);
                  return next;
                })
              }
            >
              <IconFlag className="h-4 w-4" /> {t("mocks.markForReview")}
            </Button>
            <Button variant="outline" size="icon" onClick={() => setIdx((i) => Math.min(total - 1, i + 1))} disabled={idx >= total - 1}>
              <IconChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {confirming && (
        <ConfirmDialog
          title={t("mocks.submitConfirmation")}
          message={t("mocks.confirmSubmit")}
          onCancel={() => setConfirming(false)}
          onConfirm={submit}
        />
      )}
      {error && <p className="text-sm text-error">{t("auth.genericError")}</p>}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "success" | "error" }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className={cn("mt-1 text-xl font-bold", tone === "success" ? "text-success" : tone === "error" ? "text-error" : "text-foreground")}>
          {value}
        </div>
      </CardContent>
    </Card>
  );
}

function PaletteLegend({ tone, label }: { tone: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={cn("h-3 w-3 rounded-[4px]", tone)} />
      {label}
    </div>
  );
}

function ConfirmDialog({
  title,
  message,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const t = useTranslations();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-[var(--radius-card)] border border-border bg-surface p-5 shadow-[var(--shadow-pop)]">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{message}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {t("mocks.submitTest")}
          </Button>
        </div>
      </div>
    </div>
  );
}

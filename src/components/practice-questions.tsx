"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { QuestionLabel } from "@/components/source-badge";
import { IconCheck, IconX } from "@/components/icons";

export type PracticeQuestion = {
  id: string;
  type: string;
  year: number | null;
  question: string;
  difficulty: string;
  correctAnswerIndex: number | null;
  options: { index: number; text: string }[];
  explanation?: { body: string | null; whyOthers: string | null } | null;
  topic?: { slug: string; name: string; nameTe: string | null } | null;
  exam?: { slug: string; name: string; nameTe: string | null } | null;
};

export function PracticeQuestions({
  questions,
  locale,
}: {
  questions: PracticeQuestion[];
  locale: string;
}) {
  const t = useTranslations();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const q = questions[index];
  const L = (en?: string | null, te?: string | null) =>
    locale === "te" && te ? te : en ?? "";

  if (!q) {
    return (
      <p className="text-sm text-muted-foreground">{t("practice.noQuestions")}</p>
    );
  }

  const isCorrect = submitted && selected === q.correctAnswerIndex;
  const total = questions.length;

  const next = () => {
    setIndex((i) => Math.min(i + 1, total - 1));
    setSelected(null);
    setSubmitted(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <ProgressBar value={((index + (submitted ? 1 : 0)) / total) * 100} className="flex-1" />
        <span className="text-xs tabular-nums text-muted-foreground">
          {t("practice.question")} {index + 1} {t("practice.of")} {total}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <QuestionLabel
          type={q.type === "REAL_PYQ" ? "PYQ" : "Original Practice"}
          exam={q.exam ? L(q.exam.name, q.exam.nameTe) : undefined}
          year={q.year}
        />
        <Badge tone="neutral">{q.difficulty}</Badge>
      </div>

      <p className="text-[1.05rem] font-medium leading-relaxed text-foreground">
        {index + 1}. {q.question}
      </p>

      <div className="space-y-2">
        {q.options.map((opt) => {
          const isCorrectOpt = opt.index === q.correctAnswerIndex;
          const isSelected = opt.index === selected;
          return (
            <button
              key={opt.index}
              disabled={submitted}
              onClick={() => setSelected(opt.index)}
              aria-pressed={isSelected}
              className={cn(
                "flex w-full items-start gap-3 rounded-[var(--radius-input)] border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default",
                !submitted && "border-border hover:border-ring hover:bg-muted",
                submitted && isCorrectOpt && "border-success/60 bg-success/10",
                submitted && isSelected && !isCorrectOpt && "border-error/60 bg-error/10",
                submitted && !isSelected && !isCorrectOpt && "border-border opacity-70"
              )}
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs">
                {String.fromCharCode(65 + opt.index)}
              </span>
              <span className="min-w-0 flex-1 leading-relaxed">{opt.text}</span>
              {submitted && isCorrectOpt && <IconCheck className="mt-1 h-4 w-4 shrink-0 text-success" />}
              {submitted && isSelected && !isCorrectOpt && <IconX className="mt-1 h-4 w-4 shrink-0 text-error" />}
            </button>
          );
        })}
      </div>

      {!submitted ? (
        <Button
          onClick={() => selected != null && setSubmitted(true)}
          disabled={selected == null}
          className="w-full sm:w-auto"
        >
          {t("practice.submitAnswer")}
        </Button>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge tone={isCorrect ? "success" : "error"}>
              {isCorrect ? t("practice.correct") : t("practice.incorrect")}
            </Badge>
            {!isCorrect && q.correctAnswerIndex != null && (
              <span className="text-sm text-muted-foreground">
                {t("mistakes.correctAnswer")}: {String.fromCharCode(65 + q.correctAnswerIndex)} ·{" "}
                {q.options.find((o) => o.index === q.correctAnswerIndex)?.text}
              </span>
            )}
          </div>
          {q.explanation?.body && (
            <div className="rounded-[var(--radius-card)] border border-border bg-muted/40 p-4">
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t("practice.explanation")}
              </div>
              <p className="text-sm leading-relaxed text-foreground/90">{q.explanation.body}</p>
              {q.explanation.whyOthers && (
                <>
                  <div className="mt-3 mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {t("practice.whyOthersWrong")}
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {q.explanation.whyOthers}
                  </p>
                </>
              )}
            </div>
          )}
          <Button onClick={next} disabled={index >= total - 1} className="w-full sm:w-auto">
            {t(index >= total - 1 ? "practice.completed" : "practice.nextQuestion")}
          </Button>
        </div>
      )}
    </div>
  );
}

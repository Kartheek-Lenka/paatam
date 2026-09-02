"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import {
  IconCheckCircle,
  IconTarget,
  IconTimer,
  IconPlay,
  IconZap,
  IconTrend,
  IconBookOpen,
  IconLayers,
  IconGraduation,
} from "@/components/icons";
import { cn } from "@/lib/utils";

function Stat({
  icon,
  label,
  value,
  tint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tint: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]",
          tint
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="truncate font-display text-[1.05rem] font-bold leading-tight text-foreground">
          {value}
        </div>
        <div className="text-[0.68rem] uppercase tracking-wide text-muted-foreground">
          {label}
        </div>
      </div>
    </div>
  );
}

function FocusRow({
  state,
  label,
  meta,
}: {
  state: "done" | "next" | "todo";
  label: string;
  meta: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-[12px] border border-border bg-surface px-3.5 py-3 shadow-xs">
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex h-6 w-6 items-center justify-center rounded-full",
            state === "done" && "bg-success-soft text-success",
            state === "next" && "bg-brand-soft text-brand-active",
            state === "todo" && "bg-surface-muted text-muted-foreground"
          )}
        >
          {state === "done" ? (
            <IconCheckCircle className="h-4 w-4" />
          ) : state === "next" ? (
            <IconPlay className="h-4 w-4" />
          ) : (
            <IconTimer className="h-4 w-4" />
          )}
        </span>
        <span
          className={cn(
            "text-[0.9rem] font-semibold",
            state === "todo" ? "text-muted-foreground" : "text-foreground"
          )}
        >
          {label}
        </span>
      </div>
      <span className="text-[0.72rem] font-medium text-muted-foreground">{meta}</span>
    </div>
  );
}

function MiniBars() {
  const bars = [42, 58, 52, 70, 64, 82, 78, 92];
  return (
    <div className="flex h-16 items-end gap-1.5">
      {bars.map((h, i) => (
        <motion.div
          key={i}
          initial={{ height: 0 }}
          whileInView={{ height: `${h}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 + i * 0.07, ease: "easeOut" }}
          className={cn(
            "flex-1 rounded-t-[4px]",
            i >= bars.length - 2 ? "bg-brand" : "bg-brand/25",
            i >= bars.length - 3 && "bg-info/40"
          )}
        />
      ))}
    </div>
  );
}

export function HeroVisual() {
  const t = useTranslations("landing.visual");
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="relative mx-auto w-full max-w-[540px]"
    >
      {/* Soft backing glow */}
      <div className="pointer-events-none absolute -inset-6 -z-10">
        <div className="glow-indigo absolute -top-10 right-0 h-64 w-64" />
        <div className="glow-sky absolute -bottom-8 left-0 h-64 w-64" />
      </div>

      {/* Main product card */}
      <div className="overflow-hidden rounded-[var(--radius-hero)] border border-border bg-surface/90 shadow-lg backdrop-blur">
        {/* Window chrome */}
        <div className="flex items-center gap-1.5 border-b border-border bg-surface-muted/70 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-error/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-success/80" />
          <span className="ml-3 text-[0.7rem] font-medium text-muted-foreground">
            paatam.in/dashboard
          </span>
        </div>

        <div className="space-y-4 p-5">
          {/* Target exam */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-surface-indigo text-brand-active">
                <IconTarget className="h-5 w-5" />
              </div>
              <div>
                <div className="text-[0.66rem] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("targetExam")}
                </div>
                <div className="font-display text-[1.02rem] font-bold text-foreground">
                  SSC CGL
                </div>
              </div>
            </div>
            <div className="rounded-full bg-brand-soft px-2.5 py-1 text-[0.7rem] font-bold text-brand-active">
              2026
            </div>
          </div>

          {/* Preparation progress */}
          <div className="rounded-[12px] border border-border bg-surface-muted/50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[0.8rem] font-semibold text-foreground">
                {t("preparation")}
              </span>
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="font-display text-xl font-extrabold tabular-nums text-brand"
              >
                72%
              </motion.span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "72%" }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-brand to-info"
              />
            </div>
          </div>

          {/* Today's focus */}
          <div>
            <div className="mb-2 text-[0.66rem] font-semibold uppercase tracking-wider text-muted-foreground">
              {t("todaysFocus")}
            </div>
            <div className="space-y-2">
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 }}
              >
                <FocusRow state="done" label={t("polity")} meta="✓ Completed" />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                <FocusRow state="next" label={t("quant")} meta="25 min" />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.65 }}
              >
                <FocusRow state="todo" label={t("mockTest")} meta="60 min" />
              </motion.div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 gap-2.5">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.7 }}
              className="rounded-[12px] border border-border bg-surface p-3.5"
            >
              <Stat
                icon={<IconZap className="h-4 w-4 text-brand-active" />}
                tint="tint-indigo"
                label={t("questionsSolved")}
                value="1,248"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.8 }}
              className="rounded-[12px] border border-border bg-surface p-3.5"
            >
              <Stat
                icon={<IconTrend className="h-4 w-4 text-success" />}
                tint="tint-mint"
                label={t("accuracy")}
                value="84%"
              />
            </motion.div>
          </div>

          {/* Trend */}
          <div>
            <div className="mb-2 text-[0.66rem] font-semibold uppercase tracking-wider text-muted-foreground">
              {t("improving")}
            </div>
            <div className="rounded-[12px] border border-border bg-surface p-3.5">
              <MiniBars />
            </div>
          </div>
        </div>
      </div>

      {/* Floating chips */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.9 }}
        className="absolute -left-4 top-20 hidden rounded-[12px] border border-border bg-surface px-3.5 py-2.5 shadow-md sm:flex sm:items-center sm:gap-2"
        aria-hidden
      >
        <IconBookOpen className="h-4 w-4 text-brand" />
        <span className="text-xs font-semibold text-foreground">+128 {t("learnedLabel")}</span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.05 }}
        className="absolute -right-4 bottom-24 hidden rounded-[12px] border border-border bg-surface px-3.5 py-2.5 shadow-md sm:flex sm:items-center sm:gap-2"
        aria-hidden
      >
        <IconGraduation className="h-4 w-4 text-info" />
        <span className="text-xs font-semibold text-foreground">Mock #3 {t("testLabel")}</span>
      </motion.div>

      {/* Bottom cue strip */}
      <div className="mt-4 flex items-center justify-center gap-2 text-[0.72rem] font-medium text-muted-foreground">
        <IconLayers className="h-3.5 w-3.5 text-brand/60" />
        <span>
          {t("improving")} · {t("steady")}
        </span>
      </div>
    </motion.div>
  );
}
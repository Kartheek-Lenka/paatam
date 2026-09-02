import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Tone =
  | "neutral"
  | "primary"
  | "secondary"
  | "accent"
  | "success"
  | "warning"
  | "error"
  | "brand"
  | "tint-indigo"
  | "tint-sky"
  | "tint-mint"
  | "tint-amber"
  | "tint-rose";

const tones: Record<Tone, string> = {
  neutral: "bg-surface-muted text-foreground-secondary border-transparent",
  primary: "bg-brand-soft text-brand-active border-transparent",
  secondary: "bg-info-soft text-info-foreground border-transparent",
  accent: "bg-surface-indigo text-brand-active border-transparent",
  success: "bg-success-soft text-success-foreground border-transparent",
  warning: "bg-warning-soft text-warning-foreground border-transparent",
  error: "bg-error-soft text-error-foreground border-transparent",
  brand: "bg-brand text-white border-transparent shadow-xs",
  "tint-indigo": "bg-brand-soft text-brand-active border-transparent",
  "tint-sky": "bg-info-soft text-info-foreground border-transparent",
  "tint-mint": "bg-success-soft text-success-foreground border-transparent",
  "tint-amber": "bg-warning-soft text-warning-foreground border-transparent",
  "tint-rose": "bg-error-soft text-error-foreground border-transparent",
};

export function Badge({
  className,
  tone = "neutral",
  dot = false,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone; dot?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.75rem] font-medium leading-5",
        tones[tone],
        className
      )}
      {...props}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {props.children}
    </span>
  );
}
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  body,
  action,
  className,
  icon,
  tint = "indigo",
}: {
  title: string;
  body?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
  tint?: "indigo" | "sky" | "mint" | "amber" | "rose" | "muted";
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-border bg-surface-muted/50 px-6 py-14 text-center",
        className
      )}
    >
      {icon && (
        <div
          className={cn(
            "mb-4 flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)]",
            `tint-${tint}`
          )}
        >
          <span className="text-foreground-secondary">{icon}</span>
        </div>
      )}
      <h3 className="font-display text-[0.95rem] font-bold text-foreground">{title}</h3>
      {body && (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">{body}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
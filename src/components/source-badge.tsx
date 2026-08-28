import { Badge } from "@/components/ui/badge";
import { IconShield } from "@/components/icons";
import { cn } from "@/lib/utils";

export type SourceMeta = {
  label: string;
  verifiedAt?: Date | string | null;
  official?: boolean;
};

export function SourceBadge({
  meta,
  className,
}: {
  meta: SourceMeta;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Badge
        tone={meta.official ? "success" : meta.verifiedAt ? "primary" : "neutral"}
        className="gap-1 align-middle"
      >
        <IconShield className="h-3 w-3" />
        {meta.label}
      </Badge>
      {meta.verifiedAt && (
        <span className="text-xs text-muted-foreground">
          Verified{" "}
          {new Date(meta.verifiedAt).toLocaleDateString(undefined, {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })}
        </span>
      )}
    </span>
  );
}

export function QuestionLabel({
  type,
  exam,
  year,
}: {
  type: "PYQ" | "Original Practice" | "Revision" | "Mock";
  exam?: string;
  year?: number | null;
}) {
  const isPyq = type === "PYQ";
  return (
    <Badge tone={isPyq ? "warning" : type === "Original Practice" ? "secondary" : "neutral"}>
      {type}
      {exam && <span className="text-xs opacity-80">· {exam}</span>}
      {year && <span className="text-xs opacity-80">· {year}</span>}
    </Badge>
  );
}

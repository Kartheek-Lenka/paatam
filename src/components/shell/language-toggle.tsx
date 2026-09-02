"use client";

import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { IconGlobe } from "@/components/icons";
import { cn } from "@/lib/utils";

export function LanguageToggle({
  className,
  iconOnly = false,
}: {
  className?: string;
  iconOnly?: boolean;
}) {
  const params = useParams<{ locale?: string }>();
  const pathname = usePathname();
  const router = useRouter();
  const current = (params?.locale as string) ?? "en";
  const next = current === "en" ? "te" : "en";

  return (
    <button
      onClick={() =>
        router.replace(pathname, { locale: next as never })
      }
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-btn)] px-2.5 text-sm font-medium text-foreground/80 hover:bg-muted",
        iconOnly && "px-0 justify-center w-10",
        className
      )}
      aria-label={`Switch language to ${next === "te" ? "తెలుగు" : "English"}`}
      title={current === "en" ? "తెలుగు" : "English"}
    >
      <IconGlobe className="h-4 w-4" />
      {!iconOnly && (current === "en" ? "EN · తెలుగు" : "తెలుగు · EN")}
    </button>
  );
}

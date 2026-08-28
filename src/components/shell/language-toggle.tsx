"use client";

import { useParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { IconGlobe } from "@/components/icons";
import { cn } from "@/lib/utils";

export function LanguageToggle({ className }: { className?: string }) {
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
        className
      )}
      aria-label={`Switch language to ${next === "te" ? "తెలుగు" : "English"}`}
    >
      <IconGlobe className="h-4 w-4" />
      {current === "en" ? "EN · తెలుగు" : "తెలుగు · EN"}
    </button>
  );
}

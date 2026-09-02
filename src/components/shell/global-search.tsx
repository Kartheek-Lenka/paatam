"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  IconSearch,
  IconArrowRight,
  IconLayers,
  IconPencil,
  IconBook,
} from "@/components/icons";

type Result = {
  type: string;
  id: string;
  title: string;
  subtitle?: string;
  href: string;
};

const typeIcon: Record<string, typeof IconSearch> = {
  Concept: IconLayers,
  Question: IconPencil,
  CurrentAffair: IconPencil,
  Book: IconBook,
  Exam: IconBook,
  pyq: IconPencil,
};

export function GlobalSearch({ compact = false }: { compact?: boolean }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const openSearch = () => {
    setQuery("");
    setResults([]);
    setOpen(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!((e.metaKey || e.ctrlKey) && e.key === "k")) return;
      e.preventDefault();
      setOpen((o) => !o);
    };
    const onSlash = (e: KeyboardEvent) => {
      if (e.key === "/" && !open && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        openSearch();
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keydown", onSlash);
    window.addEventListener("keydown", onEsc);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keydown", onSlash);
      window.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) return;
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query)}&lang=${locale}&limit=8`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          if (active) setResults(data.results ?? []);
        }
      } catch {
        /* ignore */
      } finally {
        if (active) setLoading(false);
      }
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative w-full" ref={boxRef}>
      <button
        onClick={openSearch}
        className={cn(
          "flex h-10 w-full items-center gap-2 rounded-[var(--radius-input)] border border-border bg-surface text-sm text-foreground-muted shadow-xs transition-colors hover:border-border-strong",
          compact && "w-10 justify-center rounded-[var(--radius-btn)]"
        )}
      >
        <IconSearch className="h-4 w-4 shrink-0" />
        {!compact && (
          <>
            <span className="flex-1 truncate text-left">{t("common.search")}</span>
            <kbd className="hidden rounded-[6px] border border-border bg-surface-muted px-1.5 py-0.5 text-[0.68rem] text-foreground-muted sm:inline">
              Ctrl K
            </kbd>
          </>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 flex max-h-[30rem] w-full min-w-[20rem] flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-lg">
          <div className="flex items-center gap-2 border-b border-border px-3.5">
            <IconSearch className="h-4 w-4 shrink-0 text-foreground-muted" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("common.search")}
              className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-foreground-muted"
              aria-label={t("common.search")}
            />
          </div>
          <div className="overflow-y-auto py-1.5">
            {loading && (
              <p className="px-4 py-3 text-sm text-foreground-muted">{t("common.loading")}</p>
            )}
            {!loading && query.trim().length >= 2 && results.length === 0 && (
              <p className="px-4 py-3 text-sm text-foreground-muted">
                {t("common.noResults")}
              </p>
            )}
            {!loading &&
              results.map((r) => {
                const Icon = typeIcon[r.type] ?? IconArrowRight;
                return (
                  <button
                    key={`${r.type}-${r.id}`}
                    onClick={() => {
                      router.push(r.href);
                      setOpen(false);
                    }}
                    className="flex w-full items-start gap-3 px-4 py-2.5 text-left hover:bg-surface-muted"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-foreground-muted" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {r.title}
                      </span>
                      {r.subtitle && (
                        <span className="block truncate text-xs text-foreground-muted">
                          {r.type} · {r.subtitle}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
          </div>
          <div className="border-t border-border px-4 py-2 text-[0.68rem] text-foreground-muted">
            ↑↓ navigate · enter select · esc close
          </div>
        </div>
      )}
    </div>
  );
}
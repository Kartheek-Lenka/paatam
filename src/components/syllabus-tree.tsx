"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { IconChevronRight, IconSearch } from "@/components/icons";
import { Button } from "@/components/ui/button";

export type TreeData = {
  id: string;
  nodeType: string;
  title: string;
  titleTe?: string | null;
  children?: TreeData[];
  concept?: {
    slug: string;
    name: string;
    nameTe: string | null;
    oneLiner: string | null;
    oneLinerTe: string | null;
    _count: { questions: number };
  } | null;
  subject?: { slug: string } | null;
  topic?: { slug: string } | null;
};

function isExpandable(node: TreeData) {
  return (node.children && node.children.length > 0) || node.nodeType === "CONCEPT";
}

function nodeLabel(node: TreeData, locale: string) {
  if (node.nodeType === "CONCEPT" && node.concept) {
    return locale === "te" && node.concept.nameTe
      ? node.concept.nameTe
      : node.concept.name;
  }
  return locale === "te" && node.titleTe ? node.titleTe : node.title;
}

function TreeNode({
  node,
  depth,
  locale,
  expanded,
  toggle,
  input,
}: {
  node: TreeData;
  depth: number;
  locale: string;
  expanded: Set<string>;
  toggle: (id: string) => void;
  input: string;
}) {
  const isOpen = expanded.has(node.id);
  const expandable = isExpandable(node);

  const matchesSearch =
    input.trim().length > 0 &&
    nodeLabel(node, locale).toLowerCase().includes(input.toLowerCase());

  let href = "";
  if (node.nodeType === "CONCEPT" && node.concept) {
    const subjectSlug = node.subject?.slug ?? "general-studies";
    const topicSlug = node.topic?.slug ?? "indian-polity";
    href = `/learn/${subjectSlug}/${topicSlug}/${node.concept.slug}`;
  }

  return (
    <div>
      <div
        className={cn(
          "group flex min-w-0 items-start gap-1 rounded-[var(--radius-btn)] px-2 py-1.5 hover:bg-muted",
          matchesSearch && "bg-muted/70 ring-1 ring-border",
          depth === 0 && "font-medium text-foreground"
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        <button
          onClick={() => toggle(node.id)}
          disabled={!expandable}
          aria-label={isOpen ? "Collapse" : "Expand"}
          className={cn(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded disabled:opacity-30",
            isOpen && "rotate-90 transition-transform"
          )}
        >
          <IconChevronRight className="h-3.5 w-3.5" />
        </button>

        {node.nodeType === "CONCEPT" && node.concept ? (
          <Link href={href} className="min-w-0 flex-1">
            <span className="block truncate text-sm text-foreground group-hover:text-primary">
              {nodeLabel(node, locale)}
            </span>
            {node.concept.oneLiner && (
              <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                {locale === "te" && node.concept.oneLinerTe
                  ? node.concept.oneLinerTe
                  : node.concept.oneLiner}
              </span>
            )}
          </Link>
        ) : (
          <span className="min-w-0 flex-1 truncate text-sm text-foreground/90">
            {nodeLabel(node, locale)}
          </span>
        )}

        {node.nodeType === "CONCEPT" && node.concept && (
          <span className="ml-2 shrink-0 text-xs tabular-nums text-muted-foreground">
            {node.concept._count.questions}
          </span>
        )}
      </div>

      {isOpen && node.children && node.children.length > 0 && (
        <div className="mt-0.5">
          {node.children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              locale={locale}
              expanded={expanded}
              toggle={toggle}
              input={input}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function collectIds(node: TreeData, set: Set<string>) {
  set.add(node.id);
  node.children?.forEach((c) => collectIds(c, set));
}

export function SyllabusTree({ nodes, locale }: { nodes: TreeData[]; locale: string }) {
  const t = useTranslations();
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const set = new Set<string>();
    nodes.forEach((n) => collectIds(n, set));
    return set;
  });
  const [input, setInput] = useState("");

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    const set = new Set<string>();
    nodes.forEach((n) => collectIds(n, set));
    setExpanded(set);
  };
  const collapseAll = () => setExpanded(new Set());

  const visibleNodes = useMemo(() => {
    if (input.trim().length === 0) return nodes;
    const filter = (node: TreeData): TreeData | null => {
      const match =
        nodeLabel(node, locale).toLowerCase().includes(input.toLowerCase()) ||
        (node.concept?.oneLiner ?? "")
          .toLowerCase()
          .includes(input.toLowerCase());
      const children = (node.children ?? [])
        .map(filter)
        .filter(Boolean) as TreeData[];
      if (match || children.length > 0) {
        return { ...node, children };
      }
      return null;
    };
    return nodes.map(filter).filter(Boolean) as TreeData[];
  }, [nodes, input, locale]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative flex-1 min-w-[200px]">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("syllabus.searchSyllabus")}
            className="h-10 w-full rounded-[var(--radius-input)] border border-border bg-surface pl-9 pr-3 text-sm outline-none focus-visible:border-ring"
            aria-label={t("syllabus.searchSyllabus")}
          />
        </label>
        <Button size="sm" variant="outline" onClick={expandAll}>
          {t("syllabus.expandAll")}
        </Button>
        <Button size="sm" variant="outline" onClick={collapseAll}>
          {t("syllabus.collapseAll")}
        </Button>
      </div>

      <div className="rounded-[var(--radius-card)] border border-border bg-surface p-2">
        {visibleNodes.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">
            {t("syllabus.noVerifiedSyllabus")}
          </p>
        ) : (
          visibleNodes.map((node) => (
            <TreeNode
              key={node.id}
              node={node}
              depth={0}
              locale={locale}
              expanded={expanded}
              toggle={toggle}
              input={input}
            />
          ))
        )}
      </div>
    </div>
  );
}

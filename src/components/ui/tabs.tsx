"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Tabs({
  items,
  defaultValue,
  children,
  className,
}: {
  items: { key: string; label: ReactNode }[];
  defaultValue?: string;
  children: (active: string) => ReactNode;
  className?: string;
}) {
  const [active, setActive] = useState(defaultValue ?? items[0]?.key);
  return (
    <div className={cn("space-y-6", className)}>
      <div
        role="tablist"
        className="flex w-full gap-1 overflow-x-auto rounded-[var(--radius-md)] bg-surface-muted p-1 no-scrollbar"
      >
        {items.map((item) => {
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(item.key)}
              className={cn(
                "whitespace-nowrap rounded-[10px] px-4 py-2 text-sm font-semibold transition-colors",
                isActive
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-foreground-secondary hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {children(active)}
    </div>
  );
}
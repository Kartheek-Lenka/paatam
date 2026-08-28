"use client";

import { useTheme } from "@/components/theme-provider";
import { IconSun, IconMoon } from "@/components/icons";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { resolved, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-btn)] text-foreground/80 hover:bg-muted",
        className
      )}
      aria-label="Toggle theme"
    >
      {resolved === "dark" ? (
        <IconSun className="h-[1.15rem] w-[1.15rem]" />
      ) : (
        <IconMoon className="h-[1.15rem] w-[1.15rem]" />
      )}
    </button>
  );
}

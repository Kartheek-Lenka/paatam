"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "@/i18n/navigation";
import { ThemeProvider } from "@/components/theme-provider";
import { SidebarContent } from "@/components/shell/sidebar-content";
import { GlobalSearch } from "@/components/shell/global-search";
import { LanguageToggle } from "@/components/shell/language-toggle";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { MarketingNav } from "@/components/landing/marketing-nav";
import { MarketingFooter } from "@/components/landing/marketing-footer";
import { cn } from "@/lib/utils";
import {
  IconMenu,
  IconHome,
  IconBook,
  IconTarget,
  IconClock,
  IconUser,
  IconX,
} from "@/components/icons";

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        "flex h-16 items-center gap-2.5 border-b border-border px-4",
        collapsed && "justify-center px-0"
      )}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-sm font-bold text-primary-foreground">
        పా
      </div>
      {!collapsed && (
        <div className="leading-tight">
          <div className="text-base font-bold tracking-tight text-foreground">
            PAATAM
          </div>
          <div className="text-[0.62rem] text-muted-foreground">Learn. Practice. Master.</div>
        </div>
      )}
    </div>
  );
}

function DesktopSidebar({ collapsed }: { collapsed: boolean }) {
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface transition-[width] lg:flex",
        collapsed ? "w-[72px]" : "w-[248px]"
      )}
    >
      <Brand collapsed={collapsed} />
      <SidebarContent collapsed={collapsed} />
    </aside>
  );
}

const bottomNav = [
  { label: "nav.home", href: "/dashboard", icon: IconHome },
  { label: "nav.learn", href: "/textbooks", icon: IconBook },
  { label: "nav.practice", href: "/practice", icon: IconTarget },
  { label: "nav.mocks", href: "/mocks", icon: IconClock },
  { label: "nav.profile", href: "/profile", icon: IconUser },
];

function MobileBottomNav() {
  const t = useTranslations();
  const pathname = usePathname();
  return (
    <nav className="sticky bottom-0 z-40 flex h-16 items-stretch border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      {bottomNav.map((item) => {
        const href = item.href.split("?")[0];
        const active =
          pathname === href ||
          (href !== "/" && pathname.startsWith(href.split("/")[1] === "exams" ? href : href));
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-1 text-xs text-muted-foreground",
              active && "text-primary"
            )}
          >
            <Icon className="h-5 w-5" />
            <span className="text-[0.7rem]">{t(item.label)}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/40 transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
        aria-hidden
      />
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col bg-surface transition-transform lg:hidden",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="flex items-center justify-between border-b border-border px-4 h-16">
          <Brand collapsed={false} />
          <button
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-btn)] hover:bg-muted"
            aria-label="Close menu"
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>
        <SidebarContent collapsed={false} />
      </div>
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const t = useTranslations();
  const pathname = usePathname();

  /* Public marketing shell for the landing page — no sidebar, no search. */
  if (pathname === "/" || pathname.startsWith("/auth")) {
    return (
      <ThemeProvider>
        <div className="flex min-h-screen flex-col bg-background">
          {pathname === "/" ? (
            <>
              <MarketingNav />
              <main className="flex-1">{children}</main>
              <MarketingFooter />
            </>
          ) : (
            <main className="flex-1">{children}</main>
          )}
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="flex min-h-screen bg-background">
        <DesktopSidebar collapsed={collapsed} />
        <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-sm">
            <button
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-btn)] hover:bg-muted lg:hidden"
              aria-label="Open menu"
            >
              <IconMenu className="h-5 w-5" />
            </button>

            <button
              onClick={() => setCollapsed((c) => !c)}
              className="hidden h-10 w-10 items-center justify-center rounded-[var(--radius-btn)] hover:bg-muted lg:inline-flex"
              aria-label="Collapse sidebar"
            >
              <IconMenu className="h-5 w-5" />
            </button>

            <div className="hidden min-w-0 md:block md:max-w-xs lg:max-w-sm">
              <GlobalSearch />
            </div>

            <div className="ml-auto flex items-center gap-1">
              <div className="md:hidden">
                <GlobalSearch />
              </div>
              <LanguageToggle />
              <ThemeToggle />
              <Link
                href="/profile"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground/80 hover:bg-muted/70"
                aria-label={t("nav.profile")}
              >
                <IconUser className="h-4 w-4" />
              </Link>
            </div>
          </header>

          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>

          <MobileBottomNav />
        </div>
      </div>
    </ThemeProvider>
  );
}

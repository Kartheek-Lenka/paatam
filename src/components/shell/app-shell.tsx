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
  IconLayers,
  IconPractice,
  IconTimer,
  IconUser,
  IconX,
  IconBell,
} from "@/components/icons";

/** Routes rendered inside the public marketing shell (no sidebar). */
function isPublicRoute(pathname: string) {
  if (pathname === "/" || pathname.startsWith("/auth")) return true;
  const publicRoots = [
    "/exams",
    "/materials",
    "/mocks",
    "/previous-papers",
    "/current-affairs",
  ];
  return publicRoots.some((r) => pathname === r || pathname.startsWith(`${r}/`));
}

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        "flex h-16 items-center gap-2.5 border-b border-border px-4",
        collapsed && "justify-center px-0"
      )}
    >
      <Link href="/dashboard" className="flex items-center gap-2.5" aria-label="PAATAM">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-brand to-brand-active text-sm font-extrabold text-white shadow-sm">
          పా
        </div>
        {!collapsed && (
          <div className="leading-tight">
            <div className="font-display text-[0.95rem] font-extrabold tracking-tight text-foreground">
              PAATAM
            </div>
            <div className="text-[0.6rem] font-medium text-foreground-muted">
              Learn. Practice. Master.
            </div>
          </div>
        )}
      </Link>
    </div>
  );
}

function DesktopSidebar({ collapsed }: { collapsed: boolean }) {
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 lg:flex",
        collapsed ? "w-16" : "w-[15.5rem]"
      )}
    >
      <Brand collapsed={collapsed} />
      <div className="px-3 pt-3">
        <button
          onClick={() => undefined}
          className="hidden"
          aria-hidden
          tabIndex={-1}
        />
        <GlobalSearch compact />
      </div>
      <SidebarContent collapsed={collapsed} />
    </aside>
  );
}

const bottomNav = [
  { label: "side.overview", href: "/dashboard", icon: IconHome },
  { label: "side.exams", href: "/exams", icon: IconLayers },
  { label: "side.practice", href: "/practice", icon: IconPractice },
  { label: "side.mocks", href: "/mocks", icon: IconTimer },
  { label: "side.profile", href: "/profile", icon: IconUser },
];

function MobileBottomNav() {
  const t = useTranslations();
  const pathname = usePathname();
  return (
    <nav className="sticky bottom-0 z-40 flex h-[4.25rem] items-stretch border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {bottomNav.map((item) => {
        const href = item.href.split("?")[0];
        const active =
          pathname === href ||
          (href !== "/" && pathname.startsWith(href));
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 text-[0.68rem] font-semibold text-foreground-muted",
              active && "text-brand-active"
            )}
          >
            <Icon className={cn("h-5 w-5", active && "stroke-[2.2]")} />
            <span>{t(item.label)}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations();
  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-slate-900/50 transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
        aria-hidden
      />
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[17rem] flex-col bg-surface transition-transform duration-200 lg:hidden",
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-btn)] hover:bg-surface-muted"
            aria-label={t("common.close")}
          >
            <IconX className="h-5 w-5" />
          </button>
        </div>
        <SidebarContent collapsed={false} />
      </div>
    </>
  );
}

function Header({
  onMenu,
  onCollapse,
  collapsed,
  profileName,
}: {
  onMenu: () => void;
  onCollapse: () => void;
  collapsed: boolean;
  profileName?: string | null;
}) {
  const t = useTranslations();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-sm">
      <button
        onClick={onMenu}
        className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-btn)] text-foreground/80 hover:bg-surface-muted lg:hidden"
        aria-label="Open menu"
      >
        <IconMenu className="h-5 w-5" />
      </button>

      <button
        onClick={onCollapse}
        className={cn(
          "hidden h-10 w-10 items-center justify-center rounded-[var(--radius-btn)] text-foreground/80 hover:bg-surface-muted lg:inline-flex",
          collapsed && "rotate-180"
        )}
        aria-label="Collapse sidebar"
      >
        <IconMenu className="h-5 w-5" />
      </button>

      <div className="hidden min-w-0 md:block md:max-w-sm">
        <GlobalSearch />
      </div>

      <div className="ml-auto flex items-center gap-1">
        <div className="md:hidden">
          <GlobalSearch compact />
        </div>
        <button
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground/80 hover:bg-surface-muted"
          aria-label={t("common.notifications")}
        >
          <IconBell className="h-[1.15rem] w-[1.15rem]" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-error" />
        </button>
        <LanguageToggle iconOnly />
        <ThemeToggle />
        <Link
          href="/profile"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand to-info text-xs font-bold text-white"
          aria-label={t("side.profile")}
        >
          {profileName ? (
            profileName
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase())
              .join("")
          ) : (
            <IconUser className="h-4 w-4" strokeWidth={2.2} />
          )}
        </Link>
      </div>
    </header>
  );
}

export function AppShell({
  children,
  isAuthenticated = false,
  profileName,
}: {
  children: ReactNode;
  isAuthenticated?: boolean;
  profileName?: string | null;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();

  /* Public marketing shell for the website + auth flows. */
  if (isPublicRoute(pathname)) {
    return (
      <ThemeProvider>
        <div className="flex min-h-screen flex-col bg-background">
          {pathname === "/" || pathname.startsWith("/auth") ? (
            <MarketingNav signedIn={isAuthenticated} />
          ) : null}
          <main className="flex-1">{children}</main>
          {pathname === "/" || pathname.startsWith("/auth") ? <MarketingFooter /> : null}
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
          <Header
            onMenu={() => setDrawerOpen(true)}
            onCollapse={() => setCollapsed((c) => !c)}
            collapsed={collapsed}
            profileName={profileName}
          />

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>

          <MobileBottomNav />
        </div>
      </div>
    </ThemeProvider>
  );
}
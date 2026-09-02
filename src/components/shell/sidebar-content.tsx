"use client";

import Link from "next/link";
import { usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { icons, type IconName } from "@/components/icons";

type NavItem = {
  labelKey: string;
  href: string;
  icon: IconName;
};

const main: NavItem[] = [
  { labelKey: "side.overview", href: "/dashboard", icon: "dashboard" },
  { labelKey: "side.myPreparation", href: "/my-preparation", icon: "gauge" },
  { labelKey: "side.exams", href: "/exams", icon: "layers" },
  { labelKey: "side.materials", href: "/materials", icon: "material" },
  { labelKey: "side.mocks", href: "/mocks", icon: "timer" },
  { labelKey: "side.papers", href: "/previous-papers", icon: "papers" },
  { labelKey: "side.practice", href: "/practice", icon: "practice" },
  { labelKey: "side.currentAffairs", href: "/current-affairs", icon: "newspaper" },
];

const personal: NavItem[] = [
  { labelKey: "side.bookmarks", href: "/bookmarks", icon: "bookmark" },
  { labelKey: "side.studyPlan", href: "/study-plan", icon: "calendar" },
];

const insights: NavItem[] = [
  { labelKey: "side.progress", href: "/progress", icon: "target" },
  { labelKey: "side.analytics", href: "/analytics", icon: "analytics" },
];

const system: NavItem[] = [
  { labelKey: "side.settings", href: "/settings", icon: "settings" },
];

type Section = { titleKey: string | null; items: NavItem[] };

const sections: Section[] = [
  { titleKey: null, items: main },
  { titleKey: "side.personal", items: personal },
  { titleKey: "side.insights", items: insights },
  { titleKey: "side.system", items: system },
];

function isActive(href: string, pathname: string) {
  const target = href.split("?")[0];
  if (target === "/dashboard") return pathname === "/dashboard";
  if (pathname === target) return true;
  if (target !== "/" && pathname.startsWith(target)) return true;
  return false;
}

function NavGroup({
  section,
  t,
  collapsed,
}: {
  section: Section;
  t: (key: string) => string;
  collapsed: boolean;
}) {
  const pathname = usePathname();
  return (
    <div className="space-y-0.5">
      {section.titleKey && (
        <p
          className={cn(
            "px-3 pb-1.5 pt-4 text-[0.66rem] font-bold uppercase tracking-[0.12em] text-foreground-muted",
            collapsed && "sr-only"
          )}
        >
          {t(section.titleKey)}
        </p>
      )}
      {section.items.map((item) => {
        const active = isActive(item.href, pathname);
        const Icon = icons[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            title={collapsed ? t(item.labelKey) : undefined}
            className={cn(
              "flex items-center gap-3 rounded-[var(--radius-btn)] px-3 py-2 text-[0.85rem] font-semibold text-foreground-secondary transition-colors",
              "hover:bg-surface-muted hover:text-foreground",
              active &&
                "bg-brand-soft text-brand-active hover:bg-brand-soft hover:text-brand-active",
              collapsed && "justify-center px-0"
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon className="h-[1.05rem] w-[1.05rem] shrink-0" strokeWidth={active ? 2.2 : 1.8} />
            {!collapsed && <span className="truncate">{t(item.labelKey)}</span>}
          </Link>
        );
      })}
    </div>
  );
}

export function SidebarContent({ collapsed }: { collapsed: boolean }) {
  const t = useTranslations();
  return (
    <nav className="flex-1 overflow-y-auto px-3 py-4 no-scrollbar">
      {sections.map((section, i) => (
        <NavGroup key={i} section={section} t={t} collapsed={collapsed} />
      ))}
    </nav>
  );
}
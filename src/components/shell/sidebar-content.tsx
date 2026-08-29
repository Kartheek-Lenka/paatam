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
  children?: { labelKey: string; href: string }[];
};

const primary: NavItem[] = [
  { labelKey: "nav.home", href: "/dashboard", icon: "home" },
];

const preparation: NavItem[] = [
  { labelKey: "nav.myExams", href: "/my-exams", icon: "target" },
  { labelKey: "nav.studyPlan", href: "/study-plan", icon: "calendar" },
  { labelKey: "nav.revision", href: "/revision", icon: "refresh" },
  { labelKey: "nav.bookmarks", href: "/bookmarks", icon: "bookmark" },
  { labelKey: "nav.mistakes", href: "/mistakes", icon: "pencil" },
];

const exams: NavItem[] = [
  { labelKey: "nav.centralExams", href: "/exams?scope=central", icon: "layers" },
  { labelKey: "nav.andhraPradesh", href: "/exams?scope=andhra-pradesh", icon: "book" },
  { labelKey: "nav.telangana", href: "/exams?scope=telangana", icon: "book" },
  { labelKey: "nav.otherStates", href: "/exams?scope=other", icon: "book" },
];

const learn: NavItem[] = [
  { labelKey: "nav.textbooks", href: "/textbooks", icon: "book" },
  { labelKey: "nav.currentAffairs", href: "/current-affairs", icon: "trend" },
];

const practice: NavItem[] = [
  { labelKey: "nav.previousPapers", href: "/previous-papers", icon: "clock" },
  { labelKey: "nav.topicTests", href: "/mocks?type=topic", icon: "target" },
  { labelKey: "nav.subjectTests", href: "/mocks?type=subject", icon: "target" },
  { labelKey: "nav.mockTests", href: "/mocks", icon: "clock" },
];

const analyze: NavItem[] = [
  { labelKey: "nav.performance", href: "/analytics", icon: "trend" },
  { labelKey: "nav.weakAreas", href: "/analytics?view=weak", icon: "flag" },
  { labelKey: "nav.progress", href: "/progress", icon: "target" },
];

const resources: NavItem[] = [
  { labelKey: "nav.textbooks", href: "/textbooks", icon: "book" },
  { labelKey: "nav.governmentSources", href: "/sources", icon: "shield" },
];

type Section = { titleKey: string; items: NavItem[] };

const sections: Section[] = [
  { titleKey: "", items: primary },
  { titleKey: "nav.myPreparation", items: preparation },
  { titleKey: "nav.exams", items: exams },
  { titleKey: "nav.learn", items: learn },
  { titleKey: "nav.practice", items: practice },
  { titleKey: "nav.analyze", items: analyze },
  { titleKey: "nav.resources", items: resources },
];

function NavGroup({
  section,
  t,
  collapsed,
}: {
  section: Section;
  t: (key: string) => string;
  collapsed: boolean;
}) {
  return (
    <div className="space-y-0.5">
      {section.titleKey && (
        <p
          className={cn(
            "px-3 pt-4 pb-1 text-[0.7rem] font-semibold uppercase tracking-wide text-muted-foreground",
            collapsed && "sr-only"
          )}
        >
          {t(section.titleKey)}
        </p>
      )}
      {section.items.map((item) => (
        <NavLink key={item.href} item={item} t={t} collapsed={collapsed} />
      ))}
    </div>
  );
}

function NavLink({
  item,
  t,
  collapsed,
}: {
  item: NavItem;
  t: (key: string) => string;
  collapsed: boolean;
}) {
  const pathname = usePathname();
  const href = item.href.split("?")[0];
  const active =
    pathname === href ||
    (href !== "/" && pathname.startsWith(href.split("/")[1] === "exams" ? "/exams" : href));

  const Icon = icons[item.icon];
  return (
    <Link
      href={item.href}
      title={collapsed ? t(item.labelKey) : undefined}
      className={cn(
        "flex items-center gap-3 rounded-[var(--radius-btn)] px-3 py-2 text-sm text-foreground/80 transition-colors hover:bg-muted",
        active && "bg-muted font-medium text-foreground",
        collapsed && "justify-center px-0"
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="h-[1.15rem] w-[1.15rem] shrink-0" />
      {!collapsed && <span className="truncate">{t(item.labelKey)}</span>}
    </Link>
  );
}

export function SidebarContent({
  collapsed,
}: {
  collapsed: boolean;
}) {
  const t = useTranslations();
  return (
    <nav className="flex-1 overflow-y-auto px-3 py-4 no-scrollbar">
      {sections.map((section, i) => (
        <NavGroup key={i} section={section} t={t} collapsed={collapsed} />
      ))}
    </nav>
  );
}

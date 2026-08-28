import { Fragment } from "react";
import { Link } from "@/i18n/navigation";
import { IconChevronRight } from "@/components/icons";
import { cn } from "@/lib/utils";

export type Crumb = {
  label: string;
  href?: string;
};

export function Breadcrumbs({
  items,
  className,
}: {
  items: Crumb[];
  className?: string;
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex items-center gap-1 text-sm text-muted-foreground", className)}
    >
      {items.map((item, i) => {
        const last = i === items.length - 1;
        return (
          <Fragment key={`${item.label}-${i}`}>
            {i > 0 && <IconChevronRight className="h-3.5 w-3.5 shrink-0" />}
            {item.href && !last ? (
              <Link
                href={item.href}
                className="max-w-[16rem] truncate hover:text-foreground"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={last ? "page" : undefined}
                className={cn(
                  "max-w-[16rem] truncate",
                  last && "font-medium text-foreground"
                )}
              >
                {item.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
}

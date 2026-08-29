import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { IconUser } from "@/components/icons";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const user = await requireUser();
  if (!user) redirect(`/${locale}/auth/login`);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
        {t("profile.title")}
      </h1>

      {/* Identity card */}
      <section className="surface p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary font-display text-xl font-extrabold text-primary-foreground shadow-[var(--shadow-soft)]">
            {initials(user.name ?? "") || <IconUser className="h-7 w-7" />}
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-foreground">
              {user.name}
            </h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <div className="ml-auto">
            <Badge tone={user.role === "ADMIN" ? "primary" : "neutral"}>
              {user.role}
            </Badge>
          </div>
        </div>

        <div className="mt-6 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("auth.email")}
            </div>
            <div className="mt-1 text-sm font-medium text-foreground">
              {user.email}
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("profile.memberSince")}
            </div>
            <div className="mt-1 text-sm font-medium text-foreground">
              {user.createdAt.toLocaleDateString(locale === "te" ? "te-IN" : "en-IN")}
            </div>
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section className="surface flex items-center justify-between p-6">
        <div>
          <h3 className="font-display text-base font-bold text-foreground">
            {t("profile.theme")}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("profile.themeHint")}
          </p>
        </div>
        <ThemeToggle />
      </section>

      {/* Sign out */}
      <section className="rounded-[var(--radius-card)] border border-error/30 bg-error/5 p-6">
        <h3 className="font-display text-base font-bold text-foreground">
          {t("profile.danger")}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("profile.dangerHint")}
        </p>
        <form
          className="mt-4"
          action={async () => {
            "use server";
            await logoutAction();
            redirect(`/${locale}`);
          }}
        >
          <Button type="submit" variant="danger">
            {t("profile.signOut")}
          </Button>
        </form>
      </section>
    </div>
  );
}

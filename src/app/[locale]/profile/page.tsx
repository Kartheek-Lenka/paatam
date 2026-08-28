import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("profile.title")}</h1>
      <Card>
        <CardHeader>
          <CardTitle>{user.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("auth.email")}</span>
            <span className="text-foreground">{user.email}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("profile.role")}</span>
            <Badge tone={user.role === "ADMIN" ? "primary" : "neutral"}>{user.role}</Badge>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("profile.memberSince")}</span>
            <span className="text-foreground">
              {user.createdAt.toLocaleDateString(locale === "te" ? "te-IN" : "en-IN")}
            </span>
          </div>
        </CardContent>
      </Card>

      <form
        action={async () => {
          "use server";
          await logoutAction();
          redirect(`/${locale}`);
        }}
      >
        <Button type="submit" variant="outline">
          {t("auth.signOut")}
        </Button>
      </form>
    </div>
  );
}

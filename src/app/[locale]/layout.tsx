import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { AppShell } from "@/components/shell/app-shell";
import { getSession } from "@/lib/auth";
import { plusJakartaSans, notoTelugu } from "@/app/fonts";
import "../globals.css";

// The entire app is DB-driven and interactive; never pre-render at build time
// (build-time rendering would query the database, which may not be reachable
// during deployment builds on Vercel).
export const dynamic = "force-dynamic";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const session = await getSession();

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {/* Apply the persisted theme before hydration so the toggle
            visibly changes and dark mode never flashes. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("paatam-theme");var d=t==="dark"||((!t||t==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}`,
          }}
        />
      </head>
      <body
        className={`${plusJakartaSans.variable} ${notoTelugu.variable} font-sans antialiased`}
      >
        <NextIntlClientProvider>
          <AppShell isAuthenticated={Boolean(session)} profileName={session?.name ?? null}>
            {children}
          </AppShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

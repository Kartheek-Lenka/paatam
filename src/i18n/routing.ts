import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "te"],
  defaultLocale: "en",
});

export const localeNames: Record<string, string> = {
  en: "English",
  te: "తెలుగు",
};

import Link from "next/link";
import { useTranslations } from "next-intl";

export function MarketingFooter() {
  const t = useTranslations("landing.footer");
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-brand to-brand-active text-sm font-extrabold text-white shadow-sm">
                పా
              </div>
              <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
                PAATAM
              </span>
            </Link>
            <p className="mt-4 text-sm font-semibold text-foreground">{t("tagline")}</p>
            <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-foreground-secondary">
              {t("taglineBody")}
            </p>
          </div>

          <FooterCol title={t("platform")}>
            <FooterLink href="/exams" label={t("platformExams")} />
            <FooterLink href="/materials" label={t("platformMaterials")} />
            <FooterLink href="/mocks" label={t("platformMocks")} />
            <FooterLink href="/previous-papers" label={t("platformPapers")} />
            <FooterLink href="/current-affairs" label={t("platformCurrent")} />
          </FooterCol>

          <FooterCol title={t("examsTitle")}>
            <FooterLink href="/exams?scope=central" label={t("examsCentral")} />
            <FooterLink href="/exams?scope=andhra-pradesh" label={t("examsAndhra")} />
            <FooterLink href="/exams?scope=telangana" label={t("examsTelangana")} />
          </FooterCol>

          <FooterCol title={t("support")}>
            <FooterLink href="/#method" label={t("help")} />
            <FooterLink href="/#method" label={t("faq")} />
            <FooterLink href="/#method" label={t("contact")} />
          </FooterCol>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} PAATAM. {t("rights")}
          </p>
          <div className="flex items-center gap-6">
            <FooterLink href="/privacy" label={t("privacy")} muted />
            <FooterLink href="/terms" label={t("terms")} muted />
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-[0.72rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">
        {title}
      </h4>
      <ul className="mt-4 space-y-2.5 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({
  href,
  label,
  muted = false,
}: {
  href: string;
  label: string;
  muted?: boolean;
}) {
  return (
    <li>
      <Link
        href={href}
        className={
          muted
            ? "text-foreground-secondary transition-colors hover:text-foreground"
            : "font-medium text-foreground-secondary transition-colors hover:text-brand"
        }
      >
        {label}
      </Link>
    </li>
  );
}
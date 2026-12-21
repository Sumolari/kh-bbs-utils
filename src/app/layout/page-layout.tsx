"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { type PropsWithChildren, type ReactNode, Suspense, useId } from "react";
import { useTranslation } from "react-i18next";
import { buttonClassName } from "@/app/ui/button";
import { InlineScript } from "@/app/ui/inline-script";
import { LANGUAGES, type Language } from "@/i18n";
import { setTheme, THEMES, type Theme, useTheme } from "@/theme";
import { THEME_SWITCH_SCRIPT } from "@/theme-script";
import styles from "./page-layout.module.css";

function LanguageLinks({ search }: { search: string }) {
  const { t, i18n } = useTranslation("language");
  const pathname = usePathname();
  const hrefFor = (locale: Language) => {
    const segments = (pathname ?? "/").split("/");
    segments[1] = locale;
    return segments.join("/") + search;
  };

  return LANGUAGES.map((lang) => (
    <Link
      key={lang}
      href={hrefFor(lang)}
      // The other language loads in the background, so a change of language is fast. Not `true`: in a
      // static export, that prefetch requests the page URL without ".txt" and gets the HTML.
      prefetch={i18n.language === lang ? false : "auto"}
      lang={lang}
      aria-current={i18n.language === lang ? "true" : undefined}
      className={`${buttonClassName} ${styles.languageLink}`}
    >
      <span className={styles.labelText}>{t(($) => $[lang])}</span>
    </Link>
  ));
}

// The query string keeps the character, tab and selection when the language changes.
function LanguageLinksWithSearch() {
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  return <LanguageLinks search={search ? `?${search}` : ""} />;
}

const THEME_LABELS = {
  system: "themeSystem",
  light: "themeLight",
  dark: "themeDark",
} as const satisfies Record<Theme, string>;

const ICON_PATHS = {
  system: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  dark: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
} as const satisfies Record<Theme, ReactNode>;

function ThemeIcon({ name }: { name: keyof typeof ICON_PATHS }) {
  return (
    <svg
      className={styles.themeIcon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

function ThemeSwitch() {
  const { t } = useTranslation("ui");
  const theme = useTheme();
  // Next.js keeps the previous page hidden in the document: a shared radio name would uncheck this group.
  const name = useId();
  return (
    <>
      <fieldset className={styles.themeSwitch}>
        <legend className={styles.visuallyHidden}>{t(($) => $.theme)}</legend>
        {THEMES.map((value) => (
          <label
            key={value}
            className={`${buttonClassName} ${styles.themeOption}`}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={theme === value}
              onChange={() => setTheme(value)}
            />
            <ThemeIcon name={value} />
            <span className={styles.labelText}>
              {t(($) => $[THEME_LABELS[value]])}
            </span>
          </label>
        ))}
      </fieldset>
      <InlineScript code={THEME_SWITCH_SCRIPT} />
    </>
  );
}

export function PageLayout({ children }: PropsWithChildren) {
  const { t } = useTranslation("ui");
  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <ThemeSwitch />
        <nav className={styles.nav} aria-label={t(($) => $.languageNav)}>
          <Suspense fallback={<LanguageLinks search="" />}>
            <LanguageLinksWithSearch />
          </Suspense>
        </nav>
      </div>
      <main className={styles.main}>{children}</main>
    </div>
  );
}

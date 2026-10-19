import { useCallback, type PropsWithChildren } from "react";
import styles from "./page-layout.module.css";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Language, LANGUAGES } from "@/i18n";

export function PageLayout({ children }: PropsWithChildren) {
  const { t, i18n } = useTranslation("language");
  const pathname = usePathname();
  const redirectedPathname = useCallback(
    (locale: Language) => {
      if (!pathname) return "/";
      const segments = pathname.split("/");
      segments[1] = locale;
      return segments.join("/");
    },
    [pathname],
  );

  return (
    <div className={styles.page}>
      <nav className={styles.nav}>
        {LANGUAGES.map((lang) => {
          return (
            <Link
              key={lang}
              href={redirectedPathname(lang)}
              className={i18n.language === lang ? styles.active : undefined}
            >
              {t(($) => $[lang])}
            </Link>
          );
        })}
      </nav>
      <main className={styles.main}>{children}</main>
    </div>
  );
}

import { useTranslation } from "react-i18next";
import { Disclosure } from "@/app/ui/disclosure";
import { ALL_COMMAND_CATEGORIES } from "@/data/types";
import { CategoryName } from "./badges";
import styles from "./legend.module.css";
import { Pill, PillButton, PillCount, PillName } from "./pill";
import { RepeatsTag } from "./recipe-tree";

/** The legend. Without a character there is no inventory, so it does not explain the inventory controls. */
export function Legend({ inventory }: { inventory: boolean }) {
  const { t } = useTranslation("ui");
  return (
    <Disclosure className={styles.legend} summary={t(($) => $.legendTitle)}>
      <ul className={styles.legendList}>
        {inventory && (
          <li>
            {/* A picture of the inventory controls; the text after it explains them. */}
            <span className={styles.legendStepper} aria-hidden="true">
              <PillButton as="span">−</PillButton>
              <PillCount as="span" owned>
                3
              </PillCount>
              <PillButton as="span">+</PillButton>
            </span>
            {t(($) => $.legendCount)}
          </li>
        )}
        <li>
          <RepeatsTag />
          {t(($) => $.legendRepeats)}
        </li>
      </ul>
      <h3 className={styles.legendHeading}>{t(($) => $.legendCategories)}</h3>
      <ul className={styles.legendCategories}>
        {ALL_COMMAND_CATEGORIES.map((category) => (
          <li key={category}>
            <Pill category={category}>
              <PillName>
                <CategoryName category={category} />
              </PillName>
            </Pill>
          </li>
        ))}
      </ul>
    </Disclosure>
  );
}

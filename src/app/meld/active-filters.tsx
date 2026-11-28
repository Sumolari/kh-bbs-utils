import { useTranslation } from "react-i18next";
import type { CommandCategory } from "@/data/types";
import styles from "./active-filters.module.css";
import { Pill, PillButton, PillEnd, PillName } from "./pill";

export interface ActiveFilter {
  key: string;
  name: string;
  category: CommandCategory;
  column: string;
  remove: () => void;
}

/** The applied filters above the table: purple pills, each with a round × button at its end. */
export function ActiveFilters({ filters }: { filters: ActiveFilter[] }) {
  const { t } = useTranslation("ui");
  if (filters.length === 0) return null;
  return (
    <ul className={styles.chips}>
      {filters.map((filter) => (
        <li key={filter.key}>
          <Pill
            category={filter.category}
            tint="other"
            trailing={
              <PillEnd>
                <PillButton
                  aria-label={t(($) => $.removeFilterItem, {
                    name: filter.name,
                  })}
                  onClick={filter.remove}
                >
                  <span aria-hidden="true">×</span>
                </PillButton>
              </PillEnd>
            }
          >
            <PillName>
              <span className={styles.chipColumn}>{filter.column}:</span>{" "}
              {filter.name}
            </PillName>
          </Pill>
        </li>
      ))}
    </ul>
  );
}

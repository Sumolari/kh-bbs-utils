import styles from "./sort-button.module.css";

export interface Sort<K extends string> {
  key: K;
  direction: 1 | -1;
}

/** The aria-sort value of a column header. */
export function sortState<K extends string>(key: K, sort: Sort<K>) {
  if (sort.key !== key) return undefined;
  return sort.direction === 1 ? "ascending" : "descending";
}

/** A column header button that sorts by its column; again reverses the order. */
export function SortButton<K extends string>({
  label,
  sortKey,
  sort,
  onSort,
}: {
  label: string;
  sortKey: K;
  sort: Sort<K>;
  onSort: (key: K) => void;
}) {
  const sorted = sort.key === sortKey;
  return (
    <button
      type="button"
      className={styles.sortButton}
      data-sorted={sorted || undefined}
      onClick={() => onSort(sortKey)}
    >
      {label}
      <span aria-hidden="true" className={styles.sortIcon}>
        {sorted ? (sort.direction === 1 ? "▲" : "▼") : "↕"}
      </span>
    </button>
  );
}

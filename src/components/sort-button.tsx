import { type SortKey, updateView, view } from "./filter-state";
import styles from "./sort-button.module.css";

/** A column header button that sorts by its column; again reverses the order. */
export default function SortButton(props: { label: string; sortKey: SortKey }) {
  const sorted = () => view().sort.key === props.sortKey;
  const onSort = () => {
    const { sort } = view();
    updateView({
      sort: {
        key: props.sortKey,
        direction:
          sort.key === props.sortKey ? (sort.direction === 1 ? -1 : 1) : 1,
      },
    });
  };
  return (
    <button
      type="button"
      class={styles.sortButton}
      data-sorted={sorted() ? "" : undefined}
      onClick={onSort}
    >
      {props.label}
      <span aria-hidden="true" class={styles.sortIcon}>
        {sorted() ? (view().sort.direction === 1 ? "▲" : "▼") : "↕"}
      </span>
    </button>
  );
}

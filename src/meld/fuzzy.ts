export function normalizeSearch(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function isSubsequence(text: string, needle: string) {
  let index = 0;
  for (const char of text) {
    if (char === needle[index]) index += 1;
    if (index === needle.length) return true;
  }
  return false;
}

/**
 * Lower is better; undefined is no match. `needle` must come from normalizeSearch.
 * Exact name, then start of the name, start of a word, anywhere, and last the letters in order
 * (fuzzy: "pp" finds "Piro++").
 */
export function fuzzyRank(label: string, needle: string): number | undefined {
  const text = normalizeSearch(label);
  if (!needle || text === needle) return 0;
  if (text.startsWith(needle)) return 1;
  if (text.includes(` ${needle}`)) return 2;
  if (text.includes(needle)) return 3;
  if (isSubsequence(text, needle.replaceAll(" ", ""))) return 4;
  return undefined;
}

/** The items that match `query`, best matches first; equal ranks keep their order. */
export function fuzzyFilter<T>(
  items: readonly T[],
  label: (item: T) => string,
  query: string,
): T[] {
  const needle = normalizeSearch(query.trim());
  return items
    .map((item) => ({ item, rank: fuzzyRank(label(item), needle) }))
    .filter(
      (entry): entry is { item: T; rank: number } => entry.rank !== undefined,
    )
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
}

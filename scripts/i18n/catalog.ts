// A locale's catalog (src/i18n/locales/<locale>.json) against the messages the
// sources hold right now. An empty value is an untranslated message; a value
// equal to its key is a message deliberately left in English.

export type Catalog = Record<string, string>;

const sorted = (catalog: Catalog): Catalog =>
  Object.fromEntries(
    Object.keys(catalog)
      .sort()
      .map((key) => [key, catalog[key]]),
  );

/** The catalog with every source message present; existing values are kept. */
export function merge(
  messages: readonly string[],
  catalog: Catalog,
  prune = false,
): Catalog {
  const next: Catalog = prune ? {} : { ...catalog };
  for (const message of messages) next[message] = catalog[message] ?? "";
  return sorted(next);
}

export function serialize(catalog: Catalog): string {
  return `${JSON.stringify(sorted(catalog), null, 2)}\n`;
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{\d+\}|<\d+\/>/g)].map((match) => match[0]);

/** Whether a translation refers to a placeholder its source does not have. */
function inventsPlaceholder(source: string, translation: string): boolean {
  const known = new Set(placeholders(source));
  return placeholders(translation).some((token) => !known.has(token));
}

export function compare(messages: readonly string[], catalog: Catalog) {
  const used = new Set(messages);
  const untranslated = messages.filter((message) => !catalog[message]).sort();
  return {
    total: used.size,
    translated: used.size - untranslated.length,
    untranslated,
    /** In the catalog, gone from the sources. */
    unused: Object.keys(catalog)
      .filter((key) => !used.has(key))
      .sort(),
    /** A translation may reorder or drop placeholders, never add one. */
    placeholderErrors: Object.keys(catalog)
      .filter((key) => inventsPlaceholder(key, catalog[key]))
      .sort(),
  };
}

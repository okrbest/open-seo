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
  for (const message of messages) {
    next[message] = Object.hasOwn(catalog, message) ? catalog[message] : "";
  }
  return sorted(next);
}

export function serialize(catalog: Catalog): string {
  return `${JSON.stringify(sorted(catalog), null, 2)}\n`;
}

const placeholders = (text: string) =>
  [...text.matchAll(/\{\d+\}|<\d+\/>/g)].map((match) => match[0]);

/**
 * A translation may reorder placeholders and may drop a value such as an
 * English plural suffix. It may not use a placeholder its source lacks, and it
 * must keep every element, which is a link or a control.
 */
function breaksPlaceholders(source: string, translation: string): boolean {
  if (!translation) return false;
  const known = placeholders(source);
  const used = placeholders(translation);
  return (
    used.some((token) => !known.includes(token)) ||
    known.some((token) => token.startsWith("<") && !used.includes(token))
  );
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
    placeholderErrors: Object.keys(catalog)
      .filter((key) => breaksPlaceholders(key, catalog[key]))
      .sort(),
  };
}

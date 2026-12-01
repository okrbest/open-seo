import {
  Fragment,
  createElement,
  type ReactElement,
  type ReactNode,
} from "react";

/** English source text to its translation; an empty value means untranslated. */
export type Catalog = Record<string, string>;

/**
 * The lookups the build plugin inserts into app sources (scripts/i18n). The key
 * is the English text itself, so a missing translation shows that text.
 */
export function createTranslator(catalog: Catalog | null) {
  function t(text: string): string {
    if (!catalog) return text;
    // Spacing around a message belongs to the layout, not to the translator.
    const [, lead, core, trail] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!;
    const translation = Object.hasOwn(catalog, core) ? catalog[core] : "";
    return translation ? lead + translation + trail : text;
  }

  /** `{0}` placeholders filled with values, as one string. */
  function tf(text: string, values: readonly unknown[]): string {
    return t(text).replace(/\{(\d+)\}/g, (_, index: string) =>
      String(values[Number(index)]),
    );
  }

  /** `{0}` and `<0/>` placeholders filled with values or elements. */
  function tx(
    text: string,
    parts: readonly ReactNode[],
  ): ReactElement<{ children?: ReactNode }> {
    const translated = t(text);
    const children: ReactNode[] = [];
    let end = 0;
    for (const match of translated.matchAll(/\{(\d+)\}|<(\d+)\/>/g)) {
      if (match.index > end) children.push(translated.slice(end, match.index));
      children.push(parts[Number(match[1] ?? match[2])]);
      end = match.index + match[0].length;
    }
    if (end < translated.length) children.push(translated.slice(end));
    return createElement(Fragment, null, ...children);
  }

  return { t, tf, tx };
}

// What the build plugin (scripts/i18n) imports into app sources. App code does
// not call these by hand: write the English text and the plugin wraps it.
//
// The app renders in the browser only (ClientOnly in __root.tsx), so the
// language is decided here, once, before any screen module runs: every module
// the plugin rewrote imports this one, and the top-level await below holds them
// until the catalog is in. Strings at module scope (nav items, column
// definitions) are therefore evaluated in the right language, and changing the
// language reloads the page instead of re-rendering.
import {
  LOCALES,
  type Locale,
  localeCookie,
  localeTag,
  resolveLocale,
} from "./locales";
import { type Catalog, createTranslator } from "./translate";

export { LOCALES, type Locale };

function browserLocale(): Locale {
  try {
    return resolveLocale(document.cookie, navigator.languages);
  } catch {
    // Reading cookies can throw in a sandboxed frame; English always works.
    return "en";
  }
}

/** The display language. Always English on the server, which renders no UI. */
export const locale: Locale =
  import.meta.env.SSR || typeof document === "undefined"
    ? "en"
    : browserLocale();

const catalogs: Record<Exclude<Locale, "en">, () => Promise<Catalog>> = {
  ko: async () => (await import("./locales/ko.json")).default,
};

async function loadCatalog(): Promise<Catalog | null> {
  if (locale === "en") return null;
  try {
    return await catalogs[locale]();
  } catch {
    // A failed download leaves the UI in English rather than blank.
    return null;
  }
}

const translator = createTranslator(
  import.meta.env.SSR ? null : await loadCatalog(),
);

if (!import.meta.env.SSR && locale !== "en") {
  document.documentElement.lang = locale;
}

export const __t = translator.t;
export const __tf = translator.tf;
export const __tx = translator.tx;
/** The locale argument for Intl and toLocale*String calls. */
export const __tl = (fallback?: string) => localeTag(locale, fallback);

/** Stores the choice for this browser and reloads into it. */
export function setLocale(next: Locale) {
  document.cookie = localeCookie(next, window.location.protocol === "https:");
  window.location.reload();
}

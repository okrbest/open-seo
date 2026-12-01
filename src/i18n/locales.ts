// The display languages of the product UI and how a browser's choice is read.
// English is the source language: it has no catalog and keeps today's
// formatting, so its Intl tag stays whatever the call site already passed.

export const LOCALES = [
  { id: "en", label: "English", tag: undefined },
  { id: "ko", label: "한국어", tag: "ko-KR" },
] as const;

export type Locale = (typeof LOCALES)[number]["id"];

const COOKIE = "openseo-locale";

const isLocale = (value: string | undefined): value is Locale =>
  LOCALES.some((locale) => locale.id === value);

/** The stored choice, then the first supported browser language, then English. */
export function resolveLocale(
  cookie: string,
  languages: readonly string[],
): Locale {
  const stored = new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]*)`).exec(cookie)?.[1];
  if (isLocale(stored)) return stored;
  for (const language of languages) {
    const primary = language.split(/[-_]/)[0].toLowerCase();
    if (isLocale(primary)) return primary;
  }
  return "en";
}

/** The Intl locale to format in: English keeps what the call site passed. */
export function localeTag(
  locale: Locale,
  fallback?: string,
): string | undefined {
  return LOCALES.find(({ id }) => id === locale)?.tag ?? fallback;
}

/** The `document.cookie` assignment that stores a choice. */
export function localeCookie(locale: Locale, secure: boolean): string {
  return [
    `${COOKIE}=${locale}`,
    "Path=/",
    "Max-Age=31536000",
    "SameSite=Lax",
    ...(secure ? ["Secure"] : []),
  ].join("; ");
}

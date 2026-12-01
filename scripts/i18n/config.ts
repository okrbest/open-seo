// Which source strings count as UI text. The plugin and the CLI both read this;
// widening a rule or listing an exception happens here, never in app sources.
// Rules are numbered in specs/002-app-i18n-korean/contracts/i18n.md.

const TEXT_SUFFIX =
  "Label|Title|Description|Message|Text|Hint|Placeholder|Tooltip|Heading|Subtitle|Note|Intro|Step";

/**
 * Names that are one of the words or end in one at a word boundary: `label`,
 * `saveLabel`, `STATUS_LABELS`. A plain suffix would also take `context`.
 */
function nameEndingIn(words: string): RegExp {
  const capitalized = words.replace(
    /(^|\|)(\w)/g,
    (_, bar: string, letter: string) => bar + letter.toUpperCase(),
  );
  return new RegExp(
    `^(${words})s?$|[a-z0-9](${capitalized})s?$|(^|_)(${words.toUpperCase()})S?$`,
  );
}

export type I18nConfig = {
  /** Repo-relative paths the plugin rewrites. */
  include: RegExp[];
  exclude: RegExp[];
  /** Files outside `include` that still hold UI text (repo-relative). */
  extraFiles: string[];
  /** R3: JSX attributes whose value is shown to the user. */
  attributes: RegExp;
  /** R4: object properties whose value is shown to the user. */
  properties: RegExp;
  /** R5: calls whose string arguments are shown to the user, by callee text. */
  sinks: RegExp;
  /** R5: methods whose string arguments are validation messages (zod). */
  sinkMethods: RegExp;
  /** R6: variables that hold UI text. */
  names: RegExp;
  /** R6: functions whose returned strings are UI text. */
  functionNames: RegExp;
  /** R1/R2: elements whose text is code, not prose. */
  skipElements: string[];
  /** R8: exact string literals to translate, per repo-relative file. */
  extraStrings: Record<string, string[]>;
};

export const config: I18nConfig = {
  include: [/^src\/client\//, /^src\/routes\//],
  exclude: [
    /\.test\.[tj]sx?$/,
    /^src\/routeTree\.gen\.ts$/,
    /^src\/routes\/api\//,
    // The MCP widgets are bundled separately and render outside the app.
    /^src\/client\/widgets\//,
    /^src\/i18n\//,
  ],
  // The pickers live with the runtime but carry UI text of their own.
  extraFiles: [
    "src/i18n/LanguageMenu.tsx",
    // Scope labels and descriptions shown in the research scope dropdown.
    "src/shared/researchScope.ts",
  ],
  attributes: new RegExp(
    `^(aria-label|aria-description|aria-placeholder|aria-valuetext|title|label|description|placeholder|alt|fallback|errorFallback|summary|note|hint|help|text|message|error|cta|heading|subtitle|caption|tooltip)$|(${TEXT_SUFFIX})$`,
  ),
  properties: new RegExp(
    `^(label|title|description|message|placeholder|body|header|detail|warning|note|text|hint|summary|subtitle|heading|caption|tooltip|cta|help|features)$|(${TEXT_SUFFIX})$`,
  ),
  sinks:
    /^(toast|toast\.(success|error|info|warning|loading|message)|pageHead|getStandardErrorMessage|confirm|window\.confirm|alert|set[A-Z]\w*(Error|Message))$/,
  sinkMethods: /^(min|max|length|email|url|regex|refine|nonempty)$/,
  names: nameEndingIn(
    "label|title|description|message|text|heading|placeholder|tooltip|hint|caption|subtitle|copy|reason|help|tip|note|notice",
  ),
  functionNames:
    /(Label|Title|Description|Message|Text|Copy|Note|Notice|Hint|Error|Status|Reason)$|^(describe|format)[A-Z]/,
  skipElements: ["code", "pre", "kbd", "script", "style"],
  extraStrings: {
    // Tab labels held in [value, label] pairs, which no rule can recognise.
    "src/client/features/dashboard/DashboardPage.tsx": [
      "Overview",
      "Keywords",
      "Backlinks",
    ],
  },
};

/** Whether a repo-relative path holds UI text the plugin should rewrite. */
export function isUiSource(file: string): boolean {
  if (!/\.tsx?$/.test(file)) return false;
  if (config.extraFiles.includes(file)) return true;
  return (
    config.include.some((pattern) => pattern.test(file)) &&
    !config.exclude.some((pattern) => pattern.test(file))
  );
}

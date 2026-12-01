// pnpm i18n:extract [--prune]   add the sources' messages to every catalog
// pnpm i18n:check [--strict]    report untranslated and unused messages
//
// `check` fails only on broken placeholders: after an upstream sync new
// English strings are expected, and they must not block the build. `--strict`
// also fails on untranslated or unused messages.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { analyze } from "./analyze.ts";
import { type Catalog, compare, merge, serialize } from "./catalog.ts";
import { config, isUiSource } from "./config.ts";

const root = join(import.meta.dirname, "../..");
const localesDir = join(root, "src/i18n/locales");

function sourceMessages(): string[] {
  const messages = new Set<string>();
  const files = readdirSync(join(root, "src"), {
    recursive: true,
    encoding: "utf8",
  });
  for (const entry of [
    ...files.map((file) => `src/${file}`),
    ...config.extraFiles,
  ]) {
    const file = relative(root, join(root, entry)).replaceAll("\\", "/");
    if (!isUiSource(file)) continue;
    const result = analyze(
      readFileSync(join(root, file), "utf8"),
      file,
      config,
    );
    for (const message of result?.messages ?? []) messages.add(message);
  }
  return [...messages];
}

const [command, ...flags] = process.argv.slice(2);
const messages = sourceMessages();
let failed = false;

for (const name of readdirSync(localesDir).filter((file) =>
  file.endsWith(".json"),
)) {
  const path = join(localesDir, name);
  const locale = name.replace(/\.json$/, "");
  const catalog: Catalog = JSON.parse(readFileSync(path, "utf8"));

  if (command === "extract") {
    const next = merge(messages, catalog, flags.includes("--prune"));
    writeFileSync(path, serialize(next));
    const added = Object.keys(next).filter((key) => !(key in catalog)).length;
    const removed = Object.keys(catalog).filter((key) => !(key in next)).length;
    console.log(
      `${locale}: ${Object.keys(next).length} messages (+${added}, -${removed})`,
    );
  } else if (command === "check") {
    const report = compare(messages, catalog);
    const percent = report.total
      ? Math.floor((report.translated / report.total) * 100)
      : 100;
    console.log(
      `${locale}: ${report.total} messages, ${report.translated} translated (${percent}%), ` +
        `${report.untranslated.length} untranslated, ${report.unused.length} unused, ` +
        `${report.placeholderErrors.length} placeholder errors`,
    );
    for (const key of report.placeholderErrors)
      console.log(`  placeholder  ${JSON.stringify(key)}`);
    for (const key of report.untranslated)
      console.log(`  untranslated ${JSON.stringify(key)}`);
    for (const key of report.unused)
      console.log(`  unused       ${JSON.stringify(key)}`);
    const incomplete =
      report.untranslated.length > 0 || report.unused.length > 0;
    if (
      report.placeholderErrors.length > 0 ||
      (flags.includes("--strict") && incomplete)
    ) {
      failed = true;
    }
  } else {
    console.error("usage: cli.ts extract [--prune] | check [--strict]");
    process.exit(2);
  }
}

if (failed) process.exit(1);

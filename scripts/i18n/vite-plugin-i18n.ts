// Rewrites the English UI strings of the app sources into runtime lookups while
// Vite loads them (src/i18n/runtime.ts). The sources on disk stay as upstream
// wrote them, which keeps this fork's translations out of upstream merges.
import { relative } from "node:path";
import type { Plugin } from "vite";
import { analyze } from "./analyze.ts";
import { config, isUiSource } from "./config.ts";

export function i18n(): Plugin {
  let root = process.cwd();
  return {
    name: "openseo-i18n",
    // Before the React and router plugins, which expect plain source.
    enforce: "pre",
    configResolved(resolved) {
      root = resolved.root;
    },
    transform(code, id) {
      // The route code splitter loads the same file under ?tsr-split=… ids.
      const file = relative(root, id.split("?")[0]).replaceAll("\\", "/");
      if (!isUiSource(file)) return null;
      try {
        const result = analyze(code, file, config);
        return result && { code: result.code, map: result.map };
      } catch (error) {
        // An unexpected syntax shape must not break the build: the file ships
        // untranslated and the warning says which one.
        this.warn(`i18n: left ${file} untranslated (${String(error)})`);
        return null;
      }
    },
  };
}

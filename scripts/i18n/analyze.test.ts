import { describe, expect, it } from "vitest";
import { analyze } from "./analyze.ts";
import { config, isUiSource } from "./config.ts";

const IMPORT = /^import \{[^}]+\} from "@\/i18n\/runtime";\n/;

/** Transformed source without the injected import, or the input when untouched. */
function rewrite(source: string, file = "src/client/Example.tsx") {
  return analyze(source, file, config)?.code.replace(IMPORT, "") ?? source;
}

function messages(source: string, file = "src/client/Example.tsx") {
  return analyze(source, file, config)?.messages ?? [];
}

describe("isUiSource", () => {
  it("takes app sources and listed extras, not tests, server routes or widgets", () => {
    expect(isUiSource("src/client/components/Sidebar.tsx")).toBe(true);
    expect(isUiSource("src/shared/researchScope.ts")).toBe(true);
    expect(isUiSource("src/client/lib/format.test.ts")).toBe(false);
    expect(isUiSource("src/routes/api/health.ts")).toBe(false);
    expect(isUiSource("src/client/widgets/main.tsx")).toBe(false);
    expect(isUiSource("src/server/billing/invoices.ts")).toBe(false);
  });
});

describe("JSX text (R1)", () => {
  it("wraps text that is the only child", () => {
    expect(rewrite(`const a = <p>Save changes</p>;`)).toBe(
      `const a = <p>{__t("Save changes")}</p>;`,
    );
    expect(messages(`const a = <p>Save changes</p>;`)).toEqual([
      "Save changes",
    ]);
  });

  it("joins wrapped lines the way JSX does and keeps the line breaks", () => {
    const source = `const a = (\n  <p>\n    Save your\n    changes\n  </p>\n);`;
    expect(rewrite(source)).toBe(
      `const a = (\n  <p>\n    {__t("Save your changes")}\n  </p>\n);`,
    );
  });

  it("keeps same-line spacing in the call and out of the message", () => {
    expect(rewrite(`const a = <p> Saved </p>;`)).toBe(
      `const a = <p>{__t(" Saved ")}</p>;`,
    );
    expect(messages(`const a = <p> Saved </p>;`)).toEqual(["Saved"]);
  });

  it("decodes entities", () => {
    expect(messages(`const a = <p>Don&apos;t &amp; won&rsquo;t</p>;`)).toEqual([
      "Don't & won’t",
    ]);
  });

  it("leaves an element with an unknown entity alone", () => {
    const source = `const a = <p>Hello &weirdentity; there</p>;`;
    expect(rewrite(source)).toBe(source);
  });

  it("leaves text without letters and code elements alone", () => {
    const source = `const a = <p><span>100%</span><code>pnpm dev</code></p>;`;
    expect(rewrite(source)).toBe(source);
  });
});

describe("mixed JSX children (R2)", () => {
  it("builds one message with numbered placeholders", () => {
    expect(rewrite(`const a = <p>Found <b>{n}</b> results</p>;`)).toBe(
      `const a = <p>{__tx("Found <0/> results", [<b>{n}</b>])}</p>;`,
    );
  });

  it("numbers expressions and elements in source order", () => {
    expect(
      rewrite(`const a = <p>{count} of <b>ten</b> used{suffix}</p>;`),
    ).toBe(
      `const a = <p>{__tx("{0} of <1/> used{2}", [(count), <b>{__t("ten")}</b>, (suffix)])}</p>;`,
    );
    expect(
      messages(`const a = <p>{count} of <b>ten</b> used{suffix}</p>;`),
    ).toEqual(["{0} of <1/> used{2}", "ten"]);
  });

  it("treats a whitespace expression as text", () => {
    expect(rewrite(`const a = <p>Hello{" "}<b>{name}</b></p>;`)).toBe(
      `const a = <p>{__tx("Hello <0/>", [<b>{name}</b>])}</p>;`,
    );
  });

  it("translates strings inside a placeholder expression", () => {
    expect(
      rewrite(`const a = <p>Status: {ok ? "Active" : "Paused"}</p>;`),
    ).toBe(
      `const a = <p>{__tx("Status: {0}", [(ok ? __t("Active") : __t("Paused"))])}</p>;`,
    );
  });
});

describe("attributes, properties and sinks (R3-R5)", () => {
  it("wraps listed attributes and leaves the rest", () => {
    expect(
      rewrite(
        `const a = <Input placeholder="Search keywords" name="Query" />;`,
      ),
    ).toBe(
      `const a = <Input placeholder={__t("Search keywords")} name="Query" />;`,
    );
  });

  it("wraps listed object properties at module scope", () => {
    expect(
      rewrite(`const items = [{ to: "/p/Home", label: "Dashboard" }];`),
    ).toBe(`const items = [{ to: "/p/Home", label: __t("Dashboard") }];`);
  });

  it("wraps what a listed property returns when it is a function", () => {
    expect(rewrite(`const column = { header: () => "Tags" };`)).toBe(
      `const column = { header: () => __t("Tags") };`,
    );
  });

  it("wraps the default value of a listed prop", () => {
    expect(
      rewrite(
        `function Table({ "aria-label": ariaLabel = "Research scope", rowLabel = () => "Select row", size = "Small size" }) {}`,
      ),
    ).toBe(
      `function Table({ "aria-label": ariaLabel = __t("Research scope"), rowLabel = () => __t("Select row"), size = "Small size" }) {}`,
    );
  });

  it("wraps the default value of a listed parameter", () => {
    expect(
      rewrite(
        `function column(rowLabel = () => "Select row", mode = "Wide mode") {}`,
      ),
    ).toBe(
      `function column(rowLabel = () => __t("Select row"), mode = "Wide mode") {}`,
    );
  });

  it("wraps each string of a listed array property", () => {
    expect(rewrite(`const plan = { features: ["Unlimited projects"] };`)).toBe(
      `const plan = { features: [__t("Unlimited projects")] };`,
    );
  });

  it("wraps string arguments of sink calls", () => {
    expect(rewrite(`toast.success("Keyword saved");`)).toBe(
      `toast.success(__t("Keyword saved"));`,
    );
    expect(rewrite(`const s = z.string().min(1, "Name is required");`)).toBe(
      `const s = z.string().min(1, __t("Name is required"));`,
    );
  });

  it("ignores identifier-like values outside JSX children", () => {
    const source = `const a = { label: "sm", title: "text-red-500 *:[svg]:bold" };`;
    expect(rewrite(source)).toBe(source);
  });
});

describe("result positions, names and templates (R6-R8)", () => {
  it("wraps the branches of a JSX child expression but not the condition", () => {
    expect(
      rewrite(
        `const a = <p>{kind === "Big" ? "keywords" : fallback || "none"}</p>;`,
      ),
    ).toBe(
      `const a = <p>{kind === "Big" ? __t("keywords") : fallback || __t("none")}</p>;`,
    );
  });

  it("wraps variables and label maps that hold UI text", () => {
    expect(rewrite(`const saveLabel = saving ? "Saving…" : "Save";`)).toBe(
      `const saveLabel = saving ? __t("Saving…") : __t("Save");`,
    );
    expect(
      rewrite(
        `const STATUS_LABELS = { active: "Active", done: { ok: "Done" } };`,
      ),
    ).toBe(
      `const STATUS_LABELS = { active: __t("Active"), done: { ok: __t("Done") } };`,
    );
  });

  // `context` only happens to end in "text", and a list of records is data
  // (chat messages, request payloads), not a map of labels.
  it("leaves lookalike names and arrays of records alone", () => {
    const source = [
      `const context = { source: "Keyword Research" };`,
      `const messages = [{ role: "user", content: "Find Quick Wins" }];`,
    ].join("\n");
    expect(rewrite(source)).toBe(source);
  });

  it("wraps strings returned by label functions, not by nested functions", () => {
    expect(
      rewrite(
        `function statusLabel(s) { if (s) return "Active"; const f = () => "Inner value"; return f() ?? "Idle"; }`,
      ),
    ).toBe(
      `function statusLabel(s) { if (s) return __t("Active"); const f = () => "Inner value"; return f() ?? __t("Idle"); }`,
    );
  });

  it("turns a template into a formatted message", () => {
    expect(rewrite("toast.success(`Deleted ${name} from ${list.name}`);")).toBe(
      'toast.success(__tf("Deleted {0} from {1}", [(name), (list.name)]));',
    );
    expect(
      messages("toast.success(`Deleted ${name} from ${list.name}`);"),
    ).toEqual(["Deleted {0} from {1}"]);
  });

  it("translates strings inside a template placeholder", () => {
    expect(
      rewrite(
        'toast.success(`Saved ${n}${skipped ? ` (${skipped} skipped)` : ""}`);',
      ),
    ).toBe(
      'toast.success(__tf("Saved {0}{1}", [(n), (skipped ? __tf(" ({0} skipped)", [(skipped)]) : "")]));',
    );
  });

  it("wraps the extra strings listed for a file", () => {
    const extra = {
      ...config,
      extraStrings: { "src/client/lib/time.ts": ["just now"] },
    };
    const source = `export const f = () => ok ? "just now" : "later";`;
    expect(
      analyze(source, "src/client/lib/time.ts", extra)?.code.replace(
        IMPORT,
        "",
      ),
    ).toBe(`export const f = () => ok ? __t("just now") : "later";`);
  });

  it("leaves types, imports, comparisons and object keys alone", () => {
    const source = [
      `import x from "Some Module";`,
      `type T = { label: "Dashboard" };`,
      `const a = { "Save changes": 1 };`,
      `if (v === "Save changes") run("Save changes");`,
    ].join("\n");
    expect(rewrite(source)).toBe(source);
  });
});

describe("number and date locales (R9)", () => {
  it("fills in a missing or default locale argument", () => {
    expect(rewrite(`const a = n.toLocaleString();`)).toBe(
      `const a = n.toLocaleString(__tl());`,
    );
    expect(
      rewrite(`const a = d.toLocaleDateString(undefined, { month: "short" });`),
    ).toBe(`const a = d.toLocaleDateString(__tl(), { month: "short" });`);
    expect(rewrite(`const a = new Intl.NumberFormat([], options);`)).toBe(
      `const a = new Intl.NumberFormat(__tl(), options);`,
    );
  });

  it("keeps en-US as the English fallback", () => {
    expect(
      rewrite(
        `const f = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });`,
      ),
    ).toBe(
      `const f = new Intl.RelativeTimeFormat(__tl("en-US"), { numeric: "auto" });`,
    );
  });

  it("leaves any other locale alone", () => {
    const source = `const a = d.toLocaleTimeString("en-GB"); const b = new Intl.DisplayNames(["en"], o);`;
    expect(rewrite(source)).toBe(source);
  });
});

describe("output", () => {
  it("imports only the helpers it used, after directives", () => {
    const result = analyze(
      `"use client";\nconst a = <p>Save</p>;`,
      "src/client/Example.tsx",
      config,
    );
    expect(result?.code).toBe(
      `"use client";\nimport { __t } from "@/i18n/runtime";\nconst a = <p>{__t("Save")}</p>;`,
    );
  });

  it("returns nothing for a file without UI text", () => {
    expect(
      analyze(`export const a = 1;`, "src/client/a.ts", config),
    ).toBeNull();
  });

  it("is stable when run on its own output", () => {
    const once = analyze(
      `const a = <p title="Hello there">Found <b>{n}</b> results</p>;`,
      "src/client/Example.tsx",
      config,
    );
    expect(analyze(once!.code, "src/client/Example.tsx", config)).toBeNull();
  });

  it("is stable for the extra strings of a file too", () => {
    const file = "src/client/Tabs.tsx";
    const extra = { ...config, extraStrings: { [file]: ["Overview"] } };
    const once = analyze(
      `const tabs = [["overview", "Overview"]];`,
      file,
      extra,
    );
    expect(once?.code).toContain(`["overview", __t("Overview")]`);
    expect(analyze(once!.code, file, extra)).toBeNull();
  });

  it("returns a source map that names the original file and its content", () => {
    const source = `const a = 1;\nconst b = <p>Save</p>;`;
    const result = analyze(source, "src/client/Example.tsx", config);
    expect(result?.map.sources).toEqual(["src/client/Example.tsx"]);
    expect(result?.map.sourcesContent).toEqual([source]);
  });
});

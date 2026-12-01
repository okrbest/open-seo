import { describe, expect, it } from "vitest";
import { compare, merge, serialize } from "./catalog.ts";

describe("merge", () => {
  it("adds new messages untranslated and keeps what is already there", () => {
    expect(merge(["Save", "Cancel"], { Save: "저장", Old: "예전" })).toEqual({
      Cancel: "",
      Old: "예전",
      Save: "저장",
    });
  });

  it("drops messages the sources no longer have when pruning", () => {
    expect(merge(["Save"], { Save: "저장", Old: "예전" }, true)).toEqual({
      Save: "저장",
    });
  });
});

describe("serialize", () => {
  it("writes sorted keys so a catalog diff shows only real changes", () => {
    expect(serialize({ b: "2", a: "1" })).toBe(
      '{\n  "a": "1",\n  "b": "2"\n}\n',
    );
  });
});

describe("compare", () => {
  it("sorts every message into translated, untranslated or unused", () => {
    const report = compare(["Save", "Cancel", "New"], {
      Save: "저장",
      Cancel: "",
      Old: "예전",
    });
    expect(report).toEqual({
      total: 3,
      translated: 1,
      untranslated: ["Cancel", "New"],
      unused: ["Old"],
      placeholderErrors: [],
    });
  });

  // A translation may reorder placeholders, and may drop one: "{0} keyword{1}"
  // carries an English plural suffix that Korean has no use for.
  it("accepts reordered or dropped placeholders and reports invented ones", () => {
    const report = compare(["{0} of <1/>", "{0} keyword{1}", "Bye {0}"], {
      "{0} of <1/>": "<1/> 중 {0}",
      "{0} keyword{1}": "키워드 {0}개",
      "Bye {0}": "{0} {1} 안녕",
    });
    expect(report.placeholderErrors).toEqual(["Bye {0}"]);
  });
});

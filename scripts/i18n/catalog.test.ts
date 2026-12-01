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

  it("treats a message named like an Object method as any other", () => {
    expect(merge(["constructor"], {})).toEqual({ constructor: "" });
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

  // A translation may reorder placeholders, and may drop a value: "{0}
  // keyword{1}" carries an English plural suffix that Korean has no use for.
  // An element is a link or a button, so losing one loses a control.
  it("accepts reordered placeholders and dropped values, not invented ones or dropped elements", () => {
    const report = compare(
      ["{0} of <1/>", "{0} keyword{1}", "Bye {0}", "Open <0/> now"],
      {
        "{0} of <1/>": "<1/> 중 {0}",
        "{0} keyword{1}": "키워드 {0}개",
        "Bye {0}": "{0} {1} 안녕",
        "Open <0/> now": "지금 열기",
      },
    );
    expect(report.placeholderErrors).toEqual(["Bye {0}", "Open <0/> now"]);
  });
});

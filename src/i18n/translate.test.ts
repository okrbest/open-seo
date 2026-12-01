import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { localeCookie, localeTag, resolveLocale } from "@/i18n/locales";
import { createTranslator } from "@/i18n/translate";

const { t, tf, tx } = createTranslator({
  "Save changes": "변경 사항 저장",
  Pending: "",
  "Deleted {0} from {1}": "{1}에서 {0} 삭제됨",
  "Found <0/> results for {1}": "{1} 검색 결과 <0/>개",
});

describe("resolveLocale", () => {
  it("prefers a stored choice over the browser languages", () => {
    expect(resolveLocale("a=1; openseo-locale=en; b=2", ["ko-KR"])).toBe("en");
  });

  it("falls back to the first supported browser language", () => {
    expect(resolveLocale("", ["ja-JP", "ko-KR", "en-US"])).toBe("ko");
  });

  it("compares whole language subtags, so Konkani is not Korean", () => {
    expect(resolveLocale("", ["kok-IN"])).toBe("en");
  });

  it("ignores a stored value that is not a supported locale", () => {
    expect(resolveLocale("openseo-locale=xx", ["fr-FR"])).toBe("en");
  });
});

describe("localeCookie", () => {
  it("lasts a year, covers every path and is Secure only over https", () => {
    expect(localeCookie("ko", true)).toBe(
      "openseo-locale=ko; Path=/; Max-Age=31536000; SameSite=Lax; Secure",
    );
    expect(localeCookie("en", false)).not.toContain("Secure");
  });
});

describe("localeTag", () => {
  it("leaves English formatting to whatever the call site asked for", () => {
    expect(localeTag("en")).toBeUndefined();
    expect(localeTag("en", "en-US")).toBe("en-US");
  });

  it("formats in the display language otherwise", () => {
    expect(localeTag("ko", "en-US")).toBe("ko-KR");
  });
});

describe("createTranslator", () => {
  it("returns the source text when there is no translation", () => {
    expect(t("Unknown text")).toBe("Unknown text");
    expect(t("Pending")).toBe("Pending");
    expect(t("toString")).toBe("toString");
  });

  it("keeps the surrounding whitespace of the source", () => {
    expect(t(" Save changes ")).toBe(" 변경 사항 저장 ");
  });

  it("fills numbered values in the order the translation uses", () => {
    expect(tf("Deleted {0} from {1}", ["seo", 3])).toBe("3에서 seo 삭제됨");
  });

  it("places values and elements where the translation puts them", () => {
    const bold = createElement("b", null, "12");
    const node = tx("Found <0/> results for {1}", [bold, "seo"]);
    expect(node.props.children).toEqual(["seo", " 검색 결과 ", bold, "개"]);
  });

  it("translates nothing without a catalog", () => {
    const english = createTranslator(null);
    expect(english.t("Save changes")).toBe("Save changes");
    expect(english.tx("Hi <0/>", ["x"]).props.children).toEqual(["Hi ", "x"]);
  });
});

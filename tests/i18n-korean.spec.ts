import { expect, test } from "@playwright/test";

// The app sources are English. scripts/i18n rewrites their strings at build
// time and src/i18n picks the language in the browser, so these tests drive
// the real pages rather than a component.

test.describe("a Korean browser", () => {
  test.use({ locale: "ko-KR" });

  test("gets Korean from the first paint, without page errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/");
    await page.waitForURL(/\/p\/[^/]+\/?$/, { timeout: 30_000 });

    await expect(page.getByRole("link", { name: "키워드 조사" })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Keyword Research" }),
    ).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    expect(errors).toEqual([]);
  });

  // "Keyword Research" is a catalog entry and "keyword research" is a keyword
  // the user searched for: only the first one is UI text.
  test("translates the page heading and leaves keyword data as typed", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForURL(/\/p\/[^/]+\/?$/, { timeout: 30_000 });
    const projectId = page.url().match(/\/p\/([^/]+)/)?.[1];

    await page.goto(
      `/p/${projectId}/keywords?q=keyword%20research&loc=2840&kLimit=150&mode=auto`,
    );

    await expect(
      page.getByRole("heading", { name: "키워드 조사", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("row", { name: /keyword research/ }).first(),
    ).toBeVisible({ timeout: 30_000 });
  });
});

test.describe("an English browser", () => {
  test.use({ locale: "en-US" });

  test("stays English until Korean is picked, then keeps the choice", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForURL(/\/p\/[^/]+\/?$/, { timeout: 30_000 });
    await expect(
      page.getByRole("link", { name: "Keyword Research" }),
    ).toBeVisible();

    await page.goto("/settings");
    await page.getByRole("button", { name: "한국어" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");

    // A later visit starts in the stored language.
    await page.goto("/");
    await page.waitForURL(/\/p\/[^/]+\/?$/, { timeout: 30_000 });
    await expect(page.getByRole("link", { name: "키워드 조사" })).toBeVisible();

    await page.goto("/settings");
    await page.getByRole("button", { name: "English" }).click();
    await expect(page.locator("html")).not.toHaveAttribute("lang", "ko");
  });
});

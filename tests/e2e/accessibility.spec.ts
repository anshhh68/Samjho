import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { mockAi } from "./fake-ai";

/**
 * Automated WCAG 2.2 AA checks (axe) on every main page, in light and dark colours.
 * Automated checks catch about a third of problems; keyboard and screen-reader use were
 * also checked by hand (see README).
 */
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoViolations(page: Page, label: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  const summary = violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.nodes
        .map((n) => n.target.join(" "))
        .slice(0, 3)
        .join(" | ")}`,
  );
  expect(summary, label).toEqual([]);
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`${theme} colours`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await mockAi(page);
    });

    for (const path of ["/en", "/hi", "/ta", "/bn", "/en/about", "/en/history"]) {
      test(`${path} has no WCAG AA violations`, async ({ page }) => {
        await page.goto(path);
        await expectNoViolations(page, path);
      });
    }

    test("check and results pages have no WCAG AA violations", async ({ page }) => {
      await page.goto("/en");
      await page.getByRole("button", { name: /Court summons/ }).click();
      await expect(page.locator("#document-text")).toBeVisible();
      await expectNoViolations(page, "/en/check");

      await page.getByRole("checkbox").check();
      await page.getByRole("button", { name: /Looks right/ }).click();
      await expect(page.locator("#what-this-is-title")).toBeVisible();
      await expectNoViolations(page, "/en/results");
    });
  });
}

import { expect, test } from "@playwright/test";
import { mockAi } from "./fake-ai";

test("sample summons: check the text, read the explanation, ask a question, find help", async ({
  page,
}) => {
  await mockAi(page);
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Understand any legal paper");

  await page.getByRole("button", { name: /Court summons/ }).click();
  await expect(page).toHaveURL(/\/en\/check$/);
  await expect(page.locator("#document-text")).toHaveValue(/IN THE COURT OF THE CIVIL JUDGE/);

  // The "not legal advice" tick is required the first time.
  await page.getByRole("button", { name: /Looks right/ }).click();
  await expect(page.locator("#ack-error")).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /Looks right/ }).click();

  await expect(page).toHaveURL(/\/en\/results$/);
  await expect(page.getByRole("heading", { level: 1, name: "Court summons" })).toBeVisible();
  await expect(page.locator("#urgent-title")).toBeVisible();
  await expect(page.locator("#deadlines")).toContainText(/\d+ days left/);
  await expect(page.locator("#deadlines")).toContainText("Within 30 days of getting this summons");
  await expect(page.locator("#original mark")).toHaveCount(4);

  // Ticking a step updates the progress line.
  await page.locator("#next-steps").getByRole("checkbox").first().check();
  await expect(page.locator("#next-steps")).toContainText("1 of 3 done");

  // Find help: free legal aid first, then a Maps search with no API key.
  await expect(
    page.locator("#find-help").getByRole("link", { name: "Call 15100" }),
  ).toHaveAttribute("href", "tel:15100");
  await page.locator("#help-place").fill("Nashik");
  await expect(
    page.locator("#find-help").getByRole("link", { name: "Search on Google Maps" }),
  ).toHaveAttribute(
    "href",
    /google\.com\/maps\/search\/\?api=1&query=civil%20lawyer%20near%20Nashik/,
  );

  // Ask a question (streamed answer).
  await page.getByRole("button", { name: "What happens if I miss the deadline?" }).click();
  await expect(page.locator("#ask [role=log]")).toContainText("Call 15100 for free legal aid");
});

test("a real phone photo is read on the device", async ({ page }) => {
  await page.goto("/en");
  await page.setInputFiles("#upload-file", "tests/e2e/fixtures/rent-photo.jpg");
  // Scoped: on phones the sticky bar has the same button, switched off (inert) while this one shows.
  await page
    .locator("#upload-area")
    .getByRole("button", { name: /Read my document/ })
    .click();
  await expect(page).toHaveURL(/\/en\/check$/);
  await expect(page.locator("#document-text")).toHaveValue(/LEAVE AND LICENCE AGREEMENT/, {
    timeout: 90_000,
  });
  await expect(page.locator("#check-title")).toHaveText("Is this what your document says?");
});

test("after a refresh, nothing is left: documents are never stored", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("button", { name: /Rent agreement/ }).click();
  await expect(page.locator("#document-text")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("There's no document here");
});

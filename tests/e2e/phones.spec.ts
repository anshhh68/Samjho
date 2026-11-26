import { devices, expect, test } from "@playwright/test";

/**
 * Long words in Tamil, Bengali and Gujarati once pushed the home page wider than the phone.
 * Every language, on a small phone: nothing may scroll sideways.
 */
test.use({ ...devices["Galaxy S9+"], viewport: { width: 360, height: 740 } });

for (const locale of ["en", "hi", "gu", "mr", "ta", "bn"]) {
  for (const path of ["", "/about", "/history"]) {
    test(`/${locale}${path} fits a 360px phone`, async ({ page }) => {
      await page.goto(`/${locale}${path}`);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

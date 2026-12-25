import { expect, test } from "../support/fixtures.ts";

test("every case study linked from the home page opens and has no open draft gap", async ({ page }) => {
  await page.goto("/");
  const paths = await page.locator("a.project-card__link").evaluateAll((anchors) =>
    anchors.map((anchor) => new URL((anchor as HTMLAnchorElement).href).pathname));
  expect(paths.length).toBeGreaterThan(0);

  for (const path of paths) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main.case-study h1")).toHaveCount(1);
    await expect(page.locator("[data-draft-gap]")).toHaveCount(0);
  }
});

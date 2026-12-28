import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";

// Past the 800 ms scroll in keyboard-nav.js
const SCROLL_TIME = 1_000;
const STALL_TIME = 2_000;
const TOLERANCE = 2;

for (const path of ["/jobs", "/roadmap", "/projects", "/case-studies/swift-6-migration"]) {
  test(`${path} moves between sections with the arrow keys`, async ({ page }) => {
    const [first, second] = await openOnPausedClock(page, path);

    await pressAndScroll(page, "ArrowRight");
    expect(await distanceTo(page, second)).toBeLessThanOrEqual(TOLERANCE);

    await pressAndScroll(page, "ArrowLeft");
    expect(await distanceTo(page, first)).toBeLessThanOrEqual(TOLERANCE);
  });
}

// The case study's sections are short enough for a guess from the scroll position to pick the next one
test("a browser stall mid-scroll does not lose the current section", async ({ page }) => {
  const [first, second] = await openOnPausedClock(page, "/case-studies/swift-6-migration");

  await page.keyboard.press("ArrowRight");
  await page.clock.runFor(SCROLL_TIME / 2);
  await page.clock.fastForward(STALL_TIME);
  await page.clock.runFor(SCROLL_TIME);
  expect(await distanceTo(page, second)).toBeLessThanOrEqual(TOLERANCE);

  await pressAndScroll(page, "ArrowLeft");
  expect(await distanceTo(page, first)).toBeLessThanOrEqual(TOLERANCE);
});

// Returns the tops of the first two sections. On the real clock a stalled runner can swallow a key.
async function openOnPausedClock(page: Page, path: string) {
  await page.clock.install();
  await page.goto(path);

  const tops = await page.evaluate(() => {
    const ids = document.querySelector("script[data-sections]")?.getAttribute("data-sections") ?? "";
    return ids.split(",").slice(0, 2).map((id) => {
      const section = document.getElementById(id.trim());
      return section ? Math.round(section.getBoundingClientRect().top + window.scrollY) : -1;
    });
  });
  expect(tops).toHaveLength(2);
  expect(tops[1]).toBeGreaterThan(tops[0]);

  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60_000));
  return tops;
}

async function pressAndScroll(page: Page, key: "ArrowLeft" | "ArrowRight") {
  await page.keyboard.press(key);
  await page.clock.runFor(SCROLL_TIME);
}

function distanceTo(page: Page, top: number) {
  return page.evaluate((y) => Math.abs(window.scrollY - y), top);
}

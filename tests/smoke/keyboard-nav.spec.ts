import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures.ts";

// Past the 800 ms scroll in keyboard-nav.js, short of its 1300 ms fallback
const SCROLL_TIME = 1_000;
const TOLERANCE = 2;

for (const path of ["/jobs", "/roadmap", "/projects", "/case-studies/swift-6-migration"]) {
  test(`${path} moves between sections with the arrow keys`, async ({ page }) => {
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

    // On the real clock a stalled runner can swallow a key or trip the fallback mid-scroll
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60_000));

    await pressAndScroll(page, "ArrowRight");
    expect(await distanceTo(page, tops[1])).toBeLessThanOrEqual(TOLERANCE);

    await pressAndScroll(page, "ArrowLeft");
    expect(await distanceTo(page, tops[0])).toBeLessThanOrEqual(TOLERANCE);
  });
}

async function pressAndScroll(page: Page, key: "ArrowLeft" | "ArrowRight") {
  await page.keyboard.press(key);
  await page.clock.runFor(SCROLL_TIME);
}

function distanceTo(page: Page, top: number) {
  return page.evaluate((y) => Math.abs(window.scrollY - y), top);
}

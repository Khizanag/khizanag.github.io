import { expect, test } from "../support/fixtures.ts";

const PAGES = ["/", "/jobs", "/roadmap", "/psd", "/projects", "/presentations/", "/privacy/joker", "/privacy/geografy", "/terms/geografy", "/case-studies/swift-6-migration"];

for (const path of PAGES) {
  test(`${path} loads with a title and a favicon`, async ({ page }) => {
    const response = await page.goto(path);

    expect(response?.status()).toBe(200);
    expect(await page.title()).not.toBe("");
    await expect(page.locator('link[rel="icon"]')).toHaveCount(1);
  });
}

test("an extensionless URL serves the same page as the .html file", async ({ page }) => {
  await page.goto("/jobs.html");
  const titleWithExtension = await page.title();

  await page.goto("/jobs");

  expect(new URL(page.url()).pathname).toBe("/jobs");
  expect(await page.title()).toBe(titleWithExtension);
});

test("the portrait on the home page loads", async ({ page }) => {
  await page.goto("/");
  const portrait = page.locator(".about__photo img");
  await portrait.scrollIntoViewIfNeeded();
  await expect.poll(() => portrait.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
});

for (const path of PAGES) {
  test(`${path} advertises a preview card that exists`, async ({ page }) => {
    await page.goto(path);
    const card = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(card).not.toBeNull();
    expect(new URL(card!).origin).toBe("https://khizanag.github.io");
    const response = await page.request.get(new URL(card!).pathname);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/png");
  });
}

test("the CV is not published", async ({ page }) => {
  const response = await page.request.get("/cv.pdf");
  expect(response.status()).toBe(404);
  await page.goto("/");
  await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);
});

test("the home page routes each kind of enquiry to a labelled email", async ({ page }) => {
  await page.goto("/");
  const subjects = await page.locator("#work a.link-card").evaluateAll((anchors) =>
    anchors.map((anchor) => new URL((anchor as HTMLAnchorElement).href).searchParams.get("subject")));
  expect(subjects).toEqual(["Role: ", "Consulting: ", "Collaboration: "]);
});

test("open-source cards open in a new tab without handing over the opener", async ({ page }) => {
  await page.goto("/");
  const cards = await page.locator("#open-source a.link-card").evaluateAll((anchors) =>
    anchors.map((anchor) => ({
      href: (anchor as HTMLAnchorElement).href,
      target: anchor.getAttribute("target"),
      rel: anchor.getAttribute("rel") ?? "",
    })));
  expect(cards.length).toBeGreaterThan(0);
  for (const card of cards) {
    expect(new URL(card.href).protocol).toBe("https:");
    expect(card.target).toBe("_blank");
    expect(card.rel).toContain("noopener");
  }
});

test("the home page describes its owner to search engines", async ({ page }) => {
  await page.goto("/");
  const person = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "");
  expect(person["@type"]).toBe("Person");
  expect(person.name).toBe("Giga Khizanishvili");
  expect(person.sameAs).toContain("https://github.com/Khizanag");
});

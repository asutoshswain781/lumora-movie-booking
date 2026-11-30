import { expect, test } from "@playwright/test";

test.afterEach(async ({ page }) => {
  const token = page.url().match(/\/checkout\/([^/?]+)/)?.[1];
  if (token) await page.evaluate(async value => fetch(`/api/holds/${value}`, { method: "DELETE" }).catch(() => undefined), token);
});

test("a guest signs up, books seats with a snack and coupon, and receives a QR ticket", async ({ page }) => {
  test.setTimeout(60_000);
  const email = `lumora-${Date.now()}@example.test`;
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("Movie Guest");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("MovieNight123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/movie/the-last-light");
  await page.getByRole("button", { name: "Tomorrow" }).click();
  await page.getByRole("link", { name: /AVAILABLE/ }).first().click();
  await page.locator('button[aria-label$=", silver"]:not([disabled])').first().click();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
  const popcorn = page.getByText("Classic Salted Popcorn").locator("..").locator("..");
  await popcorn.getByRole("button", { name: "Add" }).click();
  await page.getByPlaceholder("Coupon code").fill("LUMORA10");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("LUMORA10 applied")).toBeVisible();
  await page.getByLabel("Card number").fill("4242 4242 4242 4242");
  await page.getByLabel("Expiry").fill("12/30");
  await page.getByLabel("CVV").fill("123");
  await page.getByRole("button", { name: /^Pay / }).click();
  await expect(page.getByRole("heading", { name: "Your ticket is ready" })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByAltText(/QR ticket for LMR-/)).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download PDF ticket" }).click();
  expect((await download).suggestedFilename()).toMatch(/^Lumora-LMR-.*\.pdf$/);
});

test("admin creates a movie and showtime that appear in movie discovery", async ({ page }) => {
  test.setTimeout(60_000);
  const title = `Lumora Admin ${Date.now()}`;
  await page.goto("/admin");
  await page.getByLabel("Email").fill("admin@lumora.dev");
  await page.getByLabel("Password").fill("Admin@123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Admin dashboard" })).toBeVisible();

  await page.getByRole("button", { name: "Movies" }).click();
  await page.getByPlaceholder("Movie title").fill(title);
  await page.getByPlaceholder("Synopsis (at least 10 characters)").fill("A new story created from the Lumora admin panel.");
  await page.locator('input[name="runtime"]').fill("105");
  await page.locator('input[name="release"]').fill(new Date(Date.now() + 86_400_000).toISOString().slice(0, 10));
  await page.locator('input[name="genreIds"]').first().check();
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page.getByText("Saved successfully.")).toBeVisible();

  await page.getByRole("button", { name: "Shows" }).click();
  await page.locator('select[name="movieId"]').selectOption({ label: title });
  const screen = page.locator('select[name="screenId"]');
  const cinemaOption = screen.locator("option").filter({ hasText: "Aurora Luxe" }).first();
  const screenId = (await cinemaOption.getAttribute("value"))!;
  await screen.selectOption(screenId);
  const existingShows = await page.evaluate(async () => {
    const response = await fetch("/api/admin/shows");
    const result = await response.json();
    return result.data.map((show: { screenId: string; startTime: string; endTime: string }) => ({
      screenId: show.screenId,
      startTime: new Date(show.startTime).getTime(),
      endTime: new Date(show.endTime).getTime(),
    }));
  });
  let start: Date | undefined;
  let dayOffset = 0;
  for (let day = 1; day <= 6 && !start; day++) {
    const candidateDay = new Date();
    candidateDay.setDate(candidateDay.getDate() + day);
    candidateDay.setHours(1, 0, 0, 0);
    for (let minutes = 60; minutes <= 9 * 60 - 90; minutes += 30) {
      const candidate = new Date(candidateDay.getTime() + minutes * 60_000);
      const candidateEnd = candidate.getTime() + 90 * 60_000;
      const overlaps = existingShows.some((show: { screenId: string; startTime: number; endTime: number }) =>
        show.screenId === screenId && show.startTime < candidateEnd && show.endTime > candidate.getTime());
      if (!overlaps) { start = candidate; dayOffset = day; break; }
    }
  }
  expect(start, "Expected a free show slot in the next six days").toBeDefined();
  const showStart = start!;
  const end = new Date(showStart.getTime() + 90 * 60_000);
  const asLocalInput = (date: Date) => new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  await page.locator('input[name="startTime"]').fill(asLocalInput(showStart));
  await page.locator('input[name="endTime"]').fill(asLocalInput(end));
  await page.locator('input[name="price"]').fill("300");
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page.getByText("Saved successfully.")).toBeVisible();

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  await page.goto(`/movie/${slug}`);
  await page.locator(".scrollbar-hide").getByRole("button").nth(dayOffset).click();
  const showTime = showStart.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  await expect(page.getByRole("link", { name: new RegExp(showTime) })).toBeVisible();
});

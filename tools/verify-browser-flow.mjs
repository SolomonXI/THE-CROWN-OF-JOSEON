import assert from "node:assert/strict";
import { chromium } from "playwright";

const appUrl = process.env.APP_URL ?? "http://127.0.0.1:5173/";
const healthUrl = new URL("/api/health", appUrl);
const health = await fetch(healthUrl);
assert.equal(health.status, 200, "The Express API must be running.");
assert.deepEqual(await health.json(), { status: "ok" });

const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({
    viewport: { width: 360, height: 640 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto(appUrl, { waitUntil: "networkidle" });
  const historicalRoute = page.getByRole("button", {
    name: /Historical path \(prototype\)/,
  });
  await historicalRoute.waitFor();
  assert.match(
    await historicalRoute.innerText(),
    /Yeonsangun story and source checks are in progress/i,
  );
  await page.getByRole("button", { name: "Begin journey" }).click();
  await page.locator(".dialogue-scene").waitFor();
  assert.equal(
    await page.locator(".choice-list button").count(),
    0,
    "The conversation must not expose suggested-reply buttons.",
  );

  const input = page.getByRole("textbox", { name: /Write your message/ });
  assert.equal(await input.getAttribute("maxlength"), "240");
  const send = page.getByRole("button", { name: "Send phrase" });
  const sendBox = await send.boundingBox();
  assert.ok(sendBox && sendBox.width >= 44 && sendBox.height >= 44);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "The mobile layout must not overflow horizontally.",
  );

  await page.getByRole("button", { name: "Pause game" }).click();
  const pauseDialog = page.getByRole("dialog", { name: "The court waits." });
  await pauseDialog.waitFor();
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent?.trim()),
    "Continue story",
  );
  await page.getByRole("button", { name: "Leave this journey" }).click();
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent?.trim()),
    "Continue story",
    "Focus must return inside after dialog actions are replaced.",
  );
  await page.keyboard.press("Escape");
  await pauseDialog.waitFor({ state: "hidden" });

  await page.route("**/api/sessions/*/turns", async (route) => {
    if (route.request().method() === "POST") {
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
    await route.continue();
  });
  await input.fill("I will bring the ledger");
  await send.click();
  await page.getByRole("status").waitFor();
  await input.fill("Wait. I have another thought.");
  await page.locator(".typing-indicator").waitFor({ state: "hidden" });
  assert.equal(
    await input.inputValue(),
    "Wait. I have another thought.",
    "A later draft must survive the earlier request's response.",
  );

  assert.deepEqual(errors, [], "The browser must not report runtime errors.");
  console.log(
    "PASS: prototype route disclosure, typed-only mobile flow, 240-character limit, 44px send target, no horizontal overflow, dialog focus, and in-flight draft retention.",
  );
  await context.close();
} finally {
  await browser.close();
}

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const appUrl = process.env.APP_URL ?? "http://127.0.0.1:5173/";
const technicalEpisode = JSON.parse(
  readFileSync(new URL("../content/technical-encounter.json", import.meta.url)),
);
const healthUrl = new URL("/api/health", appUrl);
const health = await fetch(healthUrl);
assert.equal(health.status, 200, "The Express API must be running.");
assert.deepEqual(await health.json(), { status: "ok" });

async function pinTechnicalEpisode(
  page,
  { includeHistoricalContext = false } = {},
) {
  await page.route("**/api/episodes", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      json: [
        {
          id: technicalEpisode.id,
          title: technicalEpisode.title,
          routes: ["historical", "drama"],
          ...(includeHistoricalContext && {
            historicalContext: {
              summary: "A test note with a source-sized reading sample.",
              dramatization: "This test conversation is invented.",
              sources: [
                {
                  title: "Test source",
                  publisher: "Test publisher",
                  url: "https://example.org/source",
                  supports: "A compact source description for the reader test.",
                },
              ],
            },
          }),
        },
      ],
    }),
  );
  await page.route("**/api/sessions", async (route) => {
    const response = await route.fetch();
    const session = await response.json();
    session.scene.backgroundImage = "/assets/joseon-king-interpretive.png";
    await route.fulfill({ response, json: session });
  });
}

/** Waits for a character frame to stay still, or returns false on timeout. */
async function characterFrameStaysStill(page, stableForMs, timeoutMs) {
  return page.evaluate(
    ({ stableForMs, timeoutMs }) =>
      new Promise((resolve) => {
        const character = document.querySelector(".character-sprite");
        if (!character) {
          resolve(false);
          return;
        }
        const readFrame = () => {
          const bounds = character.getBoundingClientRect();
          return { y: bounds.y, height: bounds.height };
        };
        let previous = readFrame();
        const startedAt = performance.now();
        let stableSince = startedAt;
        const sample = () => {
          if (!character.isConnected) {
            resolve(false);
            return;
          }
          const current = readFrame();
          const now = performance.now();
          if (
            Math.abs(current.y - previous.y) >= 0.05 ||
            Math.abs(current.height - previous.height) >= 0.05
          ) {
            previous = current;
            stableSince = now;
          } else if (now - stableSince >= stableForMs) {
            resolve(true);
            return;
          }
          if (now - startedAt >= timeoutMs) {
            resolve(false);
            return;
          }
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }),
    { stableForMs, timeoutMs },
  );
}

// Wheel gestures, because scrollIntoView can also move overflow-hidden boxes.
async function assertDialogReachable(
  page,
  dialog,
  viewport,
  scrollContainerSelector = ".pause-shade",
) {
  await page.setViewportSize(viewport);
  const scrollContainer = page.locator(scrollContainerSelector);
  assert.equal(
    await scrollContainer.evaluate(
      (element) => getComputedStyle(element).overflowY,
    ),
    "auto",
    "The dialog scroll container must own its scroll area rather than relying on nested page scrolling.",
  );
  const shadeCanScroll = await scrollContainer.evaluate(
    (element) => element.scrollHeight > element.clientHeight,
  );
  if (!shadeCanScroll) {
    const dialogBounds = await dialog.boundingBox();
    const dialogContentFits = await dialog.evaluate(
      (element) => element.scrollHeight <= element.clientHeight + 1,
    );
    assert.ok(
      dialogBounds &&
        dialogBounds.x >= 0 &&
        dialogBounds.y >= 0 &&
        dialogBounds.x + dialogBounds.width <= viewport.width &&
        dialogBounds.y + dialogBounds.height <= viewport.height &&
        dialogContentFits,
      `A modal that does not need page scrolling must fit fully on screen at ${viewport.width}x${viewport.height}: ${JSON.stringify({ dialogBounds, dialogContentFits })}`,
    );
    return;
  }
  await page.mouse.move(viewport.width / 2, viewport.height / 2);
  for (const [delta, target] of [
    [2000, dialog.getByRole("button").last()],
    [-2000, dialog.getByRole("heading")],
  ]) {
    await page.mouse.wheel(0, delta);
    const targetElement = await target.elementHandle();
    assert.ok(targetElement, "The saved-journey target must remain mounted.");
    await page.waitForFunction(
      (element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      },
      targetElement,
      { timeout: 2000 },
    );
    const box = await target.boundingBox();
    assert.ok(
      box && box.y >= 0 && box.y + box.height <= viewport.height,
      `The dialog must be reachable by scrolling at ${viewport.width}x${viewport.height}: ${JSON.stringify(box)}`,
    );
  }
}

async function assertSpeakerAndReplyFit(page, viewportName) {
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(resolve)),
  );
  const speaker = await page.locator(".speaker-line").boundingBox();
  const transcriptLocator = page.locator(".chat-transcript");
  const transcript = await transcriptLocator.boundingBox();
  const scroll = await transcriptLocator.evaluate((element) => ({
    scrollTop: element.scrollTop,
    clientHeight: element.clientHeight,
    scrollHeight: element.scrollHeight,
  }));
  const latestReply = await page
    .locator(".chat-line.from-character, .chat-line.from-guide")
    .last()
    .boundingBox();
  const latestPlayer = await page
    .locator(".chat-line.from-player")
    .last()
    .boundingBox();
  assert.ok(
    speaker &&
      transcript &&
      latestPlayer &&
      latestReply &&
      transcript.y >= speaker.y + speaker.height &&
      latestReply.y >= transcript.y - 1 &&
      latestReply.y + latestReply.height <=
        transcript.y + transcript.height + 1 &&
      latestPlayer.y >= transcript.y - 1 &&
      latestPlayer.y + latestPlayer.height <=
        transcript.y + transcript.height + 1,
    `The speaker label, latest player message, and assistant reply must remain visible in ${viewportName}: ${JSON.stringify({ speaker, transcript, latestPlayer, latestReply, scroll })}`,
  );
  if (viewportName.includes("landscape")) {
    const characterSprite = page.locator(".character-sprite");
    const character =
      (await characterSprite.count()) > 0
        ? await characterSprite.boundingBox()
        : null;
    const hud = await page.locator(".game-hud").boundingBox();
    const scene = await page.locator(".dialogue-scene").boundingBox();
    const composer = await page.locator(".player-input-row").boundingBox();
    const viewport = await page.evaluate(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
    }));
    assert.ok(
      scene &&
        composer &&
        composer.y >= scene.y - 1 &&
        composer.y + composer.height <=
          Math.min(viewport.height, scene.y + scene.height) + 1,
      `The chat composer must remain visible below the exchange in ${viewportName}: ${JSON.stringify({ composer, scene, viewport })}`,
    );
    if (character) {
      const visibleStageHeight = scene
        ? Math.min(character.y + character.height, scene.y) -
          Math.max(character.y, hud.y + hud.height)
        : 0;
      assert.ok(
        hud &&
          scene &&
          character.x >= scene.x + scene.width - 1 &&
          character.y >= hud.y + hud.height - 1 &&
          visibleStageHeight >= 24 &&
          character.x >= 0 &&
          character.x + character.width <= viewport.width &&
          character.y + character.height <= viewport.height,
        `The character must remain visible between the chapter rail and chat dock in ${viewportName}: ${JSON.stringify({ character, hud, scene, viewport, visibleStageHeight })}`,
      );
    }
  }
}

const browser = await chromium.launch({ headless: true });
try {
  const backupContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const backupPage = await backupContext.newPage();
  await pinTechnicalEpisode(backupPage);
  await backupPage.goto(appUrl, { waitUntil: "networkidle" });
  await backupPage.evaluate(() =>
    localStorage.setItem("another-app-preference", "preserve me"),
  );
  const createdForBackup = await backupPage.request.post(
    new URL("/api/sessions", appUrl).toString(),
    { data: { episodeId: technicalEpisode.id, route: "drama" } },
  );
  assert.equal(createdForBackup.status(), 201);
  const { id: backupSessionId, scene: backupScene } =
    await createdForBackup.json();
  const backupChat = [
    {
      speaker: "character",
      name: backupScene.speaker,
      text: backupScene.text,
    },
    { speaker: "player", name: "You", text: "I preserved this decision." },
  ];
  const backupData = {
    format: "the-crown-of-joseon-campaign",
    version: 1,
    entries: [
      ["joseon-game-session", backupSessionId],
      [
        "joseon-game-chapter-sessions",
        JSON.stringify({
          [`${technicalEpisode.title}::drama`]: backupSessionId,
        }),
      ],
      ["joseon-game-completed-journeys", "{}"],
      [
        "joseon-game-title-selection",
        JSON.stringify({ episodeId: technicalEpisode.id, route: "drama" }),
      ],
      ["joseon-game-reading-scale", "large"],
      [`joseon-game-chat:${backupSessionId}`, JSON.stringify(backupChat)],
      [
        `joseon-game-draft:${backupSessionId}`,
        JSON.stringify({
          text: "A draft kept for later",
          token: "backup-draft",
        }),
      ],
    ],
  };
  await backupPage.locator(".reader-preferences > summary").click();
  await backupPage.locator(".campaign-backup summary").click();
  await backupPage
    .getByRole("button", { name: "Choose backup to restore" })
    .click();
  await backupPage.locator('input[type="file"]').setInputFiles({
    name: "not-a-campaign.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ version: 99, entries: [] })),
  });
  await backupPage
    .getByRole("alert")
    .getByText(/not a supported Crown of Joseon campaign backup/)
    .waitFor({ state: "visible" });
  assert.equal(
    await backupPage.getByRole("dialog").count(),
    0,
    "An unsupported backup must be rejected before it can replace progress.",
  );
  await backupPage.locator('input[type="file"]').setInputFiles({
    name: "campaign-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backupData)),
  });
  const backupDialog = backupPage.getByRole("dialog", {
    name: "Replace this browser's campaign data?",
  });
  await backupDialog.getByRole("button", { name: /Cancel/ }).click();
  assert.equal(
    await backupPage
      .locator(".route-choice")
      .nth(1)
      .getAttribute("aria-pressed"),
    "false",
    "Cancelling a backup restore must leave the current route selection unchanged.",
  );
  await backupPage
    .getByRole("button", { name: "Choose backup to restore" })
    .click();
  await backupPage.locator('input[type="file"]').setInputFiles({
    name: "campaign-backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backupData)),
  });
  await backupPage
    .getByRole("dialog", { name: "Replace this browser's campaign data?" })
    .getByRole("button", { name: "Replace with this backup" })
    .click();
  assert.equal(
    await backupPage.evaluate(() =>
      localStorage.getItem("another-app-preference"),
    ),
    "preserve me",
    "Restoring a campaign backup must leave unrelated browser data untouched.",
  );
  await backupPage
    .getByText(/Restored 1 saved journeys/)
    .waitFor({ state: "visible" });
  assert.equal(
    await backupPage
      .locator('[data-episode-id="technical"]')
      .getAttribute("aria-pressed"),
    "true",
    "Restoring a campaign backup must restore the selected chapter.",
  );
  assert.equal(
    await backupPage
      .locator(".route-choice")
      .nth(1)
      .getAttribute("aria-pressed"),
    "true",
    "Restoring a campaign backup must restore the selected route.",
  );
  assert.equal(
    await backupPage.locator(".game-shell").getAttribute("data-reading-scale"),
    "large",
    "Restoring a campaign backup must restore reading preferences.",
  );
  await backupPage
    .getByRole("button", {
      name: `Resume Dramatic retelling journey for ${technicalEpisode.title}`,
    })
    .click();
  assert.equal(
    await backupPage.locator(".chat-line.from-player p").textContent(),
    "I preserved this decision.",
    "Restoring a campaign backup must bring back the saved conversation record.",
  );
  assert.equal(
    await backupPage.locator("#player-phrase").inputValue(),
    "A draft kept for later",
    "Restoring a campaign backup must bring back an unsent draft.",
  );
  await backupPage.getByRole("button", { name: "Pause game" }).click();
  await backupPage.getByRole("button", { name: "Leave this journey" }).click();
  await backupPage
    .getByRole("button", { name: "Return to chapter selection" })
    .click();
  await backupPage.locator(".reader-preferences > summary").click();
  await backupPage.locator(".campaign-backup summary").click();
  const backupDownload = backupPage.waitForEvent("download");
  await backupPage
    .getByRole("button", { name: "Download campaign backup" })
    .click();
  const campaignDownload = await backupDownload;
  assert.match(
    campaignDownload.suggestedFilename(),
    /campaign-\d{4}-\d{2}-\d{2}\.json$/,
  );
  const downloadedBackup = JSON.parse(
    readFileSync(await campaignDownload.path(), "utf8"),
  );
  assert.equal(downloadedBackup.format, "the-crown-of-joseon-campaign");
  assert.ok(
    downloadedBackup.entries.some(
      ([key]) => key === `joseon-game-draft:${backupSessionId}`,
    ),
    "The campaign backup must include the draft associated with its saved journey.",
  );
  assert.ok(
    !downloadedBackup.entries.some(([key]) => key === "another-app-preference"),
    "The campaign backup must not export unrelated browser data.",
  );
  await backupPage.request.delete(
    new URL(`/api/sessions/${backupSessionId}`, appUrl).toString(),
  );
  await backupContext.close();

  const readerContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const readerPage = await readerContext.newPage();
  const mirroredReaderPage = await readerContext.newPage();
  await pinTechnicalEpisode(readerPage, { includeHistoricalContext: true });
  await pinTechnicalEpisode(mirroredReaderPage);
  await readerPage.goto(appUrl, { waitUntil: "networkidle" });
  await mirroredReaderPage.goto(appUrl, { waitUntil: "networkidle" });
  const readerPreferences = readerPage.locator(".reader-preferences").first();
  await readerPreferences.locator(":scope > summary").click();
  await readerPage
    .getByRole("combobox", { name: "Reading text size" })
    .selectOption("large");
  assert.equal(
    await readerPage.locator(".game-shell").getAttribute("data-reading-scale"),
    "large",
    "A reader preference must apply immediately on the title screen.",
  );
  await mirroredReaderPage.waitForFunction(
    () =>
      document
        .querySelector(".game-shell")
        ?.getAttribute("data-reading-scale") === "large",
  );
  await readerPage.reload({ waitUntil: "networkidle" });
  assert.equal(
    await readerPage.locator(".game-shell").getAttribute("data-reading-scale"),
    "large",
    "The reading preference must survive a reload.",
  );
  const selectionContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const selectionPage = await selectionContext.newPage();
  await selectionPage.goto(appUrl, { waitUntil: "networkidle" });
  const mirroredSelectionPage = await selectionContext.newPage();
  await mirroredSelectionPage.goto(appUrl, { waitUntil: "networkidle" });
  const playGuide = selectionPage.locator(".title-play-guide");
  await playGuide.locator("summary").click();
  await playGuide
    .getByText(/does not use a conversational AI/)
    .waitFor({ state: "visible" });
  await selectionPage.setViewportSize({ width: 280, height: 480 });
  await playGuide.locator("summary").scrollIntoViewIfNeeded();
  assert.ok(
    await playGuide.evaluate(
      (guide) => guide.getBoundingClientRect().width <= window.innerWidth,
    ),
    "The expanded play guide must not overflow the narrow phone viewport.",
  );
  await selectionPage
    .getByRole("button", { name: "Begin journey" })
    .scrollIntoViewIfNeeded();
  await selectionPage.setViewportSize({ width: 390, height: 844 });
  await playGuide.locator("summary").click();
  await selectionPage.locator('[data-episode-id="the-day-was-kept"]').click();
  await selectionPage
    .getByRole("button", { name: "Dramatic retelling" })
    .click();
  await mirroredSelectionPage.waitForFunction(
    () =>
      document
        .querySelector('[data-episode-id="the-day-was-kept"]')
        ?.getAttribute("aria-pressed") === "true" &&
      document
        .querySelectorAll(".route-choice")[1]
        ?.getAttribute("aria-pressed") === "true",
  );
  await selectionPage.reload({ waitUntil: "networkidle" });
  assert.equal(
    await selectionPage
      .locator('[data-episode-id="the-day-was-kept"]')
      .getAttribute("aria-pressed"),
    "true",
    "The selected chapter must survive a title-screen reload.",
  );
  assert.equal(
    await selectionPage
      .getByRole("button", { name: "Dramatic retelling" })
      .getAttribute("aria-pressed"),
    "true",
    "The selected story route must survive a title-screen reload.",
  );
  await selectionPage.getByRole("button", { name: "Begin journey" }).click();
  await selectionPage.locator(".dialogue-scene").waitFor();
  assert.equal(
    await selectionPage.locator(".chapter-mark strong").innerText(),
    "The Day Was Kept",
    "Beginning after reload must use the restored chapter selection.",
  );
  assert.equal(
    await selectionPage.locator(".speaker-line small").innerText(),
    "Dramatic retelling",
    "Beginning after reload must use the restored route selection.",
  );
  await selectionContext.close();
  const staleSelectionContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  await staleSelectionContext.addInitScript(() => {
    localStorage.setItem(
      "joseon-game-title-selection",
      JSON.stringify({ episodeId: "removed-chapter", route: "unknown" }),
    );
  });
  const staleSelectionPage = await staleSelectionContext.newPage();
  await staleSelectionPage.goto(appUrl, { waitUntil: "networkidle" });
  assert.equal(
    await staleSelectionPage
      .locator('[data-episode-id="first-encounter"]')
      .getAttribute("aria-pressed"),
    "true",
    "A stale saved chapter choice must fall back to the available opening story.",
  );
  assert.equal(
    await staleSelectionPage
      .getByRole("button", { name: "History-inspired fiction (prototype)" })
      .getAttribute("aria-pressed"),
    "true",
    "An invalid saved route must fall back to the historical route.",
  );
  await staleSelectionContext.close();
  console.log(
    "PASS: selected chapter and route persist across reload, begin with the saved choices, and safely recover from stale selection data.",
  );
  await readerPage.setViewportSize({ width: 280, height: 480 });
  await readerPage.getByRole("button", { name: "Begin journey" }).click();
  await readerPage.locator(".dialogue-scene").waitFor();
  await mirroredReaderPage.waitForFunction(() =>
    document
      .querySelector(".chapter-saved")
      ?.textContent?.includes("Journey saved"),
  );
  await readerPage.evaluate(() =>
    localStorage.setItem(
      "joseon-game-completed-journeys",
      JSON.stringify({
        "A fictional court encounter::historical": true,
        "A fictional court encounter::drama": true,
      }),
    ),
  );
  await mirroredReaderPage.waitForFunction(() =>
    document
      .querySelector(".chapter-saved")
      ?.textContent?.includes("Chapter complete"),
  );
  assert.equal(
    await readerPage.locator(".dialogue-scene").count(),
    1,
    "Campaign progress from another tab must not replace the current conversation.",
  );
  for (const name of [
    "Open chapter library",
    "Open historical sources",
    /Open decision record/,
  ]) {
    const control = readerPage.getByRole("button", { name });
    const bounds = await control.boundingBox();
    assert.ok(
      bounds && bounds.width >= 44 && bounds.height >= 44,
      `The ${name} control must remain an accessible, tappable part of the conversation header: ${JSON.stringify(bounds)}`,
    );
  }
  for (const selector of [
    ".chapter-button .hud-action-label",
    ".sources-button .hud-action-label",
    ".memory-button .hud-action-label",
    ".pause-button .hud-action-label",
  ]) {
    assert.ok(
      await readerPage.locator(selector).isVisible(),
      `Mobile navigation must show a text label alongside each icon: ${selector}`,
    );
  }
  await readerPage
    .getByRole("button", { name: "Open historical sources" })
    .click();
  const sourceDrawer = readerPage.getByRole("dialog", {
    name: "History and sources",
  });
  await sourceDrawer.waitFor();
  await sourceDrawer
    .getByRole("button", { name: "Close history and sources" })
    .click();
  await readerPage
    .getByRole("button", { name: "Open chapter library" })
    .click();
  await readerPage.locator(".title-screen").waitFor();
  assert.equal(
    await readerPage.locator(".chapter-choice[aria-pressed='true']").count(),
    1,
    "The chapter control must return to the library with the active chapter selected.",
  );
  await readerPage.locator(".chapter-resume").first().click();
  await readerPage.locator(".dialogue-scene").waitFor();
  console.log(
    "PASS: chapter, source and decision controls remain in the conversation header; source and chapter sheets close or resume back into the scene.",
  );
  console.log(
    "PASS: title selection, saved journeys and chapter completion sync across tabs while the active conversation stays in place.",
  );
  assert.equal(
    await readerPage.locator(".dialogue-scene .game-choice").count(),
    0,
    "Dialogue responses must be typed, not displayed as selectable options.",
  );
  const readerInput = readerPage.getByRole("textbox", {
    name: "Write your message to Attendant",
  });
  await readerInput.fill("x".repeat(240));
  await readerInput.press("Enter");
  await readerPage.getByText(/The Attendant waits/).waitFor();
  await assertSpeakerAndReplyFit(readerPage, "large reader before resizing");
  for (let turn = 0; turn < 2; turn++) {
    const previousLines = await readerPage.locator(".chat-line").count();
    await readerInput.fill("unrecognised wording");
    await readerInput.press("Enter");
    await readerPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.ok(
    await readerPage
      .locator(".chat-transcript")
      .evaluate((element) => element.scrollHeight > element.clientHeight),
    "The transcript navigation check must use a conversation with scrollback.",
  );
  await readerPage.locator(".chat-transcript").evaluate((element) => {
    element.scrollTop = 0;
  });
  const latestExchange = readerPage.getByRole("button", {
    name: /Latest exchange/,
  });
  await latestExchange.waitFor();
  const latestExchangeBounds = await latestExchange.boundingBox();
  assert.ok(
    latestExchangeBounds && latestExchangeBounds.height >= 44,
    "The transcript's jump-to-latest action must remain comfortably tappable.",
  );
  await latestExchange.click();
  await latestExchange.waitFor({ state: "hidden" });
  await assertSpeakerAndReplyFit(readerPage, "latest exchange navigation");
  const largeDialogueSize = await readerPage
    .locator(".chat-line p")
    .first()
    .evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize),
    );
  await readerPage.getByRole("button", { name: "Pause game" }).click();
  const readerPauseDialog = readerPage.getByRole("dialog", {
    name: "The court waits.",
  });
  await readerPauseDialog.waitFor();
  await readerPauseDialog.locator(".reader-preferences summary").click();
  await readerPauseDialog
    .getByRole("combobox", { name: "Reading text size" })
    .selectOption("largest");
  const largestDialogueSize = await readerPage
    .locator(".chat-line p")
    .first()
    .evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize),
    );
  assert.ok(
    largestDialogueSize > largeDialogueSize,
    "Each reading size must produce a visibly larger dialogue font.",
  );
  await readerPauseDialog
    .getByRole("button", { name: "Continue story" })
    .click();
  await assertSpeakerAndReplyFit(readerPage, "largest reader after resizing");
  await mirroredReaderPage.waitForFunction(
    () =>
      document
        .querySelector(".game-shell")
        ?.getAttribute("data-reading-scale") === "largest",
  );
  assert.ok(
    await readerPage.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "The largest reader size must not introduce horizontal overflow on a narrow phone.",
  );
  await readerInput.fill("unrecognised wording");
  const previousLargestLines = await readerPage.locator(".chat-line").count();
  await readerInput.press("Enter");
  await readerPage.waitForFunction(
    (count) => document.querySelectorAll(".chat-line").length >= count + 2,
    previousLargestLines,
  );
  await assertSpeakerAndReplyFit(readerPage, "largest reading phone");
  await readerPage.setViewportSize({ width: 844, height: 390 });
  assert.equal(
    await readerPage.locator(".dialogue-scene .game-choice").count(),
    0,
  );
  await assertSpeakerAndReplyFit(readerPage, "largest reading landscape");
  await readerPage.getByRole("button", { name: "Pause game" }).click();
  await readerPauseDialog
    .getByRole("button", { name: "History and sources" })
    .click();
  const sourceSummarySize = await readerPage
    .locator(".source-summary")
    .evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).fontSize),
    );
  assert.ok(
    sourceSummarySize > largeDialogueSize,
    "The historical source note must use the selected larger reading size.",
  );
  await readerContext.close();
  console.log(
    "PASS: standard, large and largest story text settings persist across reloads, sync across tabs, support scrollback navigation, remain within a narrow phone and scale the source note.",
  );

  const chapterContext = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const chapterPage = await chapterContext.newPage();
  const chapterOptions = [
    {
      id: "technical",
      title: "A fictional court encounter",
      routes: ["historical", "drama"],
      historicalContext: {
        summary: "A test episode with a useful chapter preview.",
        sources: [
          {
            title: "Veritable Records of the Joseon Dynasty",
            publisher: "National Institute of Korean History",
            url: "https://example.org/veritable-records",
            supports: "The court entry recorded for this chapter.",
          },
        ],
      },
    },
    {
      id: "a-line-in-the-annals",
      title: "A Line in the Annals",
      routes: ["historical", "drama"],
      historicalContext: {
        summary: "A test preview about the bounds of a royal history.",
      },
    },
    {
      id: "a-question-in-the-hall",
      title: "A Question in the Hall",
      routes: ["historical", "drama"],
      historicalContext: {
        summary:
          "An invented registrar prepares an abstract of a court report.",
        contentNote:
          "This chapter discusses a royal death sentence and suicide. The account avoids graphic detail.",
      },
    },
    {
      id: "five-hundred-for-the-hall",
      title: "Five Hundred for the Hall",
      routes: ["historical", "drama"],
      historicalContext: {
        summary:
          "In 1502, officials requested 500 soldiers to help repaint Injeongjeon. The king approved the request.",
      },
    },
    {
      id: "ten-matters-before-the-throne",
      title: "Ten Matters Before the Throne",
      routes: ["historical", "drama"],
      historicalContext: {
        summary:
          "On the nineteenth day of the second lunar month of 1503, officials submitted a memorial setting out ten matters for the court.",
      },
    },
    {
      id: "the-day-was-kept",
      title: "The Day Was Kept",
      routes: ["historical", "drama"],
      historicalContext: {
        summary:
          "A 1505 entry records an order about royal death-anniversary observances and a later note about their cessation.",
      },
    },
    {
      id: "the-last-entry",
      title: "The Last Entry",
      routes: ["historical", "drama"],
      historicalContext: {
        summary:
          "On the second day of the ninth lunar month of 1506, the Annals record Jungjong's enthronement and Yeonsangun's transfer to Gyodong.",
      },
    },
    {
      id: "the-straight-brush",
      title: "The Straight Brush",
      routes: ["historical", "drama"],
      historicalContext: {
        summary:
          "In 1507, the Annals record appointments to compile Yeonsangun's daily record and a later order opening the history office.",
      },
    },
    {
      id: "at-the-historians-table",
      title: "An Order to Attend",
      routes: ["historical", "drama"],
      historicalContext: {
        summary:
          "In 1508, the Annals record an order for historians to attend banquets given to Royal Lectures officials.",
      },
    },
    {
      id: "the-weight-of-the-brush",
      title: "The Weight of the Brush",
      routes: ["historical", "drama"],
      historicalContext: {
        summary:
          "In 1514, the Annals record an order to select historians of talent and character.",
      },
    },
  ];
  const progressContext = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  await progressContext.addInitScript(() => {
    localStorage.setItem(
      "joseon-game-chapter-sessions",
      JSON.stringify({
        "A Line in the Annals::historical": "saved-in-progress",
        "A Question in the Hall::historical": "saved-partial",
      }),
    );
    localStorage.setItem(
      "joseon-game-completed-journeys",
      JSON.stringify({
        "A Question in the Hall::historical": true,
        "The Day Was Kept::historical": true,
        "The Day Was Kept::drama": true,
      }),
    );
  });
  const progressPage = await progressContext.newPage();
  await progressPage.route("**/api/episodes", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(chapterOptions),
    }),
  );
  await progressPage.goto(appUrl, { waitUntil: "networkidle" });
  const progressFilter = progressPage.getByRole("combobox", {
    name: "Chapter progress",
  });
  const progressChoices = progressPage.locator(".chapter-choice");
  await progressFilter.selectOption("completed");
  assert.equal(
    await progressChoices.count(),
    1,
    "The completed filter must only show chapters with every route ending recorded.",
  );
  assert.equal(
    await progressChoices.first().getAttribute("data-episode-id"),
    "the-day-was-kept",
  );
  await progressPage
    .getByText(/progress filters do not change your selection/)
    .waitFor();
  await progressFilter.selectOption("in-progress");
  assert.equal(
    await progressChoices.count(),
    2,
    "Saved journeys and chapters with one of several endings must remain in progress until every route is complete.",
  );
  await progressFilter.selectOption("not-started");
  assert.equal(
    await progressChoices.count(),
    7,
    "The not-started filter must exclude saved and partially completed chapters.",
  );
  await progressPage
    .getByRole("searchbox", { name: "Find a chapter" })
    .fill("1503");
  assert.equal(
    await progressChoices.count(),
    1,
    "Chapter search must combine with progress filtering instead of resetting it.",
  );
  assert.equal(
    await progressChoices.first().getAttribute("data-episode-id"),
    "ten-matters-before-the-throne",
  );
  assert.ok(
    await progressPage.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    "Search and progress filters must fit a narrow phone viewport.",
  );
  await progressContext.close();
  console.log(
    "PASS: the chapter archive filters not-started, in-progress, and fully completed chapters, combines with search, and fits a narrow phone.",
  );

  await chapterPage.route("**/api/episodes", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(chapterOptions),
    }),
  );
  let requestedChapter;
  await chapterPage.route("**/api/sessions", async (route) => {
    requestedChapter = route.request().postDataJSON();
    await route.continue();
  });
  await chapterPage.goto(appUrl, { waitUntil: "networkidle" });
  const chapterChoices = chapterPage.locator(".chapter-choice");
  assert.equal(
    await chapterChoices.count(),
    10,
    "Every available episode must appear as an explicit chapter choice.",
  );
  const chapterPageViewport = chapterPage.viewportSize();
  await chapterPage.setViewportSize({ width: 1024, height: 704 });
  const shortTitleLayout = await chapterPage.evaluate(() => {
    const shell = document.querySelector(".game-shell.is-title");
    const title = document.querySelector("#game-title");
    const picker = document.querySelector(".chapter-picker");
    if (!shell || !title || !picker) return null;
    return {
      shellOverflowY: getComputedStyle(shell).overflowY,
      titleTop: title.getBoundingClientRect().top,
      pickerClientHeight: picker.clientHeight,
      pickerScrollHeight: picker.scrollHeight,
    };
  });
  assert.ok(
    shortTitleLayout &&
      shortTitleLayout.shellOverflowY === "auto" &&
      shortTitleLayout.titleTop >= 0 &&
      shortTitleLayout.pickerScrollHeight <=
        shortTitleLayout.pickerClientHeight + 1,
    "At short desktop heights the title remains visible and the chapter picker does not create a second clipped scroll area.",
  );
  const navigationJump = chapterPage.getByRole("link", {
    name: "Go to route and begin",
  });
  assert.equal(
    await navigationJump.isVisible(),
    true,
    "Short-window title screens must offer a direct route-and-begin link.",
  );
  await navigationJump.click();
  assert.equal(
    await chapterPage.evaluate(() => location.hash),
    "#route-selection",
    "The navigation link must move directly to the route and start controls.",
  );
  await chapterPage.evaluate(() => {
    history.replaceState(null, "", location.pathname);
    window.scrollTo(0, 0);
  });
  if (chapterPageViewport)
    await chapterPage.setViewportSize(chapterPageViewport);
  const chapterSearch = chapterPage.getByRole("searchbox", {
    name: "Find a chapter",
  });
  await chapterSearch.fill("1514");
  assert.equal(
    await chapterChoices.count(),
    1,
    "Chapter search must include years from the historical summary.",
  );
  assert.match(
    await chapterChoices.first().innerText(),
    /10\s*The Weight of the Brush/,
    "A year search must show its matching chapter with the original campaign number.",
  );
  assert.equal(
    await chapterPage.locator(".chapter-search [role='status']").innerText(),
    "1 of 10 chapters shown",
    "The live search status must announce the number of matching chapters.",
  );
  assert.match(
    await chapterPage.locator(".chapter-search-selection").innerText(),
    /Selected chapter remains A fictional court encounter/,
    "Filtering must make clear that search results do not silently change the chosen chapter.",
  );
  await chapterSearch.fill("National Institute of Korean History");
  assert.equal(
    await chapterChoices.count(),
    1,
    "Chapter search must include the publisher of a cited historical source.",
  );
  assert.equal(
    await chapterChoices.first().getAttribute("data-episode-id"),
    "technical",
    "Source searches must return the chapter that cites the source.",
  );
  assert.match(
    await chapterChoices.first().innerText(),
    /Source match: Veritable Records of the Joseon Dynasty/,
    "Source searches must identify the citation that matched.",
  );
  const chapterViewport = chapterPage.viewportSize();
  await chapterPage.setViewportSize({ width: 280, height: 480 });
  assert.ok(
    await chapterSearch.evaluate(
      (input) =>
        input.getBoundingClientRect().right <= window.innerWidth + 1 &&
        document.documentElement.scrollWidth <= window.innerWidth,
    ),
    "The chapter search control must fit a 280-pixel-wide phone.",
  );
  if (chapterViewport) await chapterPage.setViewportSize(chapterViewport);
  await chapterSearch.fill("no matching chapter");
  assert.equal(
    await chapterChoices.count(),
    0,
    "A search with no matches must hide chapter choices without hiding the empty state.",
  );
  await chapterPage
    .getByText(
      "No chapters match these filters. Try another search or progress setting.",
    )
    .waitFor();
  await chapterPage
    .getByRole("button", { name: "Clear chapter search" })
    .click();
  assert.equal(
    await chapterChoices.count(),
    10,
    "Clearing chapter search must restore the complete campaign list.",
  );
  const campaignProgress = chapterPage.getByRole("progressbar", {
    name: "Campaign journeys completed",
  });
  assert.equal(
    await campaignProgress.getAttribute("max"),
    "20",
    "Campaign progress must cover both authored routes in every public chapter.",
  );
  assert.equal(
    await chapterChoices.nth(0).getAttribute("aria-pressed"),
    "true",
    "The first available chapter must have an announced default selection.",
  );
  assert.match(
    await chapterChoices.nth(0).innerText(),
    /A fictional court encounter/,
    "The title screen must show the authored title for the first available chapter.",
  );
  const chapterMark = chapterPage.locator(".chapter-mark");
  assert.equal(
    await chapterMark.locator(".hud-caption").innerText(),
    "CHAPTER SELECT",
    "The title screen HUD must identify itself as chapter selection.",
  );
  assert.equal(
    await chapterMark.locator("strong").innerText(),
    "A fictional court encounter",
    "The title HUD must not name a different chapter than the selected one.",
  );
  assert.match(
    await chapterChoices.nth(1).innerText(),
    /A Line in the Annals/,
    "The title screen must show the authored title for every available chapter.",
  );
  assert.match(
    await chapterChoices.nth(2).innerText(),
    /A Question in the Hall/,
    "The title screen must include the sourced third chapter.",
  );
  assert.match(
    await chapterChoices.nth(3).innerText(),
    /Five Hundred for the Hall/,
    "The title screen must include the sourced fourth chapter.",
  );
  assert.match(
    await chapterChoices.nth(4).innerText(),
    /Ten Matters Before the Throne/,
    "The title screen must include the sourced 1503 memorial between the 1502 and 1506 chapters.",
  );
  assert.match(
    await chapterChoices.nth(5).innerText(),
    /The Day Was Kept/,
    "The title screen must include the sourced 1505 chapter before the 1506 conclusion.",
  );
  assert.match(
    await chapterChoices.nth(6).innerText(),
    /The Last Entry/,
    "The title screen must include the sourced 1506 chapter.",
  );
  assert.match(
    await chapterChoices.nth(7).innerText(),
    /The Straight Brush/,
    "The title screen must include the sourced 1507 follow-up.",
  );
  await chapterChoices.nth(7).click();
  assert.equal(
    await chapterChoices.nth(7).getAttribute("aria-pressed"),
    "true",
    "The final chapter must remain selectable after scrolling the phone-sized picker.",
  );
  assert.equal(
    await chapterMark.locator("strong").innerText(),
    "The Straight Brush",
    "Selecting the final phone-picker item must update the chapter HUD.",
  );
  const finalPhoneChoice = await chapterChoices.nth(7).evaluate((choice) => {
    const choiceBounds = choice.getBoundingClientRect();
    const picker = choice.closest(".chapter-picker");
    const pickerBounds = picker.getBoundingClientRect();
    return {
      visible:
        choiceBounds.top >= pickerBounds.top - 1 &&
        choiceBounds.bottom <= pickerBounds.bottom + 1,
      choice: { top: choiceBounds.top, bottom: choiceBounds.bottom },
      picker: {
        top: pickerBounds.top,
        bottom: pickerBounds.bottom,
        scrollTop: picker.scrollTop,
        clientHeight: picker.clientHeight,
        scrollHeight: picker.scrollHeight,
      },
    };
  });
  assert.ok(
    finalPhoneChoice.visible,
    `Selecting the last chapter must scroll it fully into view inside the phone-sized picker: ${JSON.stringify(finalPhoneChoice)}`,
  );
  assert.equal(
    await chapterPage.locator(".route-choice").evaluateAll((buttons) =>
      buttons.every((button) => {
        const bounds = button.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      }),
    ),
    true,
    "Scrolling to the last chapter must not hide either route choice on a short phone screen.",
  );
  assert.equal(
    await chapterPage
      .getByRole("button", { name: "Begin journey" })
      .evaluate((button) => {
        const bounds = button.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      }),
    true,
    "Scrolling to the last chapter must leave Begin visible on a short phone screen.",
  );
  assert.equal(
    await chapterPage.locator(".chapter-summary").isVisible(),
    false,
    "The optional chapter summary must give the primary action room on a short phone screen.",
  );
  assert.equal(
    await chapterPage.locator(".chapter-content-note").count(),
    0,
    "Chapters without a content note must not show an empty warning.",
  );
  await chapterChoices.nth(1).click();
  assert.equal(
    await chapterChoices.nth(1).getAttribute("aria-pressed"),
    "true",
    "Selecting a chapter must update the announced selection.",
  );
  assert.equal(
    await chapterMark.locator(".hud-caption").innerText(),
    "CHAPTER SELECT",
  );
  assert.equal(
    await chapterMark.locator("strong").innerText(),
    "A Line in the Annals",
    "Changing chapters must update the title HUD label as well as the picker.",
  );
  const chapterBegin = chapterPage.getByRole("button", {
    name: "Begin journey",
  });
  assert.ok(
    await chapterBegin.evaluate((button) => {
      const bounds = button.getBoundingClientRect();
      return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
    }),
    "The primary action must be fully visible on a short phone screen.",
  );
  await chapterBegin.scrollIntoViewIfNeeded();
  assert.ok(
    await chapterPage.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    "The chapter picker must not introduce horizontal overflow on a narrow phone.",
  );
  await chapterChoices.nth(2).click();
  await chapterPage.evaluate(() => window.scrollTo(0, 0));
  const contentNote = chapterPage.locator(".chapter-content-note");
  assert.equal(
    await contentNote.isVisible(),
    true,
    "A sensitive chapter must show its content note before play.",
  );
  assert.match(
    await contentNote.innerText(),
    /death sentence and suicide/i,
    "The pre-play notice must describe the chapter's sensitive subject.",
  );
  assert.equal(
    await chapterPage.locator(".route-choice").count(),
    2,
    "Both story routes must remain selectable beneath the warning.",
  );
  assert.ok(
    await chapterBegin.evaluate((button) => {
      const bounds = button.getBoundingClientRect();
      return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
    }),
    "The content note must not push Begin below the fold on a short phone.",
  );
  assert.ok(
    await chapterPage.locator(".route-choice").evaluateAll((buttons) =>
      buttons.every((button) => {
        const bounds = button.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      }),
    ),
    "Both route labels must remain visible beside the sensitive content note on a short phone.",
  );
  await chapterBegin.click();
  await chapterPage.locator(".dialogue-scene").waitFor();
  assert.equal(
    requestedChapter.episodeId,
    "a-question-in-the-hall",
    "Beginning a journey must send the selected chapter to the game API.",
  );
  assert.equal(
    await chapterMark.locator(".hud-caption").innerText(),
    "CHAPTER 03",
    "Starting a chapter must show its sequence number in the game HUD.",
  );
  assert.equal(
    await chapterMark.locator("strong").innerText(),
    "A Question in the Hall",
    "Starting a chapter must retain its title in the game HUD.",
  );
  await chapterContext.close();
  const previewContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const previewPage = await previewContext.newPage();
  await previewPage.route("**/api/episodes", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(chapterOptions),
    }),
  );
  await previewPage.goto(appUrl, { waitUntil: "networkidle" });
  assert.match(
    await previewPage.locator(".chapter-summary").innerText(),
    /A test episode with a useful chapter preview/,
    "A taller phone must show the selected chapter's premise before play.",
  );
  await previewPage
    .getByRole("button", { name: "A Line in the Annals" })
    .click();
  assert.match(
    await previewPage.locator(".chapter-summary").innerText(),
    /bounds of a royal history/,
    "Changing chapters must update the selected premise with its title.",
  );
  await previewContext.close();
  const desktopChapterContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const desktopChapterPage = await desktopChapterContext.newPage();
  await desktopChapterPage.route("**/api/episodes", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(chapterOptions),
    }),
  );
  await desktopChapterPage.goto(appUrl, { waitUntil: "networkidle" });
  const desktopChapterBegin = desktopChapterPage.getByRole("button", {
    name: "Begin journey",
  });
  assert.ok(
    await desktopChapterBegin.evaluate((button) => {
      const bounds = button.getBoundingClientRect();
      return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
    }),
    "The primary action must be fully visible on a 1440×900 desktop screen.",
  );
  await desktopChapterContext.close();
  const authoredDesktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const authoredDesktopPage = await authoredDesktopContext.newPage();
  await authoredDesktopPage.goto(appUrl, { waitUntil: "networkidle" });
  const authoredEpisodeCount = await fetch(new URL("/api/episodes", appUrl))
    .then((response) => response.json())
    .then((episodes) => episodes.length);
  assert.equal(
    await authoredDesktopPage.locator(".chapter-choice").count(),
    authoredEpisodeCount,
    "The desktop title screen must show the authored public chapters.",
  );
  await authoredDesktopPage
    .getByRole("button", { name: "The Last Entry" })
    .click();
  await authoredDesktopPage
    .locator(".chapter-summary")
    .getByText(/second day of the ninth lunar month of 1506/i)
    .waitFor();
  assert.ok(
    await authoredDesktopPage
      .getByRole("button", { name: "Begin journey" })
      .evaluate((button) => {
        const bounds = button.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      }),
    "The primary action must fit beside the real first chapter's summary and route guidance on desktop.",
  );
  assert.ok(
    await authoredDesktopPage.locator(".route-choice").evaluateAll((buttons) =>
      buttons.every((button) => {
        const bounds = button.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      }),
    ),
    "Both route explanations must remain visible on the real desktop title screen.",
  );
  await authoredDesktopContext.close();
  console.log(
    "PASS: phone and desktop chapter pickers keep the primary action visible; the phone flow exposes every episode, updates selection and starts the selected chapter without horizontal overflow.",
  );

  const stationContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const stationPage = await stationContext.newPage();
  await stationPage.goto(appUrl, { waitUntil: "networkidle" });
  const stationEpisode = stationPage.locator(
    '[data-episode-id="the-road-of-appeals"]',
  );
  await stationEpisode.click();
  assert.equal(
    await stationPage.locator(".chapter-mark strong").innerText(),
    "The Road of Appeals",
    "The September 1521 chapter must be selectable from the live episode catalogue.",
  );
  await stationPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const stationSources = stationPage.getByRole("dialog", {
    name: "History and sources",
  });
  await stationSources.waitFor();
  assert.equal(
    await stationSources
      .locator('a[href="https://sillok.history.go.kr/id/kka_11609021_003"]')
      .count(),
    1,
    "The relay-station episode must expose its September 1521 primary source.",
  );
  assert.match(
    await stationSources.innerText(),
    /the entry records no approval or implementation/i,
    "The source note must separate the requested relief from a recorded decision.",
  );
  await stationSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await stationPage.getByRole("button", { name: "Begin journey" }).click();
  await stationPage.locator(".dialogue-scene").waitFor();
  const stationInput = stationPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const [phrase, step] of [
    [
      "name an yun deok as the official reporting the stations condition",
      "the report's attribution",
    ],
    [
      "record a request to remit the station clerks field tax",
      "the requested tax relief",
    ],
    [
      "label both as precedents cited by an yun deok in support of relief",
      "the cited precedents",
    ],
    [
      "close with an instruction to consult leaving the outcome unrecorded",
      "the consultation instruction",
    ],
  ]) {
    const previousLines = await stationPage.locator(".chat-line").count();
    await stationInput.fill(phrase);
    await stationInput.press("Enter");
    await stationPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
    assert.ok(
      await stationPage.locator(".chat-line.from-character").last().innerText(),
      `The playable relay-station chapter must return a character response after recording ${step}.`,
    );
  }
  assert.equal(
    await stationPage
      .locator(".dialogue-scene")
      .evaluate((scene) => scene.classList.contains("is-ending")),
    true,
    "The historical route through the relay-station chapter must reach its authored ending.",
  );
  assert.match(
    await stationPage.locator(".dialogue-scene").innerText(),
    /does not claim that the requested tax relief or transport measures were approved/i,
    "The ending must not invent an outcome absent from the cited entry.",
  );
  await stationContext.close();
  console.log(
    "PASS: the September 1521 relay-station chapter is selectable, exposes its primary source and completes its historical route without inventing an approval.",
  );

  const docketContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const docketPage = await docketContext.newPage();
  const docketErrors = [];
  docketPage.on("pageerror", (error) => docketErrors.push(error.message));
  await docketPage.goto(appUrl, { waitUntil: "networkidle" });
  const docketEpisode = docketPage.locator(
    '[data-episode-id="two-questions-before-court"]',
  );
  await docketEpisode.click();
  assert.equal(
    await docketPage.locator(".chapter-mark strong").innerText(),
    "Two Questions Before Court",
    "The follow-up docket must be selectable from the live catalogue.",
  );
  await docketPage.getByRole("button", { name: "History and sources" }).click();
  const docketSources = docketPage.getByRole("dialog", {
    name: "History and sources",
  });
  await docketSources.waitFor();
  assert.equal(
    await docketSources
      .locator('a[href="https://sillok.history.go.kr/id/wka_11609027_002"]')
      .count(),
    1,
    "The docket must expose the exact 27 September primary source.",
  );
  assert.match(
    await docketSources.innerText(),
    /two separate deliberations/i,
    "The source note must distinguish the road discussion from the rank dispute.",
  );
  await docketSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await docketPage.getByRole("button", { name: "Begin journey" }).click();
  await docketPage.locator(".dialogue-scene").waitFor();
  const docketInput = docketPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  assert.equal(
    await docketPage.locator(".dialogue-scene .game-choice").count(),
    0,
    "The player must compose every story reply as free text.",
  );
  const firstChoiceSubmission = docketPage.waitForRequest(
    (request) =>
      request.url().includes("/turns") && request.method() === "POST",
  );
  const firstResponseLines = await docketPage.locator(".chat-line").count();
  await docketInput.fill("I will keep the matters distinct");
  await docketInput.press("Enter");
  const firstChoicePayload = (await firstChoiceSubmission).postDataJSON();
  assert.equal(
    firstChoicePayload.text,
    "I will keep the matters distinct",
    "The API must receive the player's own typed words.",
  );
  assert.equal(
    firstChoicePayload.choiceId,
    undefined,
    "The dialogue UI must not submit a preselected choice id.",
  );
  await docketPage.waitForFunction(
    (count) => document.querySelectorAll(".chat-line").length >= count + 2,
    firstResponseLines,
  );
  assert.equal(
    await docketPage.locator(".chat-line.from-player p").last().innerText(),
    "I will keep the matters distinct",
    "The transcript must show the player's typed message.",
  );
  for (const [phrase, step] of [
    [
      "list the remitted station tax and assigned packhorses as measures already in place",
      "the distinction between prior relief and new orders",
    ],
    [
      "record the proposed limits and the refusal to transfer horses from other provinces",
      "the ministers' horse-allocation advice",
    ],
    [
      "record the ministers concern and the king reason for following yi gyemaeng",
      "the separate rank deliberation",
    ],
    [
      "close with the reported road measures and the separate rank decision",
      "the two recorded outcomes",
    ],
  ]) {
    const previousLines = await docketPage.locator(".chat-line").count();
    await docketInput.fill(phrase);
    await docketInput.press("Enter");
    await docketPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
    assert.ok(
      await docketPage.locator(".chat-line.from-character").last().innerText(),
      `The September docket must answer after recording ${step}.`,
    );
  }
  assert.equal(
    await docketPage
      .locator(".dialogue-scene")
      .evaluate((scene) => scene.classList.contains("is-ending")),
    true,
    "The historical docket route must reach its authored ending.",
  );
  const docketEnding = await docketPage.locator(".dialogue-scene").innerText();
  assert.match(
    docketEnding,
    /no transfer of horses from other provinces/i,
    "The ending must retain the ministers' limit on interprovincial horse transfers.",
  );
  assert.match(
    docketEnding,
    /on the separate question of An Dang/i,
    "The ending must keep the rank decision separate from the road measures.",
  );
  assert.deepEqual(
    docketErrors,
    [],
    "The September docket flow must not raise browser errors.",
  );
  await docketContext.close();
  console.log(
    "PASS: the September 1521 follow-up docket links its primary source and completes a mobile historical route while preserving the separate road and rank decisions.",
  );

  const accusationContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const accusationPage = await accusationContext.newPage();
  const accusationErrors = [];
  accusationPage.on("pageerror", (error) =>
    accusationErrors.push(error.message),
  );
  await accusationPage.goto(appUrl, { waitUntil: "networkidle" });
  await accusationPage
    .locator('[data-episode-id="the-names-under-accusation"]')
    .click();
  assert.equal(
    await accusationPage.locator(".chapter-mark strong").innerText(),
    "The Names Under Accusation",
    "The October investigation chapter must be selectable from the live catalogue.",
  );
  assert.match(
    await accusationPage.locator(".chapter-content-note").innerText(),
    /coercive questioning including beatings, executions and punishment of relatives/i,
    "The chapter must disclose its sensitive material before play.",
  );
  await accusationPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const accusationSources = accusationPage.getByRole("dialog", {
    name: "History and sources",
  });
  await accusationSources.waitFor();
  for (const id of [
    "kka_11610011_002",
    "kka_11610016_001",
    "kka_11610016_005",
    "kka_11610017_008",
    "kka_11610027_002",
  ]) {
    assert.equal(
      await accusationSources
        .locator(`a[href="https://sillok.history.go.kr/id/${id}"]`)
        .count(),
      1,
      `The chapter must expose the exact Annals article ${id}.`,
    );
  }
  await accusationSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await accusationPage.getByRole("button", { name: "Begin journey" }).click();
  await accusationPage.locator(".dialogue-scene").waitFor();
  const accusationInput = accusationPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "mark this as an accusation",
    "label it testimony under coercive questioning",
    "record the executions and family punishment",
    "attribute the question to jungjong",
  ]) {
    const previousLines = await accusationPage.locator(".chat-line").count();
    await accusationInput.fill(phrase);
    await accusationInput.press("Enter");
    await accusationPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.equal(
    await accusationPage
      .locator(".dialogue-scene")
      .evaluate((scene) => scene.classList.contains("is-ending")),
    true,
    "The historical route must reach its authored ending.",
  );
  assert.match(
    await accusationPage.locator(".dialogue-scene").innerText(),
    /do not independently establish the alleged plot/i,
    "The ending must keep the accusation distinct from independently verified fact.",
  );
  assert.deepEqual(
    accusationErrors,
    [],
    "The chapter's mobile route must not raise browser errors.",
  );
  await accusationContext.close();
  console.log(
    "PASS: The Names Under Accusation discloses its content note, links five exact Annals articles and completes its attributed historical route on a phone.",
  );

  const namedHearingsContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const namedHearingsPage = await namedHearingsContext.newPage();
  const namedHearingsErrors = [];
  namedHearingsPage.on("pageerror", (error) =>
    namedHearingsErrors.push(error.message),
  );
  await namedHearingsPage.goto(appUrl, { waitUntil: "networkidle" });
  await namedHearingsPage
    .locator('[data-episode-id="who-is-named-who-is-heard"]')
    .click();
  assert.equal(
    await namedHearingsPage.locator(".chapter-mark strong").innerText(),
    "Who Is Named, Who Is Heard",
    "The 1 November proceedings chapter must be in the live catalogue.",
  );
  await namedHearingsPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const namedHearingsSources = namedHearingsPage.getByRole("dialog", {
    name: "History and sources",
  });
  await namedHearingsSources.waitFor();
  assert.equal(
    await namedHearingsSources
      .locator('a[href="https://sillok.history.go.kr/id/kka_11611001_002"]')
      .count(),
    1,
    "The proceedings chapter must link its exact primary source.",
  );
  await namedHearingsSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await namedHearingsPage
    .getByRole("button", { name: "Begin journey" })
    .click();
  await namedHearingsPage.locator(".dialogue-scene").waitFor();
  const namedHearingsInput = namedHearingsPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "give the two reports separate headings",
    "do not infer guilt from a name",
    "keep the allegation conditional",
  ]) {
    const previousLines = await namedHearingsPage.locator(".chat-line").count();
    await namedHearingsInput.fill(phrase);
    await namedHearingsInput.press("Enter");
    await namedHearingsPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.equal(
    await namedHearingsPage
      .locator(".dialogue-scene")
      .evaluate((scene) => scene.classList.contains("is-ending")),
    true,
    "The historical route must reach its ending.",
  );
  assert.match(
    await namedHearingsPage.locator(".dialogue-scene").innerText(),
    /not independent proof of guilt in either case/i,
    "The ending must not present the reports as independently proved.",
  );
  assert.deepEqual(
    namedHearingsErrors,
    [],
    "The mobile chapter flow must not raise browser errors.",
  );
  await namedHearingsContext.close();
  console.log(
    "PASS: Who Is Named, Who Is Heard links its primary source and completes a mobile historical route that keeps two proceedings separate.",
  );

  const dayAndNightContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const dayAndNightPage = await dayAndNightContext.newPage();
  const dayAndNightErrors = [];
  dayAndNightPage.on("pageerror", (error) =>
    dayAndNightErrors.push(error.message),
  );
  await dayAndNightPage.goto(appUrl, { waitUntil: "networkidle" });
  await dayAndNightPage
    .locator('[data-episode-id="the-day-and-the-night"]')
    .click();
  assert.equal(
    await dayAndNightPage.locator(".chapter-mark strong").innerText(),
    "The Day and the Night",
    "The 11 November chapter must be selectable from the live catalogue.",
  );
  assert.match(
    await dayAndNightPage.locator(".chapter-content-note").innerText(),
    /historical gendered expectations/i,
    "The chapter must frame the gendered historical advice before play.",
  );
  await dayAndNightPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const dayAndNightSources = dayAndNightPage.getByRole("dialog", {
    name: "History and sources",
  });
  await dayAndNightSources.waitFor();
  for (const id of ["kka_11611011_001", "kka_11611011_003"]) {
    assert.equal(
      await dayAndNightSources
        .locator(`a[href="https://sillok.history.go.kr/id/${id}"]`)
        .count(),
      1,
      `The chapter must expose the exact Annals article ${id}.`,
    );
  }
  await dayAndNightSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await dayAndNightPage.getByRole("button", { name: "Begin journey" }).click();
  await dayAndNightPage.locator(".dialogue-scene").waitFor();
  const dayAndNightInput = dayAndNightPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "do not speak for the princess",
    "do not link the earthquake and instruction",
  ]) {
    const previousLines = await dayAndNightPage.locator(".chat-line").count();
    await dayAndNightInput.fill(phrase);
    await dayAndNightInput.press("Enter");
    await dayAndNightPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.equal(
    await dayAndNightPage
      .locator(".dialogue-scene")
      .evaluate((scene) => scene.classList.contains("is-ending")),
    true,
    "The historical route must reach its authored ending.",
  );
  assert.match(
    await dayAndNightPage.locator(".dialogue-scene").innerText(),
    /do not say the advice reached the princess or connect the earthquake/i,
    "The ending must keep the two records and their limits distinct.",
  );
  assert.deepEqual(
    dayAndNightErrors,
    [],
    "The mobile chapter flow must not raise browser errors.",
  );
  await dayAndNightContext.close();
  console.log(
    "PASS: The Day and the Night discloses its contextual note, links both exact Annals entries and completes a mobile route without connecting the records.",
  );

  const tabletHouseContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const tabletHousePage = await tabletHouseContext.newPage();
  const tabletHouseErrors = [];
  tabletHousePage.on("pageerror", (error) =>
    tabletHouseErrors.push(error.message),
  );
  await tabletHousePage.goto(appUrl, { waitUntil: "networkidle" });
  await tabletHousePage
    .locator('[data-episode-id="a-house-for-the-tablet"]')
    .click();
  assert.equal(
    await tabletHousePage.locator(".chapter-mark strong").innerText(),
    "A House for the Tablet",
    "The 15 November chapter must be selectable from the live catalogue.",
  );
  assert.match(
    await tabletHousePage.locator(".chapter-content-note").innerText(),
    /official wording is presented as the Annals' wording/i,
    "The chapter must frame the Annals' official label before play.",
  );
  await tabletHousePage
    .getByRole("button", { name: "History and sources" })
    .click();
  const tabletHouseSources = tabletHousePage.getByRole("dialog", {
    name: "History and sources",
  });
  await tabletHouseSources.waitFor();
  assert.equal(
    await tabletHouseSources
      .locator('a[href="https://sillok.history.go.kr/id/kka_11611015_001"]')
      .count(),
    1,
    "The chapter must expose its exact Annals article.",
  );
  await tabletHouseSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await tabletHousePage.getByRole("button", { name: "Begin journey" }).click();
  await tabletHousePage.locator(".dialogue-scene").waitFor();
  const tabletHouseInput = tabletHousePage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "attribute the report to jungjong",
    "label this as an order",
  ]) {
    const previousLines = await tabletHousePage.locator(".chat-line").count();
    await tabletHouseInput.fill(phrase);
    await tabletHouseInput.press("Enter");
    await tabletHousePage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await tabletHousePage.locator(".dialogue-scene").innerText(),
    /not confirmation that the transfer occurred/i,
    "The ending must preserve the difference between an order and its completion.",
  );
  assert.deepEqual(
    tabletHouseErrors,
    [],
    "The mobile chapter flow must not raise browser errors.",
  );
  await tabletHouseContext.close();
  console.log(
    "PASS: A House for the Tablet discloses its source, links the exact Annals article and completes a mobile route without claiming the order was carried out.",
  );

  const examinationContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const examinationPage = await examinationContext.newPage();
  const examinationErrors = [];
  examinationPage.on("pageerror", (error) =>
    examinationErrors.push(error.message),
  );
  await examinationPage.goto(appUrl, { waitUntil: "networkidle" });
  await examinationPage
    .locator('[data-episode-id="an-examination-before-year-end"]')
    .click();
  assert.equal(
    await examinationPage.locator(".chapter-mark strong").innerText(),
    "An Examination Before Year-End",
    "The December examination chapter must be selectable from the live catalogue.",
  );
  await examinationPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const examinationSources = examinationPage.getByRole("dialog", {
    name: "History and sources",
  });
  await examinationSources.waitFor();
  assert.equal(
    await examinationSources
      .locator('a[href="https://sillok.history.go.kr/id/wka_11612012_001"]')
      .count(),
    1,
    "The chapter must expose the exact Annals article.",
  );
  await examinationSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await examinationPage.getByRole("button", { name: "Begin journey" }).click();
  await examinationPage.locator(".dialogue-scene").waitFor();
  const examinationInput = examinationPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "keep the original principle visible",
    "separate the examination and appointment",
  ]) {
    const previousLines = await examinationPage.locator(".chat-line").count();
    await examinationInput.fill(phrase);
    await examinationInput.press("Enter");
    await examinationPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await examinationPage.locator(".dialogue-scene").innerText(),
    /does not say how a later examination proceeded/i,
    "The ending must stay within the decision recorded in the source.",
  );
  assert.deepEqual(
    examinationErrors,
    [],
    "The mobile chapter flow must not raise browser errors.",
  );
  await examinationContext.close();
  console.log(
    "PASS: An Examination Before Year-End links its primary Annals entry and completes a mobile route while keeping the exam rule and personnel request distinct.",
  );

  const envoyPoemContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const envoyPoemPage = await envoyPoemContext.newPage();
  const envoyPoemErrors = [];
  envoyPoemPage.on("pageerror", (error) => envoyPoemErrors.push(error.message));
  await envoyPoemPage.goto(appUrl, { waitUntil: "networkidle" });
  await envoyPoemPage
    .locator('[data-episode-id="a-poem-before-the-envoys-departure"]')
    .click();
  assert.equal(
    await envoyPoemPage.locator(".chapter-mark strong").innerText(),
    "A Poem Before the Envoy's Departure",
    "The 11 December envoy chapter must be selectable from the live catalogue.",
  );
  await envoyPoemPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const envoyPoemSources = envoyPoemPage.getByRole("dialog", {
    name: "History and sources",
  });
  await envoyPoemSources.waitFor();
  assert.equal(
    await envoyPoemSources
      .locator('a[href="https://sillok.history.go.kr/id/kka_11612011_001"]')
      .count(),
    1,
    "The chapter must expose the exact Annals article.",
  );
  await envoyPoemSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await envoyPoemPage.getByRole("button", { name: "Begin journey" }).click();
  await envoyPoemPage.locator(".dialogue-scene").waitFor();
  const envoyPoemInput = envoyPoemPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "separate the request and feast",
    "do not treat compliments as proof of feeling",
  ]) {
    const previousLines = await envoyPoemPage.locator(".chat-line").count();
    await envoyPoemInput.fill(phrase);
    await envoyPoemInput.press("Enter");
    await envoyPoemPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await envoyPoemPage.locator(".dialogue-scene").innerText(),
    /not an independent measure of what either court privately felt/i,
    "The ending must preserve attribution for diplomatic praise.",
  );
  assert.deepEqual(
    envoyPoemErrors,
    [],
    "The mobile chapter flow must not raise browser errors.",
  );
  await envoyPoemContext.close();
  console.log(
    "PASS: A Poem Before the Envoy's Departure links its primary Annals entry and completes a mobile route while attributing the diplomatic language.",
  );

  const repeatedPetitionContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const repeatedPetitionPage = await repeatedPetitionContext.newPage();
  const repeatedPetitionErrors = [];
  repeatedPetitionPage.on("pageerror", (error) =>
    repeatedPetitionErrors.push(error.message),
  );
  await repeatedPetitionPage.goto(appUrl, { waitUntil: "networkidle" });
  await repeatedPetitionPage
    .locator('[data-episode-id="a-petition-entered-again"]')
    .click();
  assert.equal(
    await repeatedPetitionPage.locator(".chapter-mark strong").innerText(),
    "A Petition Entered Again",
    "The 12-13 December chapter must be selectable from the live catalogue.",
  );
  await repeatedPetitionPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const repeatedPetitionSources = repeatedPetitionPage.getByRole("dialog", {
    name: "History and sources",
  });
  await repeatedPetitionSources.waitFor();
  for (const url of [
    "https://sillok.history.go.kr/id/kka_11612012_003",
    "https://sillok.history.go.kr/id/kka_11612013_002",
  ]) {
    assert.equal(
      await repeatedPetitionSources.locator(`a[href="${url}"]`).count(),
      1,
      `The source panel must expose ${url}.`,
    );
  }
  await repeatedPetitionSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await repeatedPetitionPage
    .getByRole("button", { name: "Begin journey" })
    .click();
  await repeatedPetitionPage.locator(".dialogue-scene").waitFor();
  const repeatedPetitionInput = repeatedPetitionPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "do not invent charges",
    "do not treat refusal as proof of guilt",
  ]) {
    const previousLines = await repeatedPetitionPage
      .locator(".chat-line")
      .count();
    await repeatedPetitionInput.fill(phrase);
    await repeatedPetitionInput.press("Enter");
    await repeatedPetitionPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await repeatedPetitionPage.locator(".dialogue-scene").innerText(),
    /cannot turn either decision into a finding about guilt or innocence/i,
    "The ending must distinguish refusal from a verdict.",
  );
  assert.deepEqual(
    repeatedPetitionErrors,
    [],
    "The mobile chapter flow must not raise browser errors.",
  );
  await repeatedPetitionContext.close();
  console.log(
    "PASS: A Petition Entered Again links both consecutive Annals articles and completes a mobile route without inventing charges or conclusions.",
  );

  const winterContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const winterPage = await winterContext.newPage();
  const winterErrors = [];
  winterPage.on("pageerror", (error) => winterErrors.push(error.message));
  await winterPage.goto(appUrl, { waitUntil: "networkidle" });
  await winterPage.locator('[data-episode-id="a-winter-without-ice"]').click();
  assert.equal(
    await winterPage.locator(".chapter-mark strong").innerText(),
    "A Winter Without Ice",
    "The 14 December chapter must be selectable from the live catalogue.",
  );
  assert.match(
    await winterPage.locator(".chapter-content-note").innerText(),
    /not modern scientific evidence/i,
    "The chapter must distinguish the historical cosmology from modern science before play.",
  );
  await winterPage.getByRole("button", { name: "History and sources" }).click();
  const winterSources = winterPage.getByRole("dialog", {
    name: "History and sources",
  });
  await winterSources.waitFor();
  for (const url of [
    "https://sillok.history.go.kr/id/kka_11612014_001",
    "https://sillok.history.go.kr/id/kka_11612014_004",
  ]) {
    assert.equal(
      await winterSources.locator(`a[href="${url}"]`).count(),
      1,
      `The source panel must expose ${url}.`,
    );
  }
  await winterSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await winterPage.getByRole("button", { name: "Begin journey" }).click();
  await winterPage.locator(".dialogue-scene").waitFor();
  const winterInput = winterPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "do not present weather as proof of policy failure",
    "separate the court debate and provincial letter",
  ]) {
    const previousLines = await winterPage.locator(".chat-line").count();
    await winterInput.fill(phrase);
    await winterInput.press("Enter");
    await winterPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await winterPage.locator(".dialogue-scene").innerText(),
    /do not say what those inquiries later found/i,
    "The ending must stop at the recorded instructions.",
  );
  assert.deepEqual(
    winterErrors,
    [],
    "The mobile chapter flow must not raise browser errors.",
  );
  await winterContext.close();
  console.log(
    "PASS: A Winter Without Ice presents the cosmology content note, links both same-day Annals articles and completes a mobile route without claiming the inquiries' outcome.",
  );

  const measuredSilverContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const measuredSilverPage = await measuredSilverContext.newPage();
  const measuredSilverErrors = [];
  measuredSilverPage.on("pageerror", (error) =>
    measuredSilverErrors.push(error.message),
  );
  await measuredSilverPage.goto(appUrl, { waitUntil: "networkidle" });
  await measuredSilverPage
    .locator('[data-episode-id="the-silver-must-be-measured"]')
    .click();
  assert.equal(
    await measuredSilverPage.locator(".chapter-mark strong").innerText(),
    "The Silver Must Be Measured",
    "The 15 December chapter must be selectable from the live catalogue.",
  );
  assert.match(
    await measuredSilverPage.locator(".chapter-content-note").innerText(),
    /not evidence that court conduct caused the weather/i,
    "The pre-play note must attribute the political weather interpretation.",
  );
  await measuredSilverPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const measuredSilverSources = measuredSilverPage.getByRole("dialog", {
    name: "History and sources",
  });
  await measuredSilverSources.waitFor();
  assert.equal(
    await measuredSilverSources
      .locator('a[href="https://sillok.history.go.kr/id/kka_11612015_003"]')
      .count(),
    1,
    "The source panel must expose the primary 15 December Annals entry.",
  );
  await measuredSilverSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await measuredSilverPage
    .getByRole("button", { name: "Begin journey" })
    .click();
  await measuredSilverPage.locator(".dialogue-scene").waitFor();
  const measuredSilverInput = measuredSilverPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "separate the observation from the king's explanation",
    "do not claim a rule was adopted",
  ]) {
    const previousLines = await measuredSilverPage
      .locator(".chat-line")
      .count();
    await measuredSilverInput.fill(phrase);
    await measuredSilverInput.press("Enter");
    await measuredSilverPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await measuredSilverPage.locator(".dialogue-scene").innerText(),
    /records neither the final rule nor what the court later spent/i,
    "The ending must stop at the order and proposed discussion.",
  );
  assert.deepEqual(
    measuredSilverErrors,
    [],
    "The mobile chapter flow must not raise browser errors.",
  );
  await measuredSilverContext.close();
  console.log(
    "PASS: The Silver Must Be Measured attributes Jungjong's weather interpretation, links its primary Annals entry and completes the mobile route without inventing a final spending rule.",
  );

  const winterMemorialContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const winterMemorialPage = await winterMemorialContext.newPage();
  const winterMemorialErrors = [];
  winterMemorialPage.on("pageerror", (error) =>
    winterMemorialErrors.push(error.message),
  );
  await winterMemorialPage.goto(appUrl, { waitUntil: "networkidle" });
  await winterMemorialPage
    .locator('[data-episode-id="a-memorial-answers-the-winter"]')
    .click();
  assert.equal(
    await winterMemorialPage.locator(".chapter-mark strong").innerText(),
    "A Memorial Answers the Winter",
    "The 16 December chapter must be selectable from the live catalogue.",
  );
  assert.match(
    await winterMemorialPage.locator(".chapter-content-note").innerText(),
    /petitioners' claims and historical cosmology/i,
    "The chapter must disclose the memorial's status as argument before play.",
  );
  await winterMemorialPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const winterMemorialSources = winterMemorialPage.getByRole("dialog", {
    name: "History and sources",
  });
  await winterMemorialSources.waitFor();
  assert.equal(
    await winterMemorialSources
      .locator('a[href="https://sillok.history.go.kr/id/kka_11612016_003"]')
      .count(),
    1,
    "The source panel must expose the primary memorial entry.",
  );
  await winterMemorialSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await winterMemorialPage
    .getByRole("button", { name: "Begin journey" })
    .click();
  await winterMemorialPage.locator(".dialogue-scene").waitFor();
  const winterMemorialInput = winterMemorialPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "distinguish the observation and the petitioners explanation",
    "do not invent the king's response",
  ]) {
    const previousLines = await winterMemorialPage
      .locator(".chat-line")
      .count();
    await winterMemorialInput.fill(phrase);
    await winterMemorialInput.press("Enter");
    await winterMemorialPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await winterMemorialPage.locator(".dialogue-scene").innerText(),
    /neither independent findings on each charge nor a royal answer/i,
    "The ending must preserve the petition's voice and missing reply.",
  );
  assert.deepEqual(
    winterMemorialErrors,
    [],
    "The mobile chapter flow must not raise browser errors.",
  );
  await winterMemorialContext.close();
  console.log(
    "PASS: A Memorial Answers the Winter attributes the Royal Lecture Hall's claims, links its primary Annals article and completes the mobile route without inventing a royal reply.",
  );

  const earthquakeContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const earthquakePage = await earthquakeContext.newPage();
  const earthquakeErrors = [];
  earthquakePage.on("pageerror", (error) =>
    earthquakeErrors.push(error.message),
  );
  await earthquakePage.goto(appUrl, { waitUntil: "networkidle" });
  await earthquakePage
    .locator('[data-episode-id="the-earthquake-in-one-line"]')
    .click();
  assert.equal(
    await earthquakePage.locator(".chapter-mark strong").innerText(),
    "The Earthquake in One Line",
    "The 16 December earthquake entry must be selectable.",
  );
  assert.match(
    await earthquakePage.locator(".chapter-content-note").innerText(),
    /does not describe its effects/i,
    "The chapter must disclose the limits of its short source before play.",
  );
  await earthquakePage
    .getByRole("button", { name: "History and sources" })
    .click();
  const earthquakeSources = earthquakePage.getByRole("dialog", {
    name: "History and sources",
  });
  await earthquakeSources.waitFor();
  assert.equal(
    await earthquakeSources
      .locator('a[href="https://sillok.history.go.kr/id/kka_11612016_004"]')
      .count(),
    1,
    "The source panel must link the exact Haeju notice.",
  );
  await earthquakeSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await earthquakePage.getByRole("button", { name: "Begin journey" }).click();
  await earthquakePage.locator(".dialogue-scene").waitFor();
  const earthquakeInput = earthquakePage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "keep the place in the heading",
    "silence does not prove there was no damage",
  ]) {
    const previousLines = await earthquakePage.locator(".chat-line").count();
    await earthquakeInput.fill(phrase);
    await earthquakeInput.press("Enter");
    await earthquakePage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await earthquakePage.locator(".dialogue-scene").innerText(),
    /silence cannot tell us that there were no effects/i,
    "The ending must not turn missing detail into a claim of no impact.",
  );
  assert.deepEqual(
    earthquakeErrors,
    [],
    "The earthquake chapter's mobile flow must not raise browser errors.",
  );
  await earthquakeContext.close();
  console.log(
    "PASS: The Earthquake in One Line links the Haeju notice, preserves its missing detail and completes the mobile route without claiming no consequences.",
  );

  const envoyContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const envoyPage = await envoyContext.newPage();
  const envoyErrors = [];
  envoyPage.on("pageerror", (error) => envoyErrors.push(error.message));
  await envoyPage.goto(appUrl, { waitUntil: "networkidle" });
  await envoyPage.locator('[data-episode-id="before-the-next-envoy"]').click();
  assert.equal(
    await envoyPage.locator(".chapter-mark strong").innerText(),
    "Before the Next Envoy",
    "The December 1522 dispatch chapter must be selectable.",
  );
  assert.match(
    await envoyPage.locator(".chapter-content-note").innerText(),
    /does not name them or describe their individual experiences/i,
    "The chapter must disclose the source's limits before play.",
  );
  await envoyPage.getByRole("button", { name: "History and sources" }).click();
  const envoySources = envoyPage.getByRole("dialog", {
    name: "History and sources",
  });
  await envoySources.waitFor();
  assert.equal(
    await envoySources
      .locator('a[href="https://sillok.history.go.kr/id/kka_11712011_001"]')
      .count(),
    1,
    "The source panel must link the exact December 1522 article.",
  );
  await envoySources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await envoyPage.getByRole("button", { name: "Begin journey" }).click();
  await envoyPage.locator(".dialogue-scene").waitFor();
  const envoyInput = envoyPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "say waiting until next year is too late",
    "do not claim they travelled",
  ]) {
    const previousLines = await envoyPage.locator(".chat-line").count();
    await envoyInput.fill(phrase);
    await envoyInput.press("Enter");
    await envoyPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await envoyPage.locator(".dialogue-scene").innerText(),
    /ends with the decision, not the journey/i,
    "The ending must distinguish approval from an unrecorded journey.",
  );
  assert.deepEqual(
    envoyErrors,
    [],
    "The dispatch chapter's mobile flow must not raise browser errors.",
  );
  await envoyContext.close();
  console.log(
    "PASS: Before the Next Envoy links its primary article and completes the mobile route without inventing individual experiences or a completed journey.",
  );

  const courtyardContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const courtyardPage = await courtyardContext.newPage();
  const courtyardErrors = [];
  courtyardPage.on("pageerror", (error) => courtyardErrors.push(error.message));
  await courtyardPage.goto(appUrl, { waitUntil: "networkidle" });
  await courtyardPage
    .locator('[data-episode-id="a-meal-in-the-courtyard"]')
    .click();
  assert.equal(
    await courtyardPage.locator(".chapter-mark strong").innerText(),
    "A Meal in the Courtyard",
    "The 1523 New Year notice must be selectable.",
  );
  assert.match(
    await courtyardPage.locator(".chapter-content-note").innerText(),
    /does not name them or state their number, ages, the menu or why the meal was held/i,
    "The short source's limits must be visible before play.",
  );
  assert.ok(
    await courtyardPage
      .getByRole("button", { name: "Begin journey" })
      .evaluate((button) => {
        const bounds = button.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      }),
    "The primary action must remain visible after selecting a long-noted chapter on a phone.",
  );
  await courtyardPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const courtyardSources = courtyardPage.getByRole("dialog", {
    name: "History and sources",
  });
  await courtyardSources.waitFor();
  assert.equal(
    await courtyardSources
      .locator('a[href="https://sillok.history.go.kr/id/kka_11801001_001"]')
      .count(),
    1,
    "The source panel must link the exact 1 January 1523 article.",
  );
  await courtyardSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await courtyardPage.getByRole("button", { name: "Begin journey" }).click();
  await courtyardPage.locator(".dialogue-scene").waitFor();
  const courtyardInput = courtyardPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "keep the act and place together",
    "leave the details open",
  ]) {
    const previousLines = await courtyardPage.locator(".chat-line").count();
    await courtyardInput.fill(phrase);
    await courtyardInput.press("Enter");
    await courtyardPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await courtyardPage.locator(".dialogue-scene").innerText(),
    /supplies no names, numbers, ages, menu or reason for the meal/i,
    "The historical ending must not add particulars absent from the notice.",
  );
  assert.deepEqual(
    courtyardErrors,
    [],
    "The 1523 chapter's mobile flow must not raise browser errors.",
  );
  await courtyardContext.close();
  console.log(
    "PASS: A Meal in the Courtyard links its primary article, discloses the source's limits and completes the mobile historical route without inventing particulars.",
  );

  const haloContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const haloPage = await haloContext.newPage();
  const haloErrors = [];
  haloPage.on("pageerror", (error) => haloErrors.push(error.message));
  await haloPage.goto(appUrl, { waitUntil: "networkidle" });
  await haloPage.locator('[data-episode-id="a-ring-around-the-sun"]').click();
  assert.ok(
    await haloPage
      .getByRole("button", { name: "Begin journey" })
      .evaluate((button) => {
        const bounds = button.getBoundingClientRect();
        return (
          bounds.top >= 0 &&
          bounds.bottom <= window.innerHeight &&
          document.activeElement === button
        );
      }),
    "Selecting a chapter from the scrollable archive must reveal and focus the primary action.",
  );
  assert.equal(
    await haloPage.locator(".chapter-mark strong").innerText(),
    "A Ring Around the Sun",
    "The second New Year notice must be selectable as its own chapter.",
  );
  assert.match(
    await haloPage.locator(".chapter-content-note").innerText(),
    /do not explain it[\s\S]*not present the observation as an omen or forecast/i,
    "The source boundary must prevent the halo being presented as a prediction.",
  );
  await haloPage.getByRole("button", { name: "History and sources" }).click();
  const haloSources = haloPage.getByRole("dialog", {
    name: "History and sources",
  });
  await haloSources.waitFor();
  assert.equal(
    await haloSources
      .locator('a[href="https://sillok.history.go.kr/id/kka_11801001_003"]')
      .count(),
    1,
    "The chapter must link the exact same-day Annals article.",
  );
  await haloSources.getByRole("button", { name: "Return to the game" }).click();
  await haloPage.getByRole("button", { name: "Dramatic retelling" }).click();
  await haloPage.getByRole("button", { name: "Begin journey" }).click();
  await haloPage.locator(".dialogue-scene").waitFor();
  const haloInput = haloPage.getByRole("textbox", {
    name: /Write your message to/,
  });
  for (const phrase of [
    "name only the halo",
    "leave a fictional margin question",
  ]) {
    const previousLines = await haloPage.locator(".chat-line").count();
    await haloInput.fill(phrase);
    await haloInput.press("Enter");
    await haloPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  assert.match(
    await haloPage.locator(".dialogue-scene").innerText(),
    /The margin is fiction and supplies no answer/i,
    "The dramatic route must label the copyist's question as fiction.",
  );
  assert.deepEqual(
    haloErrors,
    [],
    "The same-day chapter's mobile route must not raise browser errors.",
  );
  await haloContext.close();

  const compactHaloContext = await browser.newContext({
    viewport: { width: 280, height: 480 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const compactHaloPage = await compactHaloContext.newPage();
  await compactHaloPage.goto(appUrl, { waitUntil: "networkidle" });
  await compactHaloPage
    .locator('[data-episode-id="a-ring-around-the-sun"]')
    .click();
  assert.ok(
    await compactHaloPage
      .getByRole("button", { name: "Begin journey" })
      .evaluate((button) => {
        const bounds = button.getBoundingClientRect();
        return (
          bounds.top >= 0 &&
          bounds.bottom <= window.innerHeight &&
          bounds.left >= 0 &&
          bounds.right <= window.innerWidth &&
          document.activeElement === button &&
          document.documentElement.scrollWidth <= window.innerWidth
        );
      }),
    "The primary action must remain visible without horizontal overflow on the smallest supported phone viewport.",
  );
  await compactHaloContext.close();
  console.log(
    "PASS: A Ring Around the Sun links the same-day source, rejects an invented omen, completes its mobile dramatic route without errors, and keeps the focused primary action visible at 280x480.",
  );

  const sourcesContext = await browser.newContext({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const sourcesPage = await sourcesContext.newPage();
  await sourcesPage.goto(appUrl, { waitUntil: "networkidle" });
  const sourcesTrigger = sourcesPage.getByRole("button", {
    name: "History and sources",
  });
  await sourcesTrigger.click();
  const sourcesDialog = sourcesPage.getByRole("dialog", {
    name: "History and sources",
  });
  await sourcesDialog.waitFor();
  assert.equal(
    await sourcesDialog.evaluate((dialog) => document.activeElement === dialog),
    true,
    "The source dialog should open at its heading rather than scrolling the player into its references.",
  );
  assert.equal(
    await sourcesDialog
      .locator(".source-panel")
      .evaluate((panel) => panel.scrollTop),
    0,
    "The source panel should open at the beginning of its scrollable content.",
  );
  assert.match(
    await sourcesDialog.innerText(),
    /the junior recorder, the eunuch's meeting with the king, this audience and every line of dialogue are invented/i,
    "The source note must distinguish the recorded plaque from the invented scene.",
  );
  assert.equal(
    await sourcesDialog
      .locator('a[href="https://sillok.history.go.kr/id/kja_11003013_008"]')
      .getAttribute("href"),
    "https://sillok.history.go.kr/id/kja_11003013_008",
    "Players must be able to open the primary record cited for the eunuch's warning plaque.",
  );
  await sourcesPage.keyboard.press("Escape");
  await sourcesDialog.waitFor({ state: "detached" });
  assert.equal(
    await sourcesTrigger.evaluate(
      (button) => document.activeElement === button,
    ),
    true,
    "Closing the source dialog must restore focus to its trigger.",
  );
  await sourcesPage.getByRole("button", { name: "Begin journey" }).click();
  await sourcesPage.locator(".dialogue-scene").waitFor();
  await sourcesPage.getByRole("button", { name: "Pause game" }).click();
  await sourcesPage
    .getByRole("button", { name: "History and sources" })
    .click();
  await sourcesPage
    .getByRole("dialog", { name: "History and sources" })
    .waitFor();
  await sourcesPage.keyboard.press("Escape");
  const pausedSourcesTrigger = sourcesPage.getByRole("button", {
    name: "History and sources",
  });
  assert.equal(
    await pausedSourcesTrigger.evaluate(
      (button) => document.activeElement === button,
    ),
    true,
    "Closing sources during play must return focus to the pause menu.",
  );
  await sourcesPage.keyboard.press("Escape");
  await sourcesContext.close();
  console.log(
    "PASS: historical notes distinguish sourced context from fictional dialogue, open primary citations and return focus from title and pause menus.",
  );

  const context = await browser.newContext({
    viewport: { width: 360, height: 640 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await pinTechnicalEpisode(page);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto(appUrl, { waitUntil: "networkidle" });
  assert.match(
    await page.locator('meta[name="viewport"]').getAttribute("content"),
    /viewport-fit=cover/,
    "The full-screen game must allow its layout to account for device safe areas.",
  );
  const titleBackground = await page
    .locator(".world-scene")
    .evaluate((scene) => getComputedStyle(scene).backgroundImage);
  assert.match(
    titleBackground,
    /palace-audience-room\.webp/,
    "The shared title screen must use a neutral court backdrop before an episode loads.",
  );
  assert.doesNotMatch(
    titleBackground,
    /palace-kitchen\.webp/,
    "The shared title screen must not default to kitchen artwork.",
  );
  const titleSafeAreaStyle = await page.addStyleTag({
    content:
      ":root { --safe-area-top: 46px; --safe-area-right: 42px; --safe-area-bottom: 30px; --safe-area-left: 42px; }",
  });
  const titleSafeAreaBounds = await page.locator(".title-screen").boundingBox();
  assert.ok(
    titleSafeAreaBounds &&
      titleSafeAreaBounds.x >= 42 &&
      titleSafeAreaBounds.x + titleSafeAreaBounds.width <= 360 - 42,
    `The phone title and route actions must stay inside simulated side insets: ${JSON.stringify(titleSafeAreaBounds)}`,
  );
  await titleSafeAreaStyle.evaluate((style) => style.remove());
  const retryContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const retryPage = await retryContext.newPage();
  let episodeRequests = 0;
  let finishInitialFailures;
  const initialFailures = new Promise((resolve) => {
    finishInitialFailures = resolve;
  });
  await retryPage.route("**/api/episodes", async (route) => {
    episodeRequests += 1;
    if (episodeRequests <= 2) {
      if (episodeRequests === 2) finishInitialFailures();
      return route.abort("failed");
    }
    return route.continue();
  });
  await retryPage.goto(appUrl, { waitUntil: "networkidle" });
  await initialFailures;
  await retryPage.getByRole("alert").waitFor();
  assert.equal(
    await retryPage.locator(".title-screen .begin-button").isDisabled(),
    true,
    "The game must not start while the story list is unavailable.",
  );
  await retryPage
    .getByRole("button", { name: "Retry story connection" })
    .click();
  const retryBegin = retryPage.getByRole("button", { name: "Begin journey" });
  await retryBegin.waitFor({ state: "visible" });
  await retryBegin.click();
  await retryPage.locator(".dialogue-scene").waitFor();
  assert.equal(
    episodeRequests,
    3,
    "Retrying the story connection must make a fresh request and allow play to begin.",
  );
  console.log(
    "PASS: a failed initial story connection shows an actionable retry and the next request starts the journey.",
  );
  await retryContext.close();

  const gatewayContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const gatewayPage = await gatewayContext.newPage();
  let gatewayRequests = 0;
  let finishGatewayFailures;
  const gatewayFailures = new Promise((resolve) => {
    finishGatewayFailures = resolve;
  });
  await gatewayPage.route("**/api/episodes", async (route) => {
    gatewayRequests += 1;
    if (gatewayRequests <= 2) {
      if (gatewayRequests === 2) finishGatewayFailures();
      return route.fulfill({
        status: 502,
        contentType: "text/html",
        body: "<html><body>upstream unavailable</body></html>",
      });
    }
    return route.continue();
  });
  await gatewayPage.goto(appUrl, { waitUntil: "networkidle" });
  await gatewayFailures;
  const gatewayAlert = gatewayPage.getByRole("alert");
  await gatewayAlert.waitFor();
  assert.equal(
    await gatewayAlert.innerText(),
    "The story could not be reached. Please try again.",
    "An HTML error page must become useful recovery guidance instead of a JSON parser error.",
  );
  await gatewayPage
    .getByRole("button", { name: "Retry story connection" })
    .click();
  const gatewayBegin = gatewayPage.getByRole("button", {
    name: "Begin journey",
  });
  await gatewayBegin.waitFor({ state: "visible" });
  await gatewayBegin.click();
  await gatewayPage.locator(".dialogue-scene").waitFor();
  assert.equal(
    gatewayRequests,
    3,
    "A readable retry after an HTML gateway error must load the story on a fresh request.",
  );
  console.log(
    "PASS: an HTML gateway error becomes clear retry guidance, then a fresh request starts the story.",
  );
  await gatewayContext.close();
  await page.setViewportSize({ width: 844, height: 390 });
  assert.equal(
    await page
      .locator(".world-scene")
      .evaluate((scene) => getComputedStyle(scene).animationName),
    "none",
    "The scene camera must stop moving when reduced motion is requested.",
  );
  const historicalRoute = page.getByRole("button", {
    name: /History-inspired fiction \(prototype\)/,
  });
  await historicalRoute.waitFor();
  assert.match(
    await historicalRoute.innerText(),
    /Keep the record grounded in known history; your audience remains fictional\./,
  );
  assert.match(
    await page.getByRole("button", { name: /Dramatic retelling/ }).innerText(),
    /Shape an imagined personal ending without changing documented events\./,
  );
  const beginButton = page.getByRole("button", { name: "Begin journey" });
  for (const viewport of [
    { width: 280, height: 480 },
    { width: 844, height: 390 },
    { width: 667, height: 375 },
    { width: 1024, height: 560 },
    { width: 1024, height: 600 },
  ]) {
    await page.setViewportSize(viewport);
    assert.equal(
      await page
        .locator(".game-shell")
        .evaluate((shell) => getComputedStyle(shell).overflowY),
      "auto",
      `Short landscape title content must be scrollable at ${viewport.height}px.`,
    );
    assert.equal(
      await page
        .locator(".game-hud")
        .evaluate((hud) => getComputedStyle(hud).display),
      "none",
      "The title HUD must not overlap the title on a short landscape screen.",
    );
    assert.ok(
      await page.evaluate(() => {
        const heading = document
          .querySelector("#game-title")
          .getBoundingClientRect();
        const subtitle = document.querySelector(".title-line");
        const subtitleStyle = getComputedStyle(subtitle);
        return (
          subtitleStyle.display === "none" ||
          heading.bottom <= subtitle.getBoundingClientRect().top
        );
      }),
      "The game title and any visible subtitle must not collide.",
    );
    await page.evaluate(() => {
      const bounds = document
        .querySelector(".begin-button")
        .getBoundingClientRect();
      if (bounds.bottom > window.innerHeight) {
        window.scrollBy(0, bounds.bottom - window.innerHeight + 1);
      } else if (bounds.top < 0) {
        window.scrollBy(0, bounds.top - 1);
      }
    });
    assert.ok(
      await beginButton.evaluate((button) => {
        const bounds = button.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      }),
      `The Begin button must be reachable at ${viewport.width}×${viewport.height}.`,
    );
    assert.ok(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= window.innerWidth &&
          document.body.scrollWidth <= window.innerWidth &&
          getComputedStyle(document.querySelector(".game-shell")).overflowX ===
            "hidden",
      ),
      `The title screen must not scroll horizontally at ${viewport.width}×${viewport.height}.`,
    );
  }
  await page.setViewportSize({ width: 320, height: 568 });
  assert.ok(
    await page.evaluate(() => {
      const shell = document.querySelector(".game-shell");
      return (
        document.documentElement.scrollHeight > window.innerHeight ||
        shell.scrollHeight > shell.clientHeight
      );
    }),
    "A short portrait title screen must remain scrollable rather than clip its final content.",
  );
  assert.equal(
    await page
      .locator(".game-hud")
      .evaluate((hud) => getComputedStyle(hud).display),
    "none",
    "The title HUD must not overlap the title on a short portrait screen.",
  );
  const shortPortraitSafeAreaStyle = await page.addStyleTag({
    content:
      ":root { --safe-area-top: 46px; --safe-area-right: 42px; --safe-area-bottom: 30px; --safe-area-left: 42px; }",
  });
  const titleRouteNote = page.locator(".route-note");
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 280, height: 480 },
  ]) {
    await page.setViewportSize(viewport);
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      const shell = document.querySelector(".game-shell");
      if (shell) shell.scrollTop = 0;
    });
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(resolve)),
    );
    const shortPortraitEmblem = await page
      .locator(".title-emblem")
      .boundingBox();
    assert.ok(
      shortPortraitEmblem &&
        shortPortraitEmblem.x >= 42 &&
        shortPortraitEmblem.y >= 46,
      `The ${viewport.width}×${viewport.height} title must clear simulated notch and side insets: ${JSON.stringify(shortPortraitEmblem)}`,
    );
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
      const shell = document.querySelector(".game-shell");
      shell.scrollTop = shell.scrollHeight;
    });
    assert.ok(
      await titleRouteNote.evaluate((note) => {
        const bounds = note.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight - 30;
      }),
      `The final route note must remain reachable above the simulated home-indicator inset on a ${viewport.width}×${viewport.height} handset.`,
    );
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      document.querySelector(".game-shell").scrollTop = 0;
    });
  }
  await shortPortraitSafeAreaStyle.evaluate((style) => style.remove());
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    document.querySelector(".game-shell").scrollTop = 0;
  });
  await page.setViewportSize({ width: 360, height: 640 });
  assert.match(
    await historicalRoute.innerText(),
    /Keep the record grounded in known history; your audience remains fictional\./,
  );
  await page.getByRole("button", { name: "Begin journey" }).click();
  await page.locator(".dialogue-scene").waitFor();
  assert.equal(
    await page.locator(".chapter-mark strong").innerText(),
    "A fictional court encounter",
    "The in-game chapter heading must use the active episode's authored title.",
  );
  assert.equal(
    await page
      .locator(".game-shell")
      .evaluate((shell) =>
        shell.style.getPropertyValue("--scene-background-image"),
      ),
    'url("/assets/joseon-king-interpretive.png")',
    "A scene-specific background must reach the rendered stage.",
  );
  await page.setViewportSize({ width: 844, height: 390 });
  const landscapeSafeAreaStyle = await page.addStyleTag({
    content:
      ":root { --safe-area-top: 46px; --safe-area-right: 42px; --safe-area-bottom: 30px; --safe-area-left: 42px; }",
  });
  const landscapeHud = await page.locator(".game-hud").boundingBox();
  const landscapeScene = await page.locator(".dialogue-scene").boundingBox();
  assert.ok(
    landscapeHud &&
      landscapeScene &&
      landscapeHud.x >= 42 &&
      landscapeHud.y >= 46 &&
      landscapeScene.x >= 42 &&
      landscapeScene.y >= landscapeHud.y + landscapeHud.height &&
      landscapeScene.y + landscapeScene.height <= 390 - 30,
    `The conversation panel must clear simulated notch and home-indicator insets without overlapping the HUD: ${JSON.stringify({ landscapeHud, landscapeScene })}`,
  );
  await landscapeSafeAreaStyle.evaluate((style) => style.remove());
  await page.setViewportSize({ width: 360, height: 640 });
  assert.equal(
    await page.locator(".dialogue-scene .game-choice").count(),
    0,
    "The conversation must not expose authored response buttons.",
  );
  const initialSpriteBox = await page
    .locator(".character-sprite")
    .boundingBox();
  assert.equal(
    await page.locator(".character-sprite").getAttribute("src"),
    "/assets/kitchen-matron.webp",
    "The attendant portrait must come from episode content.",
  );
  const mobileHudBox = await page.locator(".game-hud").boundingBox();
  assert.ok(
    initialSpriteBox &&
      mobileHudBox &&
      initialSpriteBox.y > mobileHudBox.y + mobileHudBox.height,
    "The mobile character must remain clear of the status controls.",
  );
  const gameSafeAreaStyle = await page.addStyleTag({
    content:
      ":root { --safe-area-top: 46px; --safe-area-right: 42px; --safe-area-bottom: 30px; --safe-area-left: 42px; }",
  });
  const safeAreaHudBounds = await page.locator(".game-hud").boundingBox();
  const safeAreaSceneBounds = await page
    .locator(".dialogue-scene")
    .boundingBox();
  assert.ok(
    safeAreaHudBounds && safeAreaHudBounds.x >= 42 && safeAreaHudBounds.y >= 46,
    `The phone HUD must clear the simulated notch and side insets: ${JSON.stringify(safeAreaHudBounds)}`,
  );
  assert.ok(
    safeAreaSceneBounds &&
      safeAreaSceneBounds.x >= 42 &&
      safeAreaSceneBounds.x + safeAreaSceneBounds.width <= 360 - 42 &&
      safeAreaSceneBounds.y + safeAreaSceneBounds.height <= 640 - 30,
    `The phone conversation and composer must clear simulated side and home-indicator insets: ${JSON.stringify(safeAreaSceneBounds)}`,
  );
  await gameSafeAreaStyle.evaluate((style) => style.remove());

  const input = page.getByRole("textbox", { name: /Write your message/ });
  const howToPlay = page.getByRole("button", { name: "How to play" });
  const openingTranscriptLength = await page.locator(".chat-line").count();
  await input.fill("I will keep this draft while I read");
  await howToPlay.click();
  const helpDialog = page.getByRole("dialog", {
    name: "Your words guide the scene.",
  });
  await helpDialog.waitFor();
  assert.equal(
    await page.evaluate(() => document.activeElement?.id),
    "help-title",
    "The help dialog must announce its heading on open without scrolling to its last action.",
  );
  await helpDialog.getByText(/it does not call a conversational AI/i).waitFor();
  await helpDialog.getByText("Your standing", { exact: true }).waitFor();
  await helpDialog.getByText("Favour", { exact: true }).waitFor();
  await helpDialog
    .getByText(/How warmly the king regards your action in this test story/)
    .waitFor();
  await page
    .locator(
      '.stat-value[aria-label="Favour: 5 out of 10. How warmly the king regards your action in this test story."]',
    )
    .waitFor();
  await helpDialog
    .getByText(/That reply does not advance the story or change your standing/)
    .waitFor();
  await assertDialogReachable(
    page,
    helpDialog,
    { width: 320, height: 568 },
    ".memory-book",
  );
  await page.keyboard.press("Shift+Tab");
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent?.trim()),
    "Return to the conversation ↗",
    "Reverse tab from the help heading must remain inside the modal.",
  );
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() =>
      document.activeElement?.getAttribute("aria-label"),
    ),
    "Close how to play",
    "Forward tab from the final help action must wrap to its close control.",
  );
  await assertDialogReachable(
    page,
    helpDialog,
    { width: 280, height: 480 },
    ".memory-book",
  );
  assert.equal(
    await page.locator(".chat-line").count(),
    openingTranscriptLength,
    "Opening help must not submit a turn or advance the scene.",
  );
  assert.match(
    await helpDialog.innerText(),
    /type what you want to say or do\. There are no reply options to select/i,
    "The help panel must explain that all dialogue is written by the player.",
  );
  assert.equal(
    await input.inputValue(),
    "I will keep this draft while I read",
    "Opening help must preserve the unsent player draft.",
  );
  await page.keyboard.press("Escape");
  await helpDialog.waitFor({ state: "hidden" });
  await page.waitForFunction(
    () => document.activeElement?.getAttribute("aria-label") === "How to play",
  );
  assert.equal(
    await input.inputValue(),
    "I will keep this draft while I read",
    "Closing help must return focus and retain the unsent draft.",
  );
  assert.equal(await input.getAttribute("maxlength"), "240");
  assert.equal(await page.locator(".active-speaker").innerText(), "Attendant");
  await input.fill("x".repeat(241));
  assert.equal(
    (await input.inputValue()).length,
    240,
    "The composer must stop input at 240 characters.",
  );
  assert.equal(await page.locator(".character-count").innerText(), "240/240");
  await input.fill("Wait");
  await input.press("Shift+Enter");
  assert.equal(
    await input.inputValue(),
    "Wait\n",
    "Shift+Enter must let the player continue a draft on a new line.",
  );
  const send = page.getByRole("button", { name: "Send phrase" });
  const sendBox = await send.boundingBox();
  assert.ok(sendBox && sendBox.width >= 44 && sendBox.height >= 44);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "The mobile layout must not overflow horizontally.",
  );

  await input.fill("왕에게 고하겠습니다");
  const messagesBeforeComposition = await page.locator(".chat-line").count();
  await input.evaluate((element) => {
    element.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        isComposing: true,
      }),
    );
  });
  assert.equal(
    await input.inputValue(),
    "왕에게 고하겠습니다",
    "Enter must finish Korean IME composition without sending the message.",
  );
  assert.equal(
    await page.locator(".chat-line").count(),
    messagesBeforeComposition,
    "Confirming an IME composition must not advance the story.",
  );
  await input.evaluate((element) => {
    element.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        isComposing: false,
        keyCode: 229,
      }),
    );
  });
  assert.equal(
    await input.inputValue(),
    "왕에게 고하겠습니다",
    "Legacy IME Enter events must also keep the message in the composer.",
  );
  assert.equal(
    await page.locator(".chat-line").count(),
    messagesBeforeComposition,
    "A legacy IME confirmation must not advance the story.",
  );

  await input.fill("Can you help me understand?");
  await input.press("Enter");
  await page.getByText(/Type what you want to say/).waitFor();
  assert.equal(await page.locator(".active-speaker").innerText(), "Attendant");
  await input.fill("Your Majesty, I have come to report.");
  await input.press("Enter");
  await page.getByText(/is unfamiliar in this court/).waitFor();
  assert.equal(
    await page.locator(".active-speaker").innerText(),
    "Attendant",
    "Unrecognised free text must ask for clarification without advancing the story.",
  );
  assert.equal(
    await page.locator(".dialogue-scene .game-choice").count(),
    0,
    "Clarification must preserve typed-only dialogue without showing response options.",
  );
  await input.fill("I can bring the ledger");
  await input.press("Enter");
  await page.getByText("What can you show me?").waitFor();
  const statStrip = page.locator(".stat-strip");
  assert.equal(
    await statStrip.getAttribute("aria-live"),
    "polite",
    "A screen reader must be told when a story action changes character standing.",
  );
  await page
    .locator('.stat-value[aria-label^="Favour: 10 out of 10."]')
    .waitFor();
  assert.equal(
    await page
      .locator(".game-shell")
      .evaluate((shell) =>
        shell.style.getPropertyValue("--scene-background-image"),
      ),
    'url("/assets/palace-kitchen.webp")',
    "The next server-authored scene must replace the prior scene background.",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(
    await page.locator(".active-speaker").innerText(),
    "The King",
    "The in-scene speaker label must change when the authored story changes speaker.",
  );
  const kingSprite = page.locator(".character-sprite");
  assert.equal(
    await kingSprite.getAttribute("src"),
    "/assets/joseon-king-interpretive.png",
    "The scene must replace the attendant art when the king takes the conversation.",
  );
  await kingSprite.evaluate(async (image) => {
    if (!image.complete) {
      await new Promise((resolve, reject) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener(
          "error",
          () =>
            reject(new Error("The interpretive king sprite failed to load.")),
          { once: true },
        );
      });
    }
  });
  assert.ok(
    await kingSprite.evaluate(
      (image) => image.complete && image.naturalWidth > 0,
    ),
    "The interpretive king sprite must load successfully.",
  );
  for (const viewport of [
    { name: "very narrow phone", width: 280, height: 480 },
    { name: "minimum phone", width: 360, height: 640 },
    { name: "phone", width: 390, height: 844 },
    { name: "short phone", width: 375, height: 667 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "short landscape", width: 844, height: 390 },
    { name: "narrow landscape", width: 667, height: 375 },
    { name: "desktop", width: 1440, height: 900 },
  ]) {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    await assertSpeakerAndReplyFit(page, viewport.name);
    if (viewport.width <= 400) {
      const chapterTitle = page.locator(".chapter-mark strong");
      const titleLineCount = await chapterTitle.evaluate((title) => {
        const range = document.createRange();
        range.selectNodeContents(title);
        return new Set(
          [...range.getClientRects()].map((line) => Math.round(line.top)),
        ).size;
      });
      assert.equal(
        titleLineCount,
        1,
        `The chapter title must stay on one line at ${viewport.name}.`,
      );
    }
    if (viewport.width === 280) {
      const routeLabel = page.locator(".speaker-line small");
      const routeLabelFontSize = await routeLabel.evaluate((label) =>
        Number.parseFloat(getComputedStyle(label).fontSize),
      );
      const transcriptLabelFontSize = await page
        .locator(".chat-speaker")
        .first()
        .evaluate((label) =>
          Number.parseFloat(getComputedStyle(label).fontSize),
        );
      assert.ok(
        routeLabelFontSize >= 12 && transcriptLabelFontSize >= 12,
        `Small-phone speaker labels must remain legible: ${JSON.stringify({ routeLabelFontSize, transcriptLabelFontSize })}`,
      );
      // Line height varies by platform font, so count lines instead of pixels.
      const routeLabelLayout = await routeLabel.evaluate((label) => {
        const box = label.getBoundingClientRect();
        const row = label.parentElement.getBoundingClientRect();
        const text = document.createRange();
        text.selectNodeContents(label);
        const lineTops = [...text.getClientRects()].map((line) =>
          Math.round(line.top),
        );
        return {
          lines: new Set(lineTops).size,
          left: box.left,
          right: box.right,
          rowLeft: row.left,
          rowRight: row.right,
          overflowX: label.scrollWidth > label.clientWidth,
        };
      });
      assert.ok(
        routeLabelLayout.lines === 1 &&
          routeLabelLayout.left >= routeLabelLayout.rowLeft &&
          routeLabelLayout.right <= routeLabelLayout.rowRight + 0.5 &&
          !routeLabelLayout.overflowX,
        `The route label must read as one line inside the speaker row on a 280px phone: ${JSON.stringify(routeLabelLayout)}`,
      );
    }
  }
  const conversationHistory = page.locator(".chat-transcript");
  await page.setViewportSize({ width: 375, height: 667 });
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(resolve)),
  );
  assert.ok(
    await conversationHistory.evaluate(
      (transcript) => transcript.scrollHeight > transcript.clientHeight,
    ),
    "The short-phone transcript must overflow before testing an older reading position.",
  );
  await conversationHistory.evaluate((transcript) => {
    transcript.scrollTop = transcript.scrollHeight;
  });
  await page.waitForFunction(() => {
    const transcript = document.querySelector(".chat-transcript");
    return (
      transcript &&
      transcript.scrollHeight -
        transcript.clientHeight -
        transcript.scrollTop <=
        1
    );
  });
  await conversationHistory.hover();
  await page.mouse.wheel(0, -10000);
  await page.waitForFunction(() => {
    const transcript = document.querySelector(".chat-transcript");
    return transcript?.scrollTop === 0;
  });
  await page.setViewportSize({ width: 360, height: 640 });
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(resolve)),
  );
  assert.equal(
    await conversationHistory.evaluate((transcript) => transcript.scrollTop),
    0,
    "A viewport resize must not pull the player away from older messages they are reading.",
  );
  await conversationHistory.evaluate((transcript) => {
    transcript.scrollTop = 0;
  });
  await page.waitForFunction(() => {
    const transcript = document.querySelector(".chat-transcript");
    return transcript?.scrollTop === 0;
  });
  const questionLineCount = await page.locator(".chat-line").count();
  await input.fill("I wonder if I should show the ledger");
  await input.press("Enter");
  await page.waitForFunction(
    (count) => document.querySelectorAll(".chat-line").length >= count + 2,
    questionLineCount,
  );
  assert.ok(
    (await page.locator(".chat-line.from-character").last().innerText()).trim()
      .length > 0,
    "An uncertain free-text question must receive a character reply.",
  );
  await page.waitForFunction(() => {
    const transcript = document.querySelector(".chat-transcript");
    return Boolean(
      transcript &&
      transcript.scrollHeight -
        transcript.clientHeight -
        transcript.scrollTop <=
        24,
    );
  });
  const postSubmitScroll = await conversationHistory.evaluate((transcript) => ({
    scrollTop: transcript.scrollTop,
    clientHeight: transcript.clientHeight,
    scrollHeight: transcript.scrollHeight,
  }));
  assert.ok(
    postSubmitScroll.scrollHeight -
      postSubmitScroll.clientHeight -
      postSubmitScroll.scrollTop <=
      24,
    `A player-submitted line must reveal the latest exchange: ${JSON.stringify(postSubmitScroll)}`,
  );
  await assertSpeakerAndReplyFit(
    page,
    "short phone after player submits from history",
  );
  assert.equal(
    await page.locator(".active-speaker").innerText(),
    "The King",
    "Question-shaped text must not commit an authored choice.",
  );
  assert.equal(
    (
      await page
        .locator(".chat-line.from-character")
        .last()
        .locator(".chat-speaker")
        .innerText()
    ).toLowerCase(),
    "the king",
    "The new character's reply must be attributed to the speaker in the returned scene.",
  );

  const decisionRecord = page.getByRole("button", {
    name: "Open decision record, 1 decisions",
  });
  await page.setViewportSize({ width: 280, height: 480 });
  await decisionRecord.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  assert.equal(
    await decisionRecord.evaluate((button) => button.matches(":focus-visible")),
    true,
    "Keyboard users must see focus on the decision-record opener.",
  );
  assert.ok(
    await decisionRecord.evaluate((button) => {
      const bounds = button.getBoundingClientRect();
      return (
        bounds.left >= 0 &&
        bounds.right <= window.innerWidth &&
        bounds.top >= 0 &&
        bounds.bottom <= window.innerHeight
      );
    }),
    "The focused decision-record opener must remain reachable on a 280×480 viewport.",
  );
  await page.keyboard.press("Enter");
  const recordDialog = page.getByRole("dialog", { name: "What they remember" });
  await recordDialog.waitFor();
  await page.evaluate(() => {
    const root = document.documentElement.style;
    root.setProperty("--safe-area-top", "40px");
    root.setProperty("--safe-area-right", "40px");
    root.setProperty("--safe-area-bottom", "44px");
    root.setProperty("--safe-area-left", "48px");
  });
  await page.setViewportSize({ width: 360, height: 640 });
  const memoryBounds = await page.locator(".memory-book").boundingBox();
  assert.ok(
    memoryBounds &&
      memoryBounds.x >= 48 &&
      memoryBounds.y >= 40 &&
      memoryBounds.x + memoryBounds.width <= 320 &&
      memoryBounds.y + memoryBounds.height <= 596,
    `The decision record must stay inside the device safe area: ${JSON.stringify(memoryBounds)}`,
  );
  await page.setViewportSize({ width: 844, height: 390 });
  const shortBounds = await page.locator(".memory-book").boundingBox();
  assert.ok(
    shortBounds &&
      shortBounds.y >= 40 &&
      shortBounds.y + shortBounds.height <= 346,
    `The short-landscape decision record must stay inside the device safe area: ${JSON.stringify(shortBounds)}`,
  );
  await page.evaluate(() => {
    for (const edge of ["top", "right", "bottom", "left"]) {
      document.documentElement.style.removeProperty(`--safe-area-${edge}`);
    }
  });
  await page.setViewportSize({ width: 280, height: 480 });
  await page.keyboard.press("Escape");
  await recordDialog.waitFor({ state: "hidden" });
  assert.equal(
    await page.evaluate(() =>
      document.activeElement?.getAttribute("aria-label"),
    ),
    "Open decision record, 1 decisions",
    "Closing the decision record with Escape must return focus to its opener.",
  );
  await decisionRecord.press("Enter");
  await recordDialog.waitFor();
  await page
    .getByText(/You carried the ledger when the attendant asked/i)
    .waitFor();
  await page
    .getByRole("button", { name: /Return to the conversation/ })
    .click();
  await recordDialog.waitFor({ state: "hidden" });
  await page.reload({ waitUntil: "networkidle" });
  await page.locator(".dialogue-scene").waitFor();
  await page
    .getByRole("button", { name: "Open decision record, 1 decisions" })
    .click();
  await page
    .getByRole("dialog", { name: "What they remember" })
    .getByText(/You carried the ledger when the attendant asked/i)
    .waitFor();
  await page
    .getByRole("button", { name: /Return to the conversation/ })
    .click();

  for (const viewport of [
    { width: 280, height: 480 },
    { width: 360, height: 640 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(viewport);
    for (const target of [
      page.getByRole("button", { name: "Pause game" }),
      page.getByRole("button", { name: /Open decision record/ }),
      page.getByRole("button", { name: "How to play" }),
    ]) {
      const bounds = await target.boundingBox();
      assert.ok(
        bounds && bounds.width >= 44 && bounds.height >= 44,
        `Interactive controls must provide 44px touch targets at ${viewport.width}px.`,
      );
    }
    assert.ok(
      Number(
        await page
          .locator(".hud-caption")
          .first()
          .evaluate((label) =>
            Number.parseFloat(getComputedStyle(label).fontSize),
          ),
      ) >= 10.5,
      "Important HUD labels must remain readable on mobile and tablet.",
    );
  }
  await page.setViewportSize({ width: 360, height: 640 });
  await page.getByRole("button", { name: "Pause game" }).click();
  const pauseDialog = page.getByRole("dialog", { name: "The court waits." });
  await pauseDialog.waitFor();
  const leaveJourney = page.getByRole("button", { name: "Leave this journey" });
  for (const viewport of [
    { width: 360, height: 640 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(viewport);
    for (const target of [leaveJourney]) {
      const bounds = await target.boundingBox();
      assert.ok(
        bounds && bounds.width >= 44 && bounds.height >= 44,
        `Interactive controls must provide 44px touch targets at ${viewport.width}px.`,
      );
    }
  }
  await page.setViewportSize({ width: 360, height: 640 });
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent?.trim()),
    "Continue story",
  );
  await page.keyboard.press("Shift+Tab");
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent?.trim()),
    "Leave this journey",
    "Shift+Tab from the first pause action must wrap to the last action.",
  );
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent?.trim()),
    "Continue story",
    "Tab from the last pause action must wrap to the first action.",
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
  assert.equal(
    await page.evaluate(() =>
      document.activeElement?.getAttribute("aria-label"),
    ),
    "Pause game",
    "Closing the pause dialog with Escape must return focus to its opener.",
  );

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

  await page.route("**/api/sessions/*/turns", async (route) => {
    await route.fulfill({
      status: 409,
      contentType: "application/json",
      body: JSON.stringify({
        error: {
          code: "content_changed",
          message:
            "This story changed. Start a new session; your previous save is retained.",
        },
      }),
    });
  });
  await page.route("**/api/sessions/*", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    await route.fulfill({
      status: 409,
      contentType: "application/json",
      body: JSON.stringify({
        error: {
          code: "content_changed",
          message:
            "This story changed. Start a new session; your previous save is retained.",
        },
      }),
    });
  });
  await input.fill("Let me continue the story");
  await send.click();
  await page.getByRole("alert").waitFor();
  assert.match(
    await page.getByRole("alert").innerText(),
    /previous save is retained/i,
    "A changed story must explain that the existing save is retained.",
  );
  assert.ok(
    await page.evaluate(() => localStorage.getItem("joseon-game-session")),
    "The browser must keep the saved session ID for recovery.",
  );

  const retainedSessionId = await page.evaluate(() =>
    localStorage.getItem("joseon-game-session"),
  );
  await page.unroute("**/api/sessions/*");
  await page.route("**/api/sessions/*/turns", async (route) => {
    await route.fulfill({
      status: 409,
      contentType: "application/json",
      body: JSON.stringify({
        error: {
          code: "stale_revision",
          message: "The conversation changed. Reload before choosing.",
        },
      }),
    });
  });
  await input.fill("I have changed my mind");
  await send.click();
  await page.getByRole("alert").waitFor();
  assert.match(
    await page.getByRole("alert").innerText(),
    /conversation changed.*reload before choosing/i,
    "A successfully restored stale conversation must still explain why the turn was rejected.",
  );
  assert.equal(
    await page.evaluate(() => localStorage.getItem("joseon-game-session")),
    retainedSessionId,
    "Conflict recovery must keep the original saved session.",
  );
  await page.unroute("**/api/sessions/*/turns");

  let releaseSaveCheck;
  const saveCheckGate = new Promise((resolve) => {
    releaseSaveCheck = resolve;
  });
  await page.route("**/api/sessions/*", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    await saveCheckGate;
    await route.fulfill({
      status: 409,
      contentType: "application/json",
      body: JSON.stringify({
        error: {
          code: "content_changed",
          message:
            "This story changed. Start a new session; your previous save is retained.",
        },
      }),
    });
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator(".title-screen").waitFor();
  const beginWhileChecking = page.getByRole("button", {
    name: "Checking saved journey…",
  });
  await beginWhileChecking.waitFor();
  assert.equal(
    await beginWhileChecking.isDisabled(),
    true,
    "Starting a new journey must wait for the existing save check to finish.",
  );
  releaseSaveCheck();
  await page.locator(".title-screen .begin-button:not(:disabled)").waitFor();
  assert.equal(
    await page.getByRole("button", { name: "Resume this chapter" }).count(),
    0,
    "A save from a changed story must not be offered for resume.",
  );
  const originalSaveId = await page.evaluate(() =>
    localStorage.getItem("joseon-game-session"),
  );
  await page.getByRole("button", { name: "Begin journey" }).click();
  const replaceDialog = page.getByRole("dialog", {
    name: "This save is from an earlier story.",
  });
  await replaceDialog.waitFor();
  await assertDialogReachable(page, replaceDialog, {
    width: 280,
    height: 480,
  });
  assert.equal(
    await page.evaluate(() => localStorage.getItem("joseon-game-session")),
    originalSaveId,
    "Opening the new-journey prompt must not replace the existing save.",
  );
  await page.keyboard.press("Escape");
  await replaceDialog.waitFor({ state: "hidden" });
  assert.equal(
    await page.evaluate(() =>
      document.activeElement?.matches(".title-screen .begin-button"),
    ),
    true,
    "Closing the saved-journey dialog with Escape must return focus to its opener.",
  );
  await page.keyboard.press("Enter");
  await replaceDialog.waitFor();
  assert.equal(
    await replaceDialog
      .getByRole("button", { name: "Resume this chapter" })
      .count(),
    0,
    "The dialog for a changed story must offer only replace and cancel.",
  );
  const cancelSave = page.getByRole("button", {
    name: "Cancel and keep my save",
  });
  const cancelSaveBounds = await cancelSave.boundingBox();
  assert.ok(
    cancelSaveBounds &&
      cancelSaveBounds.width >= 44 &&
      cancelSaveBounds.height >= 44,
    "The saved-journey cancel action must be easy to tap.",
  );
  await cancelSave.click();
  await replaceDialog.waitFor({ state: "hidden" });
  assert.equal(
    await page.evaluate(() => localStorage.getItem("joseon-game-session")),
    originalSaveId,
    "Cancelling the save prompt must retain the saved journey.",
  );
  await page.getByRole("button", { name: "Begin journey" }).click();
  await replaceDialog.waitFor();
  await page
    .getByRole("button", { name: "Replace this chapter's save" })
    .click();
  await page.locator(".dialogue-scene").waitFor();
  assert.notEqual(
    await page.evaluate(() => localStorage.getItem("joseon-game-session")),
    originalSaveId,
    "The old save may be replaced only after explicit confirmation.",
  );

  const resumeContext = await browser.newContext({
    viewport: { width: 360, height: 640 },
    isMobile: true,
    hasTouch: true,
  });
  const resumePage = await resumeContext.newPage();
  await pinTechnicalEpisode(resumePage);
  let resumeRetrySucceeds = false;
  await resumePage.addInitScript(() => {
    localStorage.setItem("joseon-game-session", "saved-for-resume");
    localStorage.setItem("joseon-game-chat:saved-for-resume", "{}");
  });
  await resumePage.route("**/api/sessions/saved-for-resume", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    if (!resumeRetrySucceeds) {
      return route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error: { code: "unavailable", message: "Try again later." },
        }),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "saved-for-resume",
        scene: {
          episodeTitle: "A fictional court encounter",
          route: "historical",
          revision: 0,
          nodeId: "arrival",
          speakerId: "attendant",
          speaker: "Attendant",
          portrait: "/assets/kitchen-matron.webp",
          text: "Will you bring the ledger?",
          stats: { favour: 5, house_regard: 7 },
          statDefinitions: {
            favour: {
              label: "Favour",
              description: "The king's regard.",
              min: 0,
              max: 10,
            },
            house_regard: {
              label: "House regard",
              description: "The household's trust.",
              min: 0,
              max: 10,
            },
          },
          memories: [],
          choices: [],
        },
      }),
    });
  });
  await resumePage.goto(appUrl, { waitUntil: "networkidle" });
  await resumePage.locator(".title-screen").waitFor();
  await resumePage
    .getByRole("button", { name: "Resume this chapter" })
    .waitFor();
  await resumePage
    .locator(".title-screen .begin-button:not(:disabled)")
    .waitFor();
  await resumePage.locator(".title-screen .begin-button").click();
  const resumedDialog = resumePage.getByRole("dialog", {
    name: "Your last decision in this chapter is still saved.",
  });
  await resumedDialog.waitFor();
  await resumePage.getByRole("button", { name: "Resume this chapter" }).click();
  await resumedDialog
    .getByRole("alert")
    .getByText(/still stored on this device/i)
    .waitFor();
  assert.equal(
    await resumePage.evaluate(() =>
      localStorage.getItem("joseon-game-session"),
    ),
    "saved-for-resume",
    "A failed resume must leave the existing save available.",
  );
  await assertDialogReachable(resumePage, resumedDialog, {
    width: 280,
    height: 480,
  });
  await resumePage.setViewportSize({ width: 360, height: 640 });
  resumeRetrySucceeds = true;
  await resumePage.getByRole("button", { name: "Resume this chapter" }).click();
  await resumedDialog.waitFor({ state: "hidden" });
  await resumePage.locator(".dialogue-scene").waitFor();
  await resumePage.getByText("Will you bring the ledger?").waitFor();
  assert.equal(
    await resumePage.locator(".stat-value").count(),
    2,
    "The HUD must render every stat supplied by the active episode.",
  );
  await resumePage
    .locator('.stat-value[aria-label^="Favour: 5 out of 10."]')
    .waitFor();
  await resumePage
    .locator('.stat-value[aria-label^="House regard: 7 out of 10."]')
    .waitFor();
  await resumePage.waitForFunction(
    () => document.activeElement?.id === "player-phrase",
  );
  await resumePage.keyboard.press("Tab");
  assert.ok(
    await resumePage.evaluate(
      () =>
        document.activeElement?.isConnected &&
        !document.activeElement.closest('[role="dialog"]'),
    ),
    "Tab must move focus after resuming without leaving a trap on the removed dialog.",
  );

  let recoveredDraftSubmitted = false;
  await resumePage.route(
    "**/api/sessions/saved-for-resume/turns",
    async (route) => {
      assert.equal(
        route.request().postDataJSON().text,
        "I will carry it over",
        "The recovered draft must be submitted without alteration.",
      );
      recoveredDraftSubmitted = true;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          kind: "commitment",
          reply: "I will bring it.",
          scene: {
            episodeTitle: "A fictional court encounter",
            route: "historical",
            revision: 1,
            nodeId: "arrival",
            speakerId: "attendant",
            speaker: "Attendant",
            text: "I will bring it.",
            stats: { favour: 5, house_regard: 7 },
            memories: [],
            choices: [],
          },
        }),
      });
    },
  );
  const recoveredInput = resumePage.getByRole("textbox", {
    name: /Write your message/,
  });
  await recoveredInput.fill("I will carry it over");
  const storedDraft = await resumePage.evaluate(() =>
    JSON.parse(localStorage.getItem("joseon-game-draft:saved-for-resume")),
  );
  assert.equal(
    storedDraft.text,
    "I will carry it over",
    "An unsent reply must be saved alongside the active chapter.",
  );
  await resumePage.reload({ waitUntil: "networkidle" });
  await resumePage.locator(".dialogue-scene").waitFor();
  await assert.equal(
    await resumePage
      .getByRole("textbox", { name: /Write your message/ })
      .inputValue(),
    "I will carry it over",
    "Reloading an interrupted session must recover the unsent composer draft.",
  );
  await resumePage
    .getByRole("textbox", { name: /Write your message/ })
    .press("Enter");
  await resumePage.getByText("I will bring it.").waitFor();
  assert.equal(
    recoveredDraftSubmitted,
    true,
    "The recovered draft should remain ready to send after reload.",
  );
  assert.equal(
    await resumePage.evaluate(() =>
      localStorage.getItem("joseon-game-draft:saved-for-resume"),
    ),
    null,
    "A successfully sent draft must be cleared from local recovery storage.",
  );
  console.log(
    "PASS: an unsent reply survives reload with its saved session and clears after successful submission.",
  );

  const missingSaveContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const missingSavePage = await missingSaveContext.newPage();
  await pinTechnicalEpisode(missingSavePage);
  await missingSavePage.addInitScript(() => {
    localStorage.setItem("joseon-game-session", "expired-session");
    localStorage.setItem(
      "joseon-game-chapter-sessions",
      JSON.stringify({
        "A fictional court encounter::historical": "expired-session",
      }),
    );
    localStorage.setItem(
      "joseon-game-completed-journeys",
      JSON.stringify({ "A fictional court encounter::historical": true }),
    );
  });
  await missingSavePage.route(
    "**/api/sessions/expired-session",
    async (route) =>
      route.fulfill({
        status: 404,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "session_not_found",
            message: "That saved journey is no longer available.",
          },
        }),
      }),
  );
  await missingSavePage.goto(appUrl, { waitUntil: "networkidle" });
  await missingSavePage
    .getByRole("alert")
    .getByText(/saved journey is no longer available/i)
    .waitFor();
  assert.equal(
    await missingSavePage.evaluate(() =>
      localStorage.getItem("joseon-game-session"),
    ),
    null,
    "A confirmed missing server session must clear its stale local identifier.",
  );
  assert.equal(
    await missingSavePage.evaluate(() =>
      localStorage.getItem("joseon-game-completed-journeys"),
    ),
    "{}",
    "Removing an expired session must also remove its stale completion marker.",
  );
  assert.equal(
    await missingSavePage
      .getByRole("button", { name: "Begin journey" })
      .isVisible(),
    true,
    "A player with an expired save must be able to begin again.",
  );
  assert.equal(
    await missingSavePage
      .getByRole("button", { name: "Resume this chapter" })
      .count(),
    0,
    "The expired session must no longer be offered for resume.",
  );
  await missingSaveContext.close();

  const connectionContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const connectionPage = await connectionContext.newPage();
  await pinTechnicalEpisode(connectionPage);
  let connectionRecovered = false;
  await connectionPage.addInitScript(() =>
    localStorage.setItem("joseon-game-session", "saved-over-connection"),
  );
  await connectionPage.route(
    "**/api/sessions/saved-over-connection",
    async (route) => {
      if (route.request().method() !== "GET") return route.continue();
      if (!connectionRecovered) return route.abort("failed");
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "saved-over-connection",
          scene: {
            episodeTitle: "A fictional court encounter",
            route: "historical",
            revision: 0,
            nodeId: "arrival",
            speakerId: "attendant",
            speaker: "Attendant",
            portrait: "/assets/kitchen-matron.webp",
            text: "Will you bring the ledger?",
            stats: { favour: 5 },
            memories: [],
            choices: [],
          },
        }),
      });
    },
  );
  await connectionPage.goto(appUrl, { waitUntil: "networkidle" });
  await connectionContext.setOffline(true);
  await connectionPage
    .getByText(/You are offline.*reconnect to begin or resume a scene/i)
    .waitFor();
  assert.equal(
    await connectionPage
      .getByRole("button", { name: "Reconnect to begin your journey" })
      .isDisabled(),
    true,
    "Starting a server-backed scene must wait until the browser is connected.",
  );
  await connectionContext.setOffline(false);
  await connectionPage.getByRole("button", { name: "Begin journey" }).waitFor();
  await connectionPage.getByRole("alert").waitFor();
  assert.match(
    await connectionPage.getByRole("alert").innerText(),
    /stored on this device.*connection/i,
    "An offline save check must explain that local progress remains available.",
  );
  assert.equal(
    await connectionPage.evaluate(() =>
      localStorage.getItem("joseon-game-session"),
    ),
    "saved-over-connection",
    "A failed connection must not remove the recoverable session ID.",
  );
  await connectionPage
    .locator(".title-screen .begin-button:not(:disabled)")
    .waitFor();
  await connectionPage.getByRole("button", { name: "Begin journey" }).click();
  const connectionDialog = connectionPage.getByRole("dialog", {
    name: "Your last decision in this chapter is still saved.",
  });
  await connectionDialog.waitFor();
  await connectionContext.setOffline(true);
  await connectionPage
    .getByText(/Reconnect to resume or replace this saved journey/i)
    .waitFor();
  assert.equal(
    await connectionDialog
      .getByRole("button", { name: "Resume this chapter" })
      .isDisabled(),
    true,
    "A saved server session must not offer resume while offline.",
  );
  assert.equal(
    await connectionDialog
      .getByRole("button", { name: "Replace this chapter's save" })
      .isDisabled(),
    true,
    "Starting a replacement session must wait for connectivity.",
  );
  await connectionContext.setOffline(false);
  connectionRecovered = true;
  await connectionPage
    .getByRole("button", { name: "Resume this chapter" })
    .click();
  await connectionDialog.waitFor({ state: "hidden" });
  await connectionPage.locator(".dialogue-scene").waitFor();
  await connectionPage.route(
    "**/api/sessions/saved-over-connection/turns",
    async (route) => route.abort("failed"),
  );
  const connectionInput = connectionPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await connectionInput.fill("I will bring the ledger");
  await connectionContext.setOffline(true);
  await connectionPage
    .getByText(/Your unsent message stays in the draft/i)
    .waitFor();
  assert.equal(
    await connectionPage
      .getByRole("button", { name: "Send phrase" })
      .isDisabled(),
    true,
    "A server-bound turn must not be sent while the browser is offline.",
  );
  assert.equal(
    await connectionPage.evaluate((id) => {
      const saved = localStorage.getItem(`joseon-game-draft:${id}`);
      return saved ? JSON.parse(saved).text : null;
    }, "saved-over-connection"),
    "I will bring the ledger",
    "The offline indicator must leave the typed turn recoverable as a draft.",
  );
  await connectionContext.setOffline(false);
  await connectionPage.getByRole("button", { name: "Send phrase" }).waitFor();
  await connectionInput.press("Enter");
  await connectionPage.getByRole("alert").waitFor();
  assert.match(
    await connectionPage.getByRole("alert").innerText(),
    /couldn't confirm whether that message reached the game.*check your connection, then try again/i,
    "A failed turn must give plain feedback and preserve the draft.",
  );
  assert.equal(
    await connectionInput.inputValue(),
    "I will bring the ledger",
    "A failed connection must leave the player's unsent line in the composer.",
  );
  assert.equal(
    await connectionPage.evaluate(() =>
      localStorage.getItem("joseon-game-session"),
    ),
    "saved-over-connection",
    "A failed turn must keep the current local save available for retry.",
  );
  await connectionPage.getByRole("button", { name: "Pause game" }).click();
  await connectionPage
    .getByRole("button", { name: "Leave this journey" })
    .click();
  await connectionContext.setOffline(true);
  await connectionPage
    .getByText(/Reconnect before deleting this server-backed save/i)
    .waitFor();
  assert.equal(
    await connectionPage
      .getByRole("button", { name: "Delete this chapter's save" })
      .isDisabled(),
    true,
    "Deleting the server-backed active save must wait for a connection.",
  );
  await connectionContext.close();

  const motionContext = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "no-preference",
  });
  const motionPage = await motionContext.newPage();
  await pinTechnicalEpisode(motionPage);
  const motionErrors = [];
  motionPage.on("pageerror", (error) => motionErrors.push(error.message));
  motionPage.on("console", (message) => {
    if (message.type() === "error") motionErrors.push(message.text());
  });
  await motionPage.goto(appUrl, { waitUntil: "networkidle" });
  await motionPage.getByRole("button", { name: "Begin journey" }).click();
  const character = motionPage.locator(".character-sprite");
  await character.waitFor();
  const firstFrame = await character.boundingBox();
  assert.ok(firstFrame);
  await motionPage.waitForFunction(
    ({ y, height }) => {
      const element = document.querySelector(".character-sprite");
      const bounds = element?.getBoundingClientRect();
      return (
        bounds &&
        (Math.abs(bounds.y - y) > 0.05 ||
          Math.abs(bounds.height - height) > 0.05)
      );
    },
    { y: firstFrame.y, height: firstFrame.height },
    { timeout: 2000 },
  );
  const secondFrame = await character.boundingBox();
  assert.ok(secondFrame);
  assert.ok(
    Math.abs(firstFrame.y - secondFrame.y) > 0.05 ||
      Math.abs(firstFrame.height - secondFrame.height) > 0.05,
    "The character must show a gentle idle movement when motion is allowed.",
  );
  await motionPage.getByRole("button", { name: "Pause game" }).click();
  assert.ok(
    await motionPage
      .locator(".game-shell")
      .evaluate((shell) => shell.classList.contains("is-paused")),
  );
  assert.equal(
    await motionPage
      .locator(".world-scene")
      .evaluate((scene) => getComputedStyle(scene).animationPlayState),
    "paused",
    "The scene camera must pause with the game.",
  );
  assert.ok(
    await characterFrameStaysStill(motionPage, 750, 1800),
    "The character must settle and stop moving when the game is paused.",
  );
  const deliberatelyMovingAnimation = await character.evaluateHandle(
    (element) =>
      element.animate(
        [
          { transform: "translateY(0px) scale(1)" },
          { transform: "translateY(-8px) scale(1.02)" },
        ],
        { duration: 300, direction: "alternate", iterations: Infinity },
      ),
  );
  assert.equal(
    await characterFrameStaysStill(motionPage, 180, 550),
    false,
    "The paused-frame check must reject a character that is still moving.",
  );
  await deliberatelyMovingAnimation.evaluate((animation) => animation.cancel());
  await deliberatelyMovingAnimation.dispose();
  await motionPage.setViewportSize({ width: 280, height: 480 });
  const shortPauseDialog = motionPage.getByRole("dialog", {
    name: "The court waits.",
  });
  await shortPauseDialog
    .getByRole("button", { name: "Leave this journey" })
    .click();
  await assertDialogReachable(motionPage, shortPauseDialog, {
    width: 280,
    height: 480,
  });
  await shortPauseDialog.getByRole("button", { name: "Keep playing" }).click();
  await shortPauseDialog
    .getByRole("button", { name: "Leave this journey" })
    .waitFor();
  await shortPauseDialog
    .getByRole("button", { name: "Continue story" })
    .click();
  await motionPage.locator(".dialogue-scene").waitFor();
  assert.deepEqual(
    motionErrors,
    [],
    "Motion must not introduce browser errors.",
  );
  await motionContext.close();

  assert.ok(
    errors.every(
      (message) =>
        message.includes("Failed to load resource") &&
        message.includes("409 (Conflict)"),
    ),
    `The browser reported an unexpected runtime error: ${errors.join("; ")}`,
  );
  const storyResponse = await fetch(new URL("/api/episodes", appUrl));
  assert.equal(storyResponse.status, 200);
  const availableEpisodes = await storyResponse.json();
  assert.equal(
    availableEpisodes.some((episode) => episode.id === "technical"),
    false,
    "Internal deterministic fixtures must not appear as playable chapters.",
  );
  assert.ok(
    availableEpisodes.some((episode) => episode.id === "a-line-in-the-annals"),
    "The sourced 1498 chapter must be available to players.",
  );
  assert.deepEqual(
    availableEpisodes.map((episode) => episode.id),
    [
      "first-encounter",
      "a-line-in-the-annals",
      "a-question-in-the-hall",
      "five-hundred-for-the-hall",
      "ten-matters-before-the-throne",
      "the-day-was-kept",
      "the-last-entry",
      "a-measure-of-mourning",
      "the-straight-brush",
      "at-the-historians-table",
      "the-weight-of-the-brush",
      "three-names-in-the-register",
      "a-place-in-the-college",
      "study-among-daily-affairs",
      "summoning-the-unseen-scholars",
      "a-mission-not-sent",
      "the-kings-account",
      "the-list-remains",
      "the-annalists-margin",
      "the-charge-in-the-record",
      "the-school-is-remembered",
      "a-case-marked-uncertain",
      "the-arrow-and-its-measure",
      "salt-for-the-relief-stores",
      "fields-before-famine",
      "when-the-petition-reached-hujo",
      "when-the-court-read-the-sky",
      "the-report-before-the-rite",
      "before-the-envoys-feast",
      "the-memorial-kept-in-view",
      "the-register-of-the-rain",
      "silver-for-the-treasury",
      "the-road-of-appeals",
      "two-questions-before-court",
      "the-names-under-accusation",
      "who-is-named-who-is-heard",
      "the-day-and-the-night",
      "a-house-for-the-tablet",
      "an-examination-before-year-end",
      "a-poem-before-the-envoys-departure",
      "a-petition-entered-again",
      "a-winter-without-ice",
      "the-silver-must-be-measured",
      "a-memorial-answers-the-winter",
      "the-earthquake-in-one-line",
      "before-the-next-envoy",
      "a-meal-in-the-courtyard",
      "a-ring-around-the-sun",
    ],
    "Player-facing chapters must follow their authored story sequence.",
  );
  const memorialContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const memorialPage = await memorialContext.newPage();
  const memorialErrors = [];
  memorialPage.on("pageerror", (error) => memorialErrors.push(error.message));
  await memorialPage.goto(appUrl, { waitUntil: "networkidle" });
  await memorialPage
    .getByRole("button", { name: "The Memorial Kept in View" })
    .click();
  await memorialPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const memorialSources = memorialPage.getByRole("dialog", {
    name: "History and sources",
  });
  await memorialSources.waitFor();
  assert.deepEqual(
    await memorialSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    [
      "https://sillok.history.go.kr/id/kka_11606006_006",
      "https://sillok.history.go.kr/id/kka_11606007_001",
    ],
    "The memorial chapter must link the submission and its next-day response.",
  );
  await memorialSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await memorialPage.getByRole("button", { name: "Begin journey" }).click();
  const memorialInput = memorialPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await memorialInput.fill("Keep all five proposals visible");
  await memorialInput.press("Enter");
  await memorialPage
    .getByText(/On 7 June, Jungjong says the five matters are appropriate/)
    .waitFor();
  await memorialInput.fill(
    "Separate the general approval from the answers about individual cases",
  );
  await memorialInput.press("Enter");
  await memorialPage
    .getByText(/Jungjong orders the Royal Secretariat/)
    .waitFor();
  await memorialInput.fill(
    "Stop at the copying order without claiming a later review",
  );
  await memorialInput.press("Enter");
  await memorialPage
    .getByText(/do not establish whether the proposals were later carried out/)
    .waitFor();
  assert.deepEqual(
    memorialErrors,
    [],
    "The memorial chapter must not produce browser runtime errors.",
  );
  await memorialContext.close();
  console.log(
    "PASS: June 1521 memorial chapter source links, mobile historical route and bounded ending.",
  );
  const rainContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const rainPage = await rainContext.newPage();
  const rainErrors = [];
  rainPage.on("pageerror", (error) => rainErrors.push(error.message));
  await rainPage.goto(appUrl, { waitUntil: "networkidle" });
  await rainPage
    .getByRole("button", { name: "The Register of the Rain" })
    .click();
  await rainPage.getByRole("button", { name: "History and sources" }).click();
  const rainSources = rainPage.getByRole("dialog", {
    name: "History and sources",
  });
  await rainSources.waitFor();
  assert.deepEqual(
    await rainSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    [
      "https://sillok.history.go.kr/id/kka_11607001_004",
      "https://sillok.history.go.kr/id/kka_11607004_001",
      "https://sillok.history.go.kr/id/kka_11607009_003",
      "https://sillok.history.go.kr/id/kka_11607016_001",
      "https://sillok.history.go.kr/id/kka_11607016_003",
    ],
    "The July flood chapter must link every dated report and the court discussion.",
  );
  await rainSources.getByRole("button", { name: "Return to the game" }).click();
  await rainPage.getByRole("button", { name: "Begin journey" }).click();
  const rainInput = rainPage.getByRole("textbox", {
    name: /Write your message/,
  });
  for (const [message, expectedText] of [
    [
      "Keep Yangju and Pocheon beside their separate counts",
      /On 4 July, a separate entry reports nine deaths/,
    ],
    [
      "Record the three households separately from the nine deaths",
      /A 9 July entry describes a severe thunderstorm/,
    ],
    [
      "Keep the report's words many and some without inventing a figure",
      /On 16 July, Jungjong says deaths from the continuing rain/,
    ],
    [
      "Record an order to discuss remission, not a completed grant",
      /The entries cited here do not supply one total of victims or the result of that discussion/,
    ],
  ]) {
    await rainInput.fill(message);
    await rainInput.press("Enter");
    await rainPage.getByText(expectedText).waitFor();
  }
  assert.deepEqual(
    rainErrors,
    [],
    "The July flood chapter must not produce browser runtime errors.",
  );
  await rainContext.close();
  console.log(
    "PASS: July 1521 flood reports link to five primary sources, retain separate counts and end at the remission discussion.",
  );
  const silverContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const silverPage = await silverContext.newPage();
  const silverErrors = [];
  silverPage.on("pageerror", (error) => silverErrors.push(error.message));
  await silverPage.goto(appUrl, { waitUntil: "networkidle" });
  await silverPage
    .getByRole("button", { name: "Silver for the Treasury" })
    .click();
  await silverPage.getByRole("button", { name: "History and sources" }).click();
  const silverSources = silverPage.getByRole("dialog", {
    name: "History and sources",
  });
  await silverSources.waitFor();
  assert.deepEqual(
    await silverSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    [
      "https://sillok.history.go.kr/id/kka_11608027_001",
      "https://sillok.history.go.kr/id/kka_11608027_002",
      "https://sillok.history.go.kr/id/kka_11608027_003",
      "https://sillok.history.go.kr/id/kka_11608027_005",
    ],
    "The August chapter must link the proposal, deliberation instruction and separate inquiry.",
  );
  await silverSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await silverPage.getByRole("button", { name: "Begin journey" }).click();
  const silverInput = silverPage.getByRole("textbox", {
    name: /Write your message/,
  });
  for (const [message, expectedText] of [
    [
      "Keep alleged trade separate from proven conduct",
      /Go proposes that people described in the record as publicly enslaved/,
    ],
    [
      "Keep the publicly enslaved labour visible as part of the proposal",
      /Chief councillor Nam Gon suggests asking the relevant ministry/,
    ],
    [
      "Record only an order to deliberate",
      /A separate article that day concerns rumours/,
    ],
    [
      "Keep the mining proposal apart from the investigation of alleged trade",
      /The government warns that a broad interrogation could implicate innocent townspeople/,
    ],
    [
      "Record a conditional next step and leave the inquiry's outcome open",
      /The sources cited here do not establish that mining began/,
    ],
  ]) {
    await silverInput.fill(message);
    await silverInput.press("Enter");
    await silverPage.getByText(expectedText).waitFor();
  }
  assert.deepEqual(
    silverErrors,
    [],
    "The August silver chapter must not produce browser runtime errors.",
  );
  await silverContext.close();
  console.log(
    "PASS: August 1521 silver proposal links to four Annals articles and ends at the conditional inquiry instruction.",
  );
  if (availableEpisodes.some((episode) => episode.id === "first-encounter")) {
    const thresholdBackground = "/assets/yeonsangun-threshold.webp";
    const storyContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const storyPage = await storyContext.newPage();
    const storyErrors = [];
    storyPage.on("pageerror", (error) => storyErrors.push(error.message));
    await storyPage.goto(appUrl, { waitUntil: "networkidle" });
    await storyPage
      .getByRole("button", { name: /History-inspired fiction \(prototype\)/ })
      .click();
    await storyPage.getByRole("button", { name: "Begin journey" }).click();
    await storyPage.locator(".dialogue-scene").waitFor();
    assert.equal(
      await storyPage.locator(".active-speaker").innerText(),
      "Palace eunuch",
      "The Yeonsangun story must begin with its authored attendant.",
    );
    assert.equal(
      await storyPage.locator(".character-sprite").getAttribute("src"),
      "/assets/palace-eunuch-attendant-interpretive.webp",
      "The opening scene must display the attendant portrait.",
    );
    assert.ok(
      (
        await storyPage
          .locator(".world-scene")
          .evaluate((scene) => getComputedStyle(scene).backgroundImage)
      ).includes(thresholdBackground),
      "The opening scene must display the threshold setting.",
    );
    assert.equal(
      await storyPage.locator(".dialogue-scene .game-choice").count(),
      0,
      "The Yeonsangun story must provide typed dialogue without selectable responses.",
    );
    const storyInput = storyPage.getByRole("textbox", {
      name: /Write your message/,
    });
    assert.equal(await storyInput.getAttribute("maxlength"), "240");
    const openingStats = await storyPage.locator(".stat-strip").innerText();
    const openingLines = await storyPage.locator(".chat-line").count();
    const unrelatedTurn = storyPage.waitForResponse(
      (response) =>
        response.url().includes("/turns") &&
        response.request().method() === "POST",
    );
    await storyInput.fill("KFC, I come to report");
    await storyInput.press("Enter");
    const unrelatedResult = await (await unrelatedTurn).json();
    assert.equal(
      unrelatedResult.kind,
      "clarification",
      "Unrelated text must not borrow a recognised phrase and commit a story action.",
    );
    assert.equal(
      unrelatedResult.scene.nodeId,
      "n01_door",
      "Unrelated text must leave the opening scene unchanged.",
    );
    assert.equal(unrelatedResult.scene.stats.honesty, 2);
    assert.equal(unrelatedResult.scene.memories.length, 0);
    await storyPage
      .getByText(/is unfamiliar in this court/i)
      .last()
      .waitFor();
    assert.equal(
      await storyPage.locator(".chat-line").count(),
      openingLines + 2,
      "The rejected message and the attendant's clarification must both appear in the transcript.",
    );
    assert.equal(
      await storyPage.locator(".stat-strip").innerText(),
      openingStats,
      "A clarification must not change the visible character standing.",
    );
    assert.equal(
      await storyPage.locator(".active-speaker").innerText(),
      "Palace eunuch",
      "The attendant must remain the speaker after unrelated input.",
    );

    const roleTurn = storyPage.waitForResponse(
      (response) =>
        response.url().includes("/turns") &&
        response.request().method() === "POST",
    );
    await storyInput.fill("Who are you?");
    await storyInput.press("Enter");
    const roleResult = await (await roleTurn).json();
    assert.equal(roleResult.kind, "help");
    assert.equal(roleResult.scene.nodeId, "n01_door");
    await storyPage
      .getByText(/person speaking in this scene is Palace eunuch/)
      .waitFor();

    const chestTurn = storyPage.waitForResponse(
      (response) =>
        response.url().includes("/turns") &&
        response.request().method() === "POST",
    );
    await storyInput.fill("What is on your chest?");
    await storyInput.press("Enter");
    const chestResult = await (await chestTurn).json();
    assert.equal(chestResult.kind, "help");
    assert.equal(chestResult.scene.nodeId, "n01_door");
    await storyPage
      .getByText(/wooden plaque and ordered for palace eunuchs/)
      .waitFor();

    const feelingTurn = storyPage.waitForResponse(
      (response) =>
        response.url().includes("/turns") &&
        response.request().method() === "POST",
    );
    await storyInput.fill("I am nervous");
    await storyInput.press("Enter");
    const feelingResult = await (await feelingTurn).json();
    assert.equal(feelingResult.kind, "clarification");
    assert.equal(feelingResult.scene.nodeId, "n01_door");
    await storyPage.getByText(/not a history test/).waitFor();
    await storyInput.fill("I come to report");
    await storyInput.press("Enter");
    await storyPage
      .getByText(/A new brush\. I can hear it from here/)
      .waitFor();
    assert.equal(
      await storyPage.locator(".active-speaker").innerText(),
      "King Yeonsangun",
      "The authored line must hand the conversation from the eunuch to the king.",
    );
    assert.equal(
      await storyPage.locator(".character-sprite").getAttribute("src"),
      "/assets/yeonsangun-king-interpretive.webp",
      "The speaker hand-off must replace the attendant portrait with the king portrait.",
    );
    const audienceBackground = await storyPage
      .locator(".world-scene")
      .evaluate((scene) => getComputedStyle(scene).backgroundImage);
    assert.ok(
      audienceBackground.includes("/assets/palace-audience-room.webp"),
      "The king's room must display the audience-room setting.",
    );
    assert.ok(
      !audienceBackground.includes(thresholdBackground) &&
        !audienceBackground.includes("/assets/palace-kitchen.webp"),
      "The king's room must not reuse the threshold or kitchen setting.",
    );
    const reducedMotionHandoff = storyPage.locator(".scene-handoff");
    await reducedMotionHandoff.waitFor();
    assert.equal(
      await reducedMotionHandoff.evaluate(
        (element) => getComputedStyle(element).animationName,
      ),
      "none",
      "Reduced-motion preferences must cut directly to the new room.",
    );
    assert.equal(
      await reducedMotionHandoff.evaluate(
        (element) => getComputedStyle(element).opacity,
      ),
      "0",
      "Reduced-motion preferences must not leave the previous room covering the new one.",
    );
    for (const viewport of [
      { name: "very narrow phone", width: 280, height: 480 },
      { name: "minimum phone", width: 320, height: 568 },
      { name: "small phone", width: 360, height: 640 },
      { name: "phone", width: 390, height: 844 },
      { name: "short phone", width: 375, height: 667 },
      { name: "short landscape", width: 844, height: 390 },
      { name: "narrow landscape", width: 667, height: 375 },
    ]) {
      await storyPage.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
      await assertSpeakerAndReplyFit(storyPage, viewport.name);
      if (viewport.width <= 320 && viewport.height > viewport.width) {
        const headClearance = await storyPage.evaluate(() => {
          const bounds = (selector) =>
            document.querySelector(selector).getBoundingClientRect();
          const hud = bounds(".game-hud");
          const panel = bounds(".dialogue-scene");
          const sprite = bounds(".character-sprite");
          const composer = bounds(".player-input-row");
          // The king portrait's eyes and face occupy this upper image band.
          const faceTop = sprite.top + sprite.height * 0.23;
          const faceBottom = sprite.top + sprite.height * 0.43;
          return {
            hudBottom: hud.bottom,
            panelTop: panel.top,
            panelBottom: panel.bottom,
            composerBottom: composer.bottom,
            faceTop,
            faceBottom,
            visibleFaceHeight:
              Math.min(faceBottom, panel.top) - Math.max(faceTop, hud.bottom),
          };
        });
        assert.ok(
          headClearance.visibleFaceHeight >= 18,
          `The king's face must remain visible between the HUD and dialogue panel at ${viewport.name}: ${JSON.stringify(headClearance)}`,
        );
        assert.ok(
          headClearance.composerBottom <= headClearance.panelBottom,
          `The composer must remain inside the dialogue panel at ${viewport.name}: ${JSON.stringify(headClearance)}`,
        );
      }
    }
    console.log(
      "PASS: Yeonsangun speaker hand-off stays visible at phone, short-phone, wide-landscape and narrow-landscape sizes.",
    );
    const storySprite = storyPage.locator(".character-sprite");
    assert.equal(
      await storySprite.count(),
      1,
      "The story must provide a portrait for its active speaker.",
    );
    await storySprite.evaluate(async (image) => {
      if (!image.complete) {
        await new Promise((resolve, reject) => {
          image.addEventListener("load", resolve, { once: true });
          image.addEventListener(
            "error",
            () => reject(new Error("The king portrait failed to load.")),
            { once: true },
          );
        });
      }
    });
    // The story episode shows two stats, which is the widest header content.
    for (const viewport of [
      { width: 280, height: 480 },
      { width: 320, height: 568 },
      { width: 360, height: 640 },
    ]) {
      await storyPage.setViewportSize(viewport);
      await storyPage.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      const layout = await storyPage.evaluate(() => {
        const mark = document.querySelector(".chapter-mark");
        const panel = document.querySelector(".dialogue-scene");
        const field = panel.querySelector("textarea");
        panel.scrollTop = 0;
        // Fallback fonts differ by platform, so also measure with wider text.
        field.style.letterSpacing = "0.06em";
        const wideTextScrollHeight = field.scrollHeight;
        const wideTextClientHeight = field.clientHeight;
        field.style.letterSpacing = "";
        // Text above the composer is taller with some fonts, so add height there too.
        const speaker = panel.querySelector(".speaker-line");
        speaker.style.paddingBottom = "24px";
        const tallTextOverflow =
          panel.querySelector(".player-input-row").getBoundingClientRect()
            .bottom - panel.getBoundingClientRect().bottom;
        speaker.style.paddingBottom = "";
        return {
          tallTextOverflow,
          wideTextScrollHeight,
          wideTextClientHeight,
          markClientWidth: mark.clientWidth,
          markScrollWidth: mark.scrollWidth,
          panelBottom: panel.getBoundingClientRect().bottom,
          composerBottom: panel
            .querySelector(".player-input-row")
            .getBoundingClientRect().bottom,
          fieldClientHeight: field.clientHeight,
          fieldScrollHeight: field.scrollHeight,
        };
      });
      const label = `${viewport.width}x${viewport.height}: ${JSON.stringify(layout)}`;
      const hud = await storyPage.locator(".game-hud").boundingBox();
      const scene = await storyPage.locator(".dialogue-scene").boundingBox();
      const sprite = await storySprite.boundingBox();
      // Brows to mouth span roughly 25% to 38% of this king portrait's height.
      const face = {
        top: sprite.y + sprite.height * 0.25,
        bottom: sprite.y + sprite.height * 0.38,
      };
      assert.ok(
        face.top >= hud.y + hud.height && face.bottom <= scene.y,
        `The king's face must sit between the HUD and the dialogue panel at ${viewport.width}x${viewport.height}: ${JSON.stringify({ face, hud, scene, sprite })}`,
      );
      assert.ok(
        layout.markScrollWidth <= layout.markClientWidth,
        `The chapter title must stay inside its own header box at ${label}`,
      );
      assert.ok(
        layout.composerBottom <= layout.panelBottom,
        `The composer must be fully visible inside the conversation panel at ${label}`,
      );
      assert.ok(
        layout.tallTextOverflow <= 0,
        `The composer must stay inside the panel when text above it is taller at ${label}`,
      );
      assert.ok(
        layout.fieldScrollHeight <= layout.fieldClientHeight,
        `The composer placeholder must not be cut off at ${label}`,
      );
      assert.ok(
        layout.wideTextScrollHeight <= layout.wideTextClientHeight,
        `The composer placeholder must fit with a wider fallback font at ${label}`,
      );
      if (viewport.width >= 320) {
        await assertSpeakerAndReplyFit(storyPage, `story ${viewport.width}px`);
      } else {
        // The story exchange is taller than a 280px transcript; the reply must still fit.
        const reply = await storyPage
          .locator(".chat-line.from-character")
          .last()
          .boundingBox();
        const log = await storyPage.locator(".chat-transcript").boundingBox();
        assert.ok(
          reply &&
            log &&
            reply.y >= log.y - 1 &&
            reply.y + reply.height <= log.y + log.height + 1,
          `The latest reply must be fully visible at ${label}`,
        );
      }
    }
    await storyPage.setViewportSize({ width: 390, height: 844 });
    await storyPage
      .getByRole("button", { name: "Open decision record, 1 decisions" })
      .click();
    await storyPage
      .getByRole("dialog", { name: "What they remember" })
      .getByText(/You told the eunuch you were there to record/)
      .waitFor();
    await storyPage
      .getByRole("button", { name: /Return to the conversation/ })
      .click();
    await storyInput.fill("Say you wrote the hour and who attended");
    await storyInput.press("Enter");
    await storyPage.getByText(/Hours and names/).waitFor();
    await storyInput.fill("Hand him the draft");
    await storyInput.press("Enter");
    await storyPage
      .getByText(/Now the account of this audience has to be written/)
      .waitFor();
    await storyInput.fill("Record what was said and done");
    await storyInput.press("Enter");
    await storyPage
      .getByText(/You write it down and give the page to the archive/)
      .waitFor();
    assert.equal(
      await storyPage.locator(".active-speaker").innerText(),
      "Narrator",
      "The authored historical route must reach its ending.",
    );
    await storyPage
      .getByRole("button", { name: "Open decision record, 4 decisions" })
      .click();
    const savedDecisions = storyPage
      .getByRole("dialog", { name: "What they remember" })
      .locator(".memory-list li");
    assert.equal(
      await savedDecisions.count(),
      4,
      "The decision record must retain all four choices in the completed arc.",
    );
    await savedDecisions
      .last()
      .getByText(/You wrote down what was said and done/)
      .waitFor();
    await storyPage
      .getByRole("button", { name: /Return to the conversation/ })
      .click();
    for (const viewport of [
      { name: "wide landscape", width: 844, height: 390 },
      { name: "short landscape", width: 667, height: 375 },
    ]) {
      await storyPage.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
      await storyPage.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      const scene = storyPage.locator(".dialogue-scene");
      const speaker = storyPage.locator(".speaker-line");
      const transcript = storyPage.locator(".chat-transcript");
      const latestReply = storyPage.locator(".chat-line.from-character").last();
      const replayAction = storyPage.getByRole("button", {
        name: "Replay this route",
      });
      const selectionAction = storyPage.getByRole("button", {
        name: "Return to chapter selection",
      });
      const nextChapterAction = storyPage.getByRole("button", {
        name: "Next chapter: A Line in the Annals",
      });
      const [
        sceneBox,
        speakerBox,
        transcriptBox,
        replyBox,
        replayBox,
        selectionBox,
        nextChapterBox,
        scrollTop,
      ] = await Promise.all([
        scene.boundingBox(),
        speaker.boundingBox(),
        transcript.boundingBox(),
        latestReply.boundingBox(),
        replayAction.boundingBox(),
        selectionAction.boundingBox(),
        nextChapterAction.boundingBox(),
        scene.evaluate((element) => element.scrollTop),
      ]);
      assert.ok(
        sceneBox &&
          speakerBox &&
          transcriptBox &&
          replyBox &&
          replayBox &&
          selectionBox &&
          nextChapterBox &&
          speakerBox.y >= sceneBox.y &&
          speakerBox.y + speakerBox.height <= sceneBox.y + sceneBox.height &&
          replyBox.y >= transcriptBox.y - 1 &&
          replyBox.y + replyBox.height <=
            transcriptBox.y + transcriptBox.height + 1 &&
          replayBox.y >= sceneBox.y &&
          replayBox.y + replayBox.height <= sceneBox.y + sceneBox.height &&
          replayBox.y + replayBox.height <= viewport.height &&
          selectionBox.y >= sceneBox.y &&
          selectionBox.y + selectionBox.height <=
            sceneBox.y + sceneBox.height &&
          selectionBox.y + selectionBox.height <= viewport.height &&
          nextChapterBox.y >= sceneBox.y &&
          nextChapterBox.y + nextChapterBox.height <=
            sceneBox.y + sceneBox.height &&
          nextChapterBox.y + nextChapterBox.height <= viewport.height &&
          scrollTop === 0,
        `The ending speaker, final narration, and replay/chapter navigation actions must remain visible without scrolling the whole dialogue panel at ${viewport.name}: ${JSON.stringify({ sceneBox, speakerBox, transcriptBox, replyBox, replayBox, selectionBox, nextChapterBox, scrollTop })}`,
      );
    }
    await storyPage
      .getByRole("button", { name: "Next chapter: A Line in the Annals" })
      .click();
    assert.equal(
      await storyPage
        .getByRole("button", { name: "A Line in the Annals" })
        .getAttribute("aria-pressed"),
      "true",
      "Continuing from an ending must preselect the next chapter in sequence.",
    );
    assert.equal(
      await storyPage.locator('.route-choice[aria-pressed="true"]').count(),
      1,
      "Continuing to the next chapter must preserve the finished route selection.",
    );
    assert.equal(
      await storyPage
        .getByRole("button", { name: "Resume this chapter" })
        .count(),
      0,
      "Selecting the next chapter must not mistake the finished chapter's save for a save in the next chapter.",
    );
    const completedFirstChapter = storyPage.locator(
      '.chapter-choice[data-episode-id="first-encounter"]',
    );
    assert.match(
      await completedFirstChapter.innerText(),
      /1 of 2 journeys complete/,
      "Finishing only the first of two authored routes must not label the whole chapter complete.",
    );
    await storyPage
      .getByRole("button", { name: "A Line in the Annals" })
      .waitFor();
    await completedFirstChapter.click();
    await storyPage
      .getByRole("button", {
        name: "Review ending for The recorder and the king · History-inspired fiction",
      })
      .waitFor();
    await storyPage
      .getByRole("button", {
        name: "Review ending for The recorder and the king · History-inspired fiction",
      })
      .click();
    await storyPage
      .getByRole("button", { name: "Replay this route" })
      .waitFor();
    assert.equal(
      await storyPage.locator(".active-speaker").innerText(),
      "Narrator",
      "Reviewing a completed route must restore its ending rather than restart it.",
    );
    await storyPage
      .getByRole("button", { name: "Return to chapter selection" })
      .click();
    assert.match(
      await storyPage
        .getByText(`1 of ${availableEpisodes.length * 2} journeys completed`, {
          exact: true,
        })
        .innerText(),
      new RegExp(`1 of ${availableEpisodes.length * 2} journeys completed`),
      "Returning from an ending must update campaign-wide route completion.",
    );
    await completedFirstChapter.waitFor();
    await completedFirstChapter.click();
    await storyPage
      .getByRole("button", {
        name: "Review ending for The recorder and the king · History-inspired fiction",
      })
      .click();
    await storyPage
      .getByRole("button", { name: "Replay this route" })
      .waitFor();
    await storyPage.getByRole("button", { name: "Replay this route" }).click();
    const replayDialog = storyPage.getByRole("dialog", {
      name: "Your last decision in this chapter is still saved.",
    });
    await replayDialog.waitFor();
    await replayDialog
      .getByRole("button", { name: "Cancel and keep my save" })
      .click();
    await storyPage
      .getByRole("button", { name: "Resume this chapter" })
      .waitFor();
    await storyPage.getByRole("button", { name: "Begin journey" }).click();
    await storyPage
      .getByRole("dialog", {
        name: "Your last decision in this chapter is still saved.",
      })
      .getByRole("button", { name: "Replace this chapter's save" })
      .click();
    await storyPage
      .getByText(/Wait\. Before the door opens, look at what hangs on my chest/)
      .waitFor();
    assert.equal(
      await storyPage.evaluate(() =>
        localStorage.getItem("joseon-game-completed-journeys"),
      ),
      "{}",
      "Confirming a replay must clear that route's completed status.",
    );
    assert.equal(
      await storyPage.locator(".active-speaker").innerText(),
      "Palace eunuch",
      "Replaying an ending must restart the same chapter and route after confirmation.",
    );
    assert.equal(
      await storyPage
        .getByRole("button", { name: "Open decision record, 0 decisions" })
        .count(),
      1,
      "A confirmed replay must begin with a fresh decision record.",
    );
    assert.deepEqual(
      storyErrors,
      [],
      "The completed Yeonsangun story must not produce browser runtime errors.",
    );
    await storyContext.close();
    console.log(
      "PASS: complete Yeonsangun historical route, typed hand-offs, 240-character input, mobile speaker/transcript geometry, saved four-choice recap, and ending.",
    );

    const annalsContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const annalsPage = await annalsContext.newPage();
    const annalsErrors = [];
    annalsPage.on("pageerror", (error) => annalsErrors.push(error.message));
    await annalsPage.goto(appUrl, { waitUntil: "networkidle" });
    await annalsPage
      .getByRole("button", { name: "A Line in the Annals" })
      .click();
    assert.equal(
      await annalsPage
        .getByRole("button", { name: "A Line in the Annals" })
        .getAttribute("data-episode-id"),
      "a-line-in-the-annals",
      "The selected chapter must expose its stable authored ID for evidence capture.",
    );
    await annalsPage
      .locator(".chapter-summary")
      .getByText(/Annals of King Yeonsangun record/)
      .waitFor();
    await annalsPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const annalsSources = annalsPage.getByRole("dialog", {
      name: "History and sources",
    });
    await annalsSources.waitFor();
    assert.match(
      await annalsSources.locator(".source-summary").innerText(),
      /11th day of the seventh lunar month in 1498/,
      "The selected chapter must show its dated historical framing before play.",
    );
    assert.equal(
      await annalsSources.locator(".source-list a").getAttribute("href"),
      "https://sillok.history.go.kr/id/kja_10407011_001",
      "The chapter's source panel must link directly to the cited primary entry.",
    );
    await annalsSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await annalsPage.getByRole("button", { name: "Begin journey" }).click();
    const annalsInput = annalsPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await annalsInput.fill("Record the order");
    await annalsInput.press("Enter");
    await annalsPage.getByText(/The senior historians object/).waitFor();
    await annalsInput.fill("Record the objection");
    await annalsInput.press("Enter");
    await annalsPage
      .getByText(/The Annals say the senior officials proposed selecting/)
      .waitFor();
    await annalsInput.fill("keep a private copy");
    await annalsInput.press("Enter");
    await annalsPage.getByText(/cannot tell what you mean/).waitFor();
    assert.match(
      await annalsPage.locator(".chat-line.from-character").last().innerText(),
      /cannot tell what you mean/,
      "An unavailable dramatic ending must ask for clarification without advancing the historical route.",
    );
    assert.equal(
      await annalsPage
        .getByRole("button", { name: "Return to chapter selection" })
        .count(),
      0,
      "A dramatic-only choice must not end the historical route.",
    );
    await annalsInput.fill("Index the order and objection together");
    await annalsInput.press("Enter");
    await annalsPage
      .getByText(/Your invented index keeps the command and the objection/)
      .waitFor();
    await annalsPage
      .getByRole("button", { name: "Return to chapter selection" })
      .click();
    await annalsPage
      .getByRole("button", { name: /Dramatic retelling/ })
      .click();
    await annalsPage.getByRole("button", { name: "Begin journey" }).click();
    await annalsPage.locator(".dialogue-scene").waitFor();
    assert.equal(
      await annalsPage.evaluate(
        () =>
          Object.keys(
            JSON.parse(
              localStorage.getItem("joseon-game-chapter-sessions") ?? "{}",
            ),
          ).filter((slot) => slot.startsWith("A Line in the Annals::")).length,
      ),
      2,
      "Historical and dramatic retellings must have independent save slots within the same chapter.",
    );
    await annalsInput.fill("Record the order");
    await annalsInput.press("Enter");
    await annalsPage.getByText(/The senior historians object/).waitFor();
    await annalsInput.fill("Record the objection");
    await annalsInput.press("Enter");
    await annalsPage
      .getByText(/The Annals say the senior officials proposed selecting/)
      .waitFor();
    await annalsInput.fill("keep a private copy");
    await annalsInput.press("Enter");
    await annalsPage.getByText(/Dramatic ending: you imagine/).waitFor();
    assert.deepEqual(
      annalsErrors,
      [],
      "The sourced archival chapter must not produce browser runtime errors.",
    );
    await annalsContext.close();

    const historiansContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const historiansPage = await historiansContext.newPage();
    const historiansErrors = [];
    historiansPage.on("pageerror", (error) =>
      historiansErrors.push(error.message),
    );
    await historiansPage.goto(appUrl, { waitUntil: "networkidle" });
    await historiansPage
      .getByRole("button", { name: "An Order to Attend" })
      .click();
    await historiansPage.getByRole("button", { name: "Begin journey" }).click();
    await historiansPage
      .getByText(/one line in the Annals gives an instruction/i)
      .waitFor();
    const historiansInput = historiansPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await historiansInput.fill("Only record what the entry says");
    await historiansInput.press("Enter");
    await historiansPage
      .getByText(/A careful heading can preserve the order/i)
      .waitFor();
    await historiansInput.fill("Leave open whether a banquet was held");
    await historiansInput.press("Enter");
    await historiansPage
      .getByText(/Your imagined index preserves the order as an order/i)
      .waitFor();
    assert.equal(
      await historiansPage.locator(".active-speaker").innerText(),
      "Narrator",
      "The sourced 1508 instruction must reach its authored ending.",
    );
    assert.deepEqual(
      historiansErrors,
      [],
      "The 1508 historian instruction must not produce browser runtime errors.",
    );
    await historiansContext.close();
    console.log(
      "PASS: 1508 historian-attendance chapter selection, mobile typed flow, and sourced ending.",
    );

    const weightContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const weightPage = await weightContext.newPage();
    const weightErrors = [];
    weightPage.on("pageerror", (error) => weightErrors.push(error.message));
    await weightPage.goto(appUrl, { waitUntil: "networkidle" });
    await weightPage
      .getByRole("button", { name: "The Weight of the Brush" })
      .click();
    await weightPage.getByRole("button", { name: "Begin journey" }).click();
    await weightPage.getByText(/another entry turns to their work/i).waitFor();
    const weightInput = weightPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await weightInput.fill(
      "Record talent and character as the stated standard",
    );
    await weightInput.press("Enter");
    await weightPage
      .getByText(/A standard tells us what the order values/i)
      .waitFor();
    await weightInput.fill("I will leave the selection open");
    await weightInput.press("Enter");
    await weightPage
      .getByText(/Your imagined index preserves the order's standard/i)
      .waitFor();
    assert.deepEqual(
      weightErrors,
      [],
      "The 1514 standards chapter must not produce browser runtime errors.",
    );
    await weightContext.close();
    console.log(
      "PASS: 1514 historian-selection chapter, mobile typed flow and sourced ending.",
    );

    const namesContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const namesPage = await namesContext.newPage();
    const namesErrors = [];
    namesPage.on("pageerror", (error) => namesErrors.push(error.message));
    await namesPage.goto(appUrl, { waitUntil: "networkidle" });
    await namesPage
      .getByRole("button", { name: "Three Names in the Register" })
      .click();
    await namesPage
      .locator(".chapter-summary")
      .getByText(/eighth day of the sixth lunar month of 1515/i)
      .waitFor();
    await namesPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const namesSources = namesPage.getByRole("dialog", {
      name: "History and sources",
    });
    await namesSources.waitFor();
    assert.equal(
      await namesSources.locator(".source-list a").getAttribute("href"),
      "https://sillok.history.go.kr/id/kka_11006008_002",
      "The 1515 recommendation must link directly to the cited primary entry.",
    );
    await namesSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await namesPage.getByRole("button", { name: "Begin journey" }).click();
    await namesPage
      .getByText(/Ahn Dang reporting a Sungkyunkwan recommendation/i)
      .waitFor();
    const namesInput = namesPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await namesInput.fill("Keep the recommendation and approval in order");
    await namesInput.press("Enter");
    await namesPage
      .getByText(
        /entry records the king's approval, then gives a separate assessment/i,
      )
      .waitFor();
    await namesInput.fill("Mark it as an attached historian's note");
    await namesInput.press("Enter");
    await namesPage
      .getByText(/Your imagined index keeps Sungkyunkwan's recommendation/i)
      .waitFor();
    assert.deepEqual(
      namesErrors,
      [],
      "The 1515 recommendation chapter must not produce browser runtime errors.",
    );
    await namesContext.close();
    console.log(
      "PASS: 1515 recommendation chapter, direct primary source, mobile route and distinction between decision and appended comment.",
    );

    const collegeContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const collegePage = await collegeContext.newPage();
    const collegeErrors = [];
    collegePage.on("pageerror", (error) => collegeErrors.push(error.message));
    await collegePage.goto(appUrl, { waitUntil: "networkidle" });
    await collegePage
      .getByRole("button", { name: "A Place in the College" })
      .click();
    await collegePage
      .locator(".chapter-summary")
      .getByText(/twenty-ninth day of the eighth lunar month of 1515/i)
      .waitFor();
    await collegePage
      .getByRole("button", { name: "History and sources" })
      .click();
    const collegeSources = collegePage.getByRole("dialog", {
      name: "History and sources",
    });
    await collegeSources.waitFor();
    assert.equal(
      await collegeSources.locator(".source-list a").getAttribute("href"),
      "https://sillok.history.go.kr/id/kka_11008029_002",
      "The appointment chapter must link directly to its cited primary entry.",
    );
    await collegeSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await collegePage.getByRole("button", { name: "Begin journey" }).click();
    await collegePage
      .getByText(/Kim Anguk for the Ministry of Rites/i)
      .waitFor();
    const collegeInput = collegePage.getByRole("textbox", {
      name: /Write your message/,
    });
    await collegeInput.fill("Keep all three appointments with their offices");
    await collegeInput.press("Enter");
    await collegePage
      .getByText(/The appended comments describe Kim Anguk and Cho Bang-eon/i)
      .waitFor();
    await collegeInput.fill("Do not extend the comments to Cho Gwangjo");
    await collegeInput.press("Enter");
    await collegePage
      .getByText(
        /The entry does not use those comments to explain Cho Gwangjo's appointment/i,
      )
      .waitFor();
    assert.deepEqual(
      collegeErrors,
      [],
      "The 1515 appointment chapter must not produce browser runtime errors.",
    );
    await collegeContext.close();
    console.log(
      "PASS: 1515 appointments chapter, direct primary source, mobile typed historical route and careful note attribution.",
    );

    const affairsContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const affairsPage = await affairsContext.newPage();
    const affairsErrors = [];
    affairsPage.on("pageerror", (error) => affairsErrors.push(error.message));
    await affairsPage.goto(appUrl, { waitUntil: "networkidle" });
    await affairsPage
      .getByRole("button", { name: "Study Among the Daily Affairs" })
      .click();
    await affairsPage
      .locator(".chapter-summary")
      .getByText(/12 December 1516/i)
      .waitFor();
    await affairsPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const affairsSources = affairsPage.getByRole("dialog", {
      name: "History and sources",
    });
    await affairsSources.waitFor();
    assert.deepEqual(
      await affairsSources
        .locator(".source-list a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
      [
        "https://sillok.history.go.kr/id/kka_11112012_003",
        "https://sillok.history.go.kr/id/kka_11112012_004",
      ],
      "The lecture chapter must link to both dated Annals entries.",
    );
    await affairsSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await affairsPage.getByRole("button", { name: "Begin journey" }).click();
    await affairsPage
      .getByText(/The officials debate how study fits daily work/i)
      .waitFor();
    const affairsInput = affairsPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await affairsInput.fill("Link learning and public affairs");
    await affairsInput.press("Enter");
    await affairsPage
      .getByText(/Another entry dated the same day records the king asking/i)
      .waitFor();
    await affairsInput.fill("Preserve the clarification");
    await affairsInput.press("Enter");
    await affairsPage
      .getByText(
        /preserving the Secretariat's clarification and the king's final qualification/i,
      )
      .waitFor();
    assert.deepEqual(
      affairsErrors,
      [],
      "The 1516 lecture chapter must not produce browser runtime errors.",
    );
    await affairsContext.close();
    console.log(
      "PASS: 1516 lecture chapter, both direct sources, mobile typed historical route and king's qualification.",
    );

    const scholarsContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const scholarsPage = await scholarsContext.newPage();
    const scholarsErrors = [];
    scholarsPage.on("pageerror", (error) => scholarsErrors.push(error.message));
    await scholarsPage.goto(appUrl, { waitUntil: "networkidle" });
    await scholarsPage
      .getByRole("button", { name: "Summoning the Unseen Scholars" })
      .click();
    await scholarsPage
      .locator(".chapter-summary")
      .getByText(/20 August 1517/i)
      .waitFor();
    await scholarsPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const scholarsSources = scholarsPage.getByRole("dialog", {
      name: "History and sources",
    });
    await scholarsSources.waitFor();
    assert.deepEqual(
      await scholarsSources
        .locator(".source-list a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
      ["https://sillok.history.go.kr/id/kka_11208020_001"],
      "The scholar chapter must link directly to its dated Annals entry.",
    );
    await scholarsSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await scholarsPage.getByRole("button", { name: "Begin journey" }).click();
    const scholarsInput = scholarsPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await scholarsInput.fill("Mark that Cho proposed an examination");
    await scholarsInput.press("Enter");
    await scholarsPage
      .getByText(/Choi Suk-saeng cautions that those who came merely/i)
      .waitFor();
    await scholarsInput.fill(
      "Record that Shin proposed an order and the king agreed",
    );
    await scholarsInput.press("Enter");
    await scholarsPage
      .getByText(/does not turn either proposal into a completed examination/i)
      .waitFor();
    assert.deepEqual(
      scholarsErrors,
      [],
      "The 1517 scholar chapter must not produce browser runtime errors.",
    );
    await scholarsContext.close();
    console.log(
      "PASS: 1517 scholars chapter, direct source, mobile typed historical route and proposed-versus-completed distinction.",
    );

    const missionContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const missionPage = await missionContext.newPage();
    const missionErrors = [];
    missionPage.on("pageerror", (error) => missionErrors.push(error.message));
    await missionPage.goto(appUrl, { waitUntil: "networkidle" });
    await missionPage
      .getByRole("button", { name: "A Mission Not Sent" })
      .click();
    await missionPage
      .locator(".chapter-content-note")
      .getByText(/proposed military capture and the risk of border conflict/i)
      .waitFor();
    await missionPage
      .locator(".chapter-summary")
      .getByText(/17 August 1518/i)
      .waitFor();
    await missionPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const missionSources = missionPage.getByRole("dialog", {
      name: "History and sources",
    });
    await missionSources.waitFor();
    assert.deepEqual(
      await missionSources
        .locator(".source-list a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
      [
        "https://sillok.history.go.kr/id/kka_11308017_001",
        "https://sillok.history.go.kr/id/kka_11308017_002",
      ],
      "The mission chapter must link directly to both dated Annals entries.",
    );
    await missionSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await missionPage.getByRole("button", { name: "Begin journey" }).click();
    const missionInput = missionPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await missionInput.fill(
      "Record that the king ordered another consultation",
    );
    await missionInput.press("Enter");
    await missionPage
      .getByText(
        /the king says their view agrees with his: Yi Jibang is not to be sent/i,
      )
      .waitFor();
    await missionInput.fill(
      "Record the king's decision after the censors' memorial",
    );
    await missionInput.press("Enter");
    await missionPage.getByText(/decision not to send Yi Jibang/i).waitFor();
    assert.deepEqual(
      missionErrors,
      [],
      "The 1518 decision chapter must not produce browser runtime errors.",
    );
    await missionContext.close();
    console.log(
      "PASS: 1518 decision chapter, pre-play content note, both direct sources, mobile typed historical route and two-entry outcome.",
    );

    const accountContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const accountPage = await accountContext.newPage();
    const accountErrors = [];
    accountPage.on("pageerror", (error) => accountErrors.push(error.message));
    await accountPage.goto(appUrl, { waitUntil: "networkidle" });
    await accountPage
      .getByRole("button", { name: "The King's Account" })
      .click();
    await accountPage
      .locator(".chapter-content-note")
      .getByText(
        /1519 court purge, imprisonment and proposed severe punishments/i,
      )
      .waitFor();
    await accountPage
      .locator(".chapter-summary")
      .getByText(/Three entries follow the 1519 court purge/i)
      .waitFor();
    await accountPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const accountSources = accountPage.getByRole("dialog", {
      name: "History and sources",
    });
    await accountSources.waitFor();
    assert.deepEqual(
      await accountSources
        .locator(".source-list a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
      [
        "https://sillok.history.go.kr/id/kka_11411016_011",
        "https://sillok.history.go.kr/id/kka_11412014_002",
        "https://sillok.history.go.kr/id/kka_11412027_001",
      ],
      "The king's account chapter must link to all three dated Annals entries.",
    );
    await accountSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await accountPage
      .getByRole("button", { name: /History-inspired fiction \(prototype\)/ })
      .click();
    await accountPage.locator(".begin-button:not(:disabled)").click();
    const accountInput = accountPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await accountInput.fill(
      "Mark the grave penalty as proposed under a legal analogy, not as the outcome recorded here",
    );
    await accountInput.press("Enter");
    await accountPage
      .getByText(/On 14 December, Chief Inspector Yi Hang/i)
      .waitFor();
    await accountInput.fill(
      "Keep Jungjong's warning against punishing an entire group beside the demand",
    );
    await accountInput.press("Enter");
    await accountPage
      .getByText(/On 27 December, Jungjong's proclamation/i)
      .waitFor();
    await accountInput.fill(
      "Record the king's later admission about his promotions",
    );
    await accountInput.press("Enter");
    await accountPage
      .getByText(/retrospective account; your index cannot turn it into/i)
      .waitFor();
    assert.deepEqual(
      accountErrors,
      [],
      "The 1519 historical account chapter must not produce browser errors.",
    );
    await accountContext.close();

    const accountDramaContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const accountDramaPage = await accountDramaContext.newPage();
    await accountDramaPage.goto(appUrl, { waitUntil: "networkidle" });
    await accountDramaPage
      .getByRole("button", { name: "The King's Account" })
      .click();
    await accountDramaPage
      .getByRole("button", { name: "Dramatic retelling" })
      .click();
    await accountDramaPage.locator(".begin-button:not(:disabled)").click();
    const accountDramaInput = accountDramaPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await accountDramaInput.fill(
      "Mark the grave penalty as proposed under a legal analogy, not as the outcome recorded here",
    );
    await accountDramaInput.press("Enter");
    await accountDramaPage
      .getByText(/On 14 December, Chief Inspector Yi Hang/i)
      .waitFor();
    await accountDramaInput.fill(
      "Attribute the call for wider punishment to Chief Inspector Yi Hang",
    );
    await accountDramaInput.press("Enter");
    await accountDramaPage
      .getByText(/On 27 December, Jungjong's proclamation/i)
      .waitFor();
    await accountDramaInput.fill(
      "Add a fictional margin asking what these court records leave unresolved",
    );
    await accountDramaInput.press("Enter");
    await accountDramaPage
      .getByText(/The Annals do not record this question/i)
      .waitFor();
    await accountDramaContext.close();
    console.log(
      "PASS: 1519 court-purge chapter, pre-play content note, three sources, mobile historical route through all three entries, and labelled dramatic question.",
    );
    console.log(
      "PASS: sourced 1498 archival chapter, selected chapter preview, direct primary-source link, historical route guard and dramatic-only ending.",
    );

    const labourContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const labourPage = await labourContext.newPage();
    const labourErrors = [];
    labourPage.on("pageerror", (error) => labourErrors.push(error.message));
    await labourPage.goto(appUrl, { waitUntil: "networkidle" });
    await labourPage
      .getByRole("button", { name: "Five Hundred for the Hall" })
      .click();
    await labourPage
      .locator(".chapter-summary")
      .getByText(/On the fifth day of the third lunar month in 1502/)
      .waitFor();
    await labourPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const labourSources = labourPage.getByRole("dialog", {
      name: "History and sources",
    });
    await labourSources.waitFor();
    assert.equal(
      await labourSources.locator(".source-list a").getAttribute("href"),
      "https://sillok.history.go.kr/id/kja_10803005_001",
      "The fourth chapter must expose its exact primary source.",
    );
    await labourSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await labourPage.getByRole("button", { name: "Begin journey" }).click();
    const labourInput = labourPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await labourInput.fill("Start with five hundred");
    await labourInput.press("Enter");
    await labourPage
      .getByText(/The officials' explanation and the king's approval/)
      .waitFor();
    await labourInput.fill(
      "Keep the request beside its stated reason and approval",
    );
    await labourInput.press("Enter");
    await labourPage
      .getByText(
        /Your imagined index keeps the request, its stated reason and the approval together/,
      )
      .waitFor();
    await labourPage
      .getByRole("button", { name: "Return to chapter selection" })
      .click();
    await labourPage
      .getByRole("button", { name: /Dramatic retelling/ })
      .click();
    await labourPage.getByRole("button", { name: "Begin journey" }).click();
    await labourInput.fill("Start with five hundred");
    await labourInput.press("Enter");
    await labourPage
      .locator('.stat-value[aria-label^="Candour: 3 out of 5."]')
      .waitFor();
    await labourInput.fill("Question what happened to the workers");
    await labourInput.press("Enter");
    await labourPage
      .getByText(/Dramatic ending: your private margin asks what lies outside/)
      .waitFor();
    assert.deepEqual(
      labourErrors,
      [],
      "The labour chapter's complete route flows must not produce browser errors.",
    );
    await labourContext.close();
    console.log(
      "PASS: sourced 1502 palace-labour chapter, primary-source link, historical ending, and condition-gated dramatic ending.",
    );

    const tenMattersContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const tenMattersPage = await tenMattersContext.newPage();
    const tenMattersErrors = [];
    tenMattersPage.on("pageerror", (error) =>
      tenMattersErrors.push(error.message),
    );
    await tenMattersPage.goto(appUrl, { waitUntil: "networkidle" });
    await tenMattersPage
      .getByRole("button", { name: "Ten Matters Before the Throne" })
      .click();
    await tenMattersPage
      .locator(".chapter-summary")
      .getByText(/nineteenth day of the second lunar month of 1503/i)
      .waitFor();
    await tenMattersPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const tenMattersSources = tenMattersPage.getByRole("dialog", {
      name: "History and sources",
    });
    await tenMattersSources.waitFor();
    assert.equal(
      await tenMattersSources.locator(".source-list a").getAttribute("href"),
      "https://sillok.history.go.kr/id/kja_10902019_006",
      "The 1503 chapter must expose the cited memorial entry.",
    );
    await tenMattersSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await tenMattersPage.getByRole("button", { name: "Begin journey" }).click();
    const tenMattersInput = tenMattersPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await tenMattersInput.fill("Lead with remonstrance");
    await tenMattersInput.press("Enter");
    await tenMattersPage.getByText(/The memorial argues its case/).waitFor();
    await tenMattersInput.fill("Label them as the memorialists' arguments");
    await tenMattersInput.press("Enter");
    await tenMattersPage
      .getByText(/does not provide a royal answer/i)
      .waitFor();
    await tenMattersPage
      .getByRole("button", { name: "Return to chapter selection" })
      .click();
    const dramaticRoute = tenMattersPage.getByRole("button", {
      name: /Dramatic retelling/,
    });
    await dramaticRoute.click();
    await tenMattersPage.waitForFunction(() =>
      document
        .querySelector('.route-choice[aria-pressed="true"]')
        ?.textContent?.includes("Dramatic retelling"),
    );
    await tenMattersPage.getByRole("button", { name: "Begin journey" }).click();
    await tenMattersPage
      .locator(".speaker-line small")
      .getByText("Dramatic retelling")
      .waitFor();
    await tenMattersInput.fill("Lead with remonstrance");
    await tenMattersInput.press("Enter");
    await tenMattersPage.getByText(/The memorial argues its case/).waitFor();
    await tenMattersInput.fill("Question what happened after submission");
    await tenMattersInput.press("Enter");
    await tenMattersPage.getByText(/no such note is documented/i).waitFor();
    assert.deepEqual(
      tenMattersErrors,
      [],
      "The sourced memorial chapter must not produce browser runtime errors.",
    );
    await tenMattersContext.close();
    console.log(
      "PASS: sourced 1503 ten-matters memorial, primary source, attributed petition claims, unanswered historical route, and dramatic-only margin.",
    );

    const dayWasKeptContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const dayWasKeptPage = await dayWasKeptContext.newPage();
    const dayWasKeptErrors = [];
    dayWasKeptPage.on("pageerror", (error) =>
      dayWasKeptErrors.push(error.message),
    );
    await dayWasKeptPage.goto(appUrl, { waitUntil: "networkidle" });
    await dayWasKeptPage
      .getByRole("button", { name: "The Day Was Kept" })
      .click();
    await dayWasKeptPage
      .locator(".chapter-summary")
      .getByText(/thirteenth day of the fourth lunar month in 1505/i)
      .waitFor();
    await dayWasKeptPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const dayWasKeptSources = dayWasKeptPage.getByRole("dialog", {
      name: "History and sources",
    });
    await dayWasKeptSources.waitFor();
    assert.equal(
      await dayWasKeptSources.locator(".source-list a").getAttribute("href"),
      "https://sillok.history.go.kr/id/kja_11104013_003",
      "The 1505 chapter must expose the exact primary entry behind its summary.",
    );
    await dayWasKeptSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await dayWasKeptPage.getByRole("button", { name: "Begin journey" }).click();
    const dayWasKeptInput = dayWasKeptPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await dayWasKeptInput.fill("Lead with the question of virtue");
    await dayWasKeptInput.press("Enter");
    await dayWasKeptPage
      .getByText(/The entry says the officials approved/)
      .waitFor();
    await dayWasKeptInput.fill("Keep the whole sequence together");
    await dayWasKeptInput.press("Enter");
    await dayWasKeptPage
      .getByText(/does not state why that later change occurred/i)
      .waitFor();
    assert.deepEqual(
      dayWasKeptErrors,
      [],
      "The sourced 1505 chapter must not produce browser runtime errors.",
    );
    await dayWasKeptContext.close();

    const dayWasKeptDramaContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const dayWasKeptDramaPage = await dayWasKeptDramaContext.newPage();
    const dayWasKeptDramaErrors = [];
    dayWasKeptDramaPage.on("pageerror", (error) =>
      dayWasKeptDramaErrors.push(error.message),
    );
    await dayWasKeptDramaPage.goto(appUrl, { waitUntil: "networkidle" });
    await dayWasKeptDramaPage
      .getByRole("button", { name: "The Day Was Kept" })
      .click();
    await dayWasKeptDramaPage
      .getByRole("button", { name: /Dramatic retelling/ })
      .click();
    await dayWasKeptDramaPage.waitForFunction(() =>
      document
        .querySelector('.route-choice[aria-pressed="true"]')
        ?.textContent?.includes("Dramatic retelling"),
    );
    await dayWasKeptDramaPage
      .getByRole("button", { name: "Begin journey" })
      .click();
    await dayWasKeptDramaPage
      .locator(".speaker-line small")
      .getByText("Dramatic retelling")
      .waitFor();
    const dayWasKeptDramaInput = dayWasKeptDramaPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await dayWasKeptDramaInput.fill("Lead with the question of virtue");
    await dayWasKeptDramaInput.press("Enter");
    await dayWasKeptDramaPage
      .getByText(/The entry says the officials approved/)
      .waitFor();
    await dayWasKeptDramaInput.fill("Ask what the assent leaves unsaid");
    await dayWasKeptDramaInput.press("Enter");
    await dayWasKeptDramaPage
      .getByText(/No such question is recorded/i)
      .waitFor();
    assert.deepEqual(
      dayWasKeptDramaErrors,
      [],
      "The dramatic margin must not produce browser runtime errors.",
    );
    await dayWasKeptDramaContext.close();
    console.log(
      "PASS: sourced 1505 observance chapter, exact source link, proposal and retrospective sequence, and dramatic-only imagined margin.",
    );

    const lastEntryContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const lastEntryPage = await lastEntryContext.newPage();
    const lastEntryErrors = [];
    lastEntryPage.on("pageerror", (error) =>
      lastEntryErrors.push(error.message),
    );
    await lastEntryPage.goto(appUrl, { waitUntil: "networkidle" });
    await lastEntryPage.getByRole("button", { name: "The Last Entry" }).click();
    await lastEntryPage
      .locator(".chapter-summary")
      .getByText(/second day of the ninth lunar month of 1506/i)
      .waitFor();
    await lastEntryPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const lastEntrySources = lastEntryPage.getByRole("dialog", {
      name: "History and sources",
    });
    await lastEntrySources.waitFor();
    assert.equal(
      await lastEntrySources.locator(".source-list a").getAttribute("href"),
      "https://sillok.history.go.kr/id/kja_11209002_001",
      "The final chapter must expose the primary entry for the second day of the ninth lunar month of 1506.",
    );
    await lastEntrySources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await lastEntryPage.getByRole("button", { name: "Begin journey" }).click();
    const lastEntryInput = lastEntryPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await lastEntryInput.fill("Begin with the former king");
    await lastEntryInput.press("Enter");
    await lastEntryPage
      .getByText(/One dated entry holds both changes/)
      .waitFor();
    await lastEntryInput.fill("Keep both events together");
    await lastEntryInput.press("Enter");
    await lastEntryPage
      .getByText(/keeps the enthronement and the transfer on the same page/i)
      .waitFor();
    await lastEntryPage
      .getByRole("button", { name: "Return to chapter selection" })
      .click();
    await lastEntryPage
      .getByRole("button", { name: /Dramatic retelling/ })
      .click();
    await lastEntryPage.getByRole("button", { name: "Begin journey" }).click();
    await lastEntryInput.fill("Begin with the former king");
    await lastEntryInput.press("Enter");
    await lastEntryPage
      .getByText(/One dated entry holds both changes/)
      .waitFor();
    await lastEntryInput.fill("Mark this as the court's account");
    await lastEntryInput.press("Enter");
    await lastEntryPage.getByText(/no such note is documented/i).waitFor();
    await lastEntryPage
      .getByRole("button", { name: "Next chapter: A Measure of Mourning" })
      .click();
    await lastEntryPage.locator(".title-screen").waitFor();
    await lastEntryPage
      .getByRole("button", { name: "A Measure of Mourning" })
      .waitFor();
    await lastEntryPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const mourningSources = lastEntryPage.getByRole("dialog", {
      name: "History and sources",
    });
    await mourningSources.waitFor();
    assert.deepEqual(
      await mourningSources
        .locator(".source-list a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
      [
        "https://sillok.history.go.kr/id/kka_10111007_004",
        "https://sillok.history.go.kr/id/kka_10111008_002",
      ],
      "The sequel must expose both primary entries behind the illness report and funeral debate.",
    );
    await mourningSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await lastEntryPage.getByRole("button", { name: "Begin journey" }).click();
    const mourningInput = lastEntryPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await mourningInput.fill("Mark it as a report from Gyodong");
    await mourningInput.press("Enter");
    await lastEntryPage.getByText(/The next day's entry reports/).waitFor();
    await mourningInput.fill("Keep the debate and decision together");
    await mourningInput.press("Enter");
    await lastEntryPage
      .getByText(/keeps the illness report, the reported day of death/i)
      .waitFor();
    await lastEntryPage
      .getByRole("button", { name: "Next chapter: The Straight Brush" })
      .click();
    await lastEntryPage.locator(".title-screen").waitFor();
    await lastEntryPage
      .getByRole("button", { name: "The Straight Brush" })
      .click();
    await lastEntryPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const brushSources = lastEntryPage.getByRole("dialog", {
      name: "History and sources",
    });
    assert.deepEqual(
      await brushSources
        .locator(".source-list a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
      [
        "https://sillok.history.go.kr/id/kka_10204011_005",
        "https://sillok.history.go.kr/id/kka_10206002_006",
      ],
      "The next chapter must expose both primary entries about the compiler appointments and history office.",
    );
    await brushSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await lastEntryPage.getByRole("button", { name: "Begin journey" }).click();
    const brushInput = lastEntryPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await brushInput.fill("Record the concern about favour and impartiality");
    await brushInput.press("Enter");
    await lastEntryPage
      .getByText(/A later entry says the history office/)
      .waitFor();
    await brushInput.fill(
      "Keep the April appointment and June opening separate",
    );
    await brushInput.press("Enter");
    await lastEntryPage
      .getByText(/keeps the appointment request of the fourth lunar month/i)
      .waitFor();
    assert.deepEqual(
      lastEntryErrors,
      [],
      "The chapter transition and sequel must not produce browser runtime errors.",
    );
    assert.deepEqual(
      lastEntryErrors,
      [],
      "The sourced 1506 conclusion must not produce browser runtime errors.",
    );
    await lastEntryContext.close();
    console.log(
      "PASS: sourced 1506 and 1507 chapter transitions, paired primary sources and witnessed-report distinctions.",
    );

    const reportContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const reportPage = await reportContext.newPage();
    const reportErrors = [];
    reportPage.on("pageerror", (error) => reportErrors.push(error.message));
    await reportPage.goto(appUrl, { waitUntil: "networkidle" });
    await reportPage
      .getByRole("button", { name: "A Question in the Hall" })
      .click();
    assert.match(
      await reportPage.locator(".chapter-content-note").innerText(),
      /death sentence and suicide/i,
      "The sensitive subject must be disclosed before the player begins.",
    );
    await reportPage
      .getByRole("button", { name: "History and sources" })
      .click();
    const reportSources = reportPage.getByRole("dialog", {
      name: "History and sources",
    });
    await reportSources.waitFor();
    assert.equal(
      await reportSources.locator(".source-list a").getAttribute("href"),
      "https://sillok.history.go.kr/id/kja_11004009_006",
      "The chapter's history panel must open its cited primary entry.",
    );
    await reportSources
      .getByRole("button", { name: "Return to the game" })
      .click();
    await reportPage.getByRole("button", { name: "Begin journey" }).click();
    const reportInput = reportPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await reportInput.fill("Record the date and official first");
    await reportInput.press("Enter");
    await reportPage
      .getByText(/The same entry says the king asked about Yi's demeanour/)
      .waitFor();
    await reportInput.fill("Keep the inquiry and answer together");
    await reportInput.press("Enter");
    await reportPage
      .getByText(
        /Your invented abstract keeps the inquiry and answer side by side/,
      )
      .waitFor();
    assert.equal(
      await reportPage
        .getByRole("button", { name: "Return to chapter selection" })
        .count(),
      1,
      "The historical report chapter must reach its sourced ending.",
    );
    await reportPage
      .getByRole("button", { name: "Return to chapter selection" })
      .click();
    await reportPage
      .getByRole("button", { name: /Dramatic retelling/ })
      .click();
    await reportPage.getByRole("button", { name: "Begin journey" }).click();
    await reportInput.fill("Record the date and official first");
    await reportInput.press("Enter");
    await reportPage
      .locator('.stat-value[aria-label^="Candour: 3 out of 5."]')
      .waitFor();
    await reportPage
      .locator(".speaker-line small")
      .getByText("Dramatic retelling")
      .waitFor();
    await reportInput.fill("Add a private question");
    await reportInput.press("Enter");
    await reportPage
      .getByText(/Dramatic ending: your private margin/)
      .waitFor();
    assert.deepEqual(
      reportErrors,
      [],
      "The sourced report chapter must not produce browser runtime errors.",
    );
    await reportContext.close();
    console.log(
      "PASS: 1504 report chapter discloses its subject before play, links its primary source, and completes its historical and dramatic routes.",
    );

    const motionContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "no-preference",
    });
    const motionPage = await motionContext.newPage();
    const motionErrors = [];
    motionPage.on("pageerror", (error) => motionErrors.push(error.message));
    await motionPage.goto(appUrl, { waitUntil: "networkidle" });
    await motionPage
      .getByRole("button", { name: /History-inspired fiction/ })
      .click();
    await motionPage.getByRole("button", { name: "Begin journey" }).click();
    const motionInput = motionPage.getByRole("textbox", {
      name: /Write your message/,
    });
    await motionInput.fill("Your Majesty, I come to report.");
    await motionInput.press("Enter");
    await motionPage
      .getByText(/A new brush\. I can hear it from here/)
      .waitFor();
    const thresholdHandoff = motionPage.locator(".scene-handoff");
    await thresholdHandoff.waitFor();
    assert.ok(
      await thresholdHandoff.evaluate((element) =>
        Boolean(
          element.compareDocumentPosition(
            document.querySelector(".world-shade"),
          ) & Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ),
      "The world shade must paint over both the current and previous room.",
    );
    assert.match(
      await thresholdHandoff.evaluate(
        (element) => getComputedStyle(element).animationName,
      ),
      /scene-handoff-fade/,
      "The attendant-to-king hand-off must crossfade the threshold into the audience room.",
    );
    assert.ok(
      (
        await thresholdHandoff.evaluate(
          (element) => getComputedStyle(element).backgroundImage,
        )
      ).includes("/assets/yeonsangun-threshold.webp"),
      "The hand-off must retain the threshold image while the audience room appears.",
    );
    assert.equal(
      await thresholdHandoff.evaluate(
        (element) => getComputedStyle(element).animationPlayState,
      ),
      "running",
      "The scene hand-off must move when the story is playing.",
    );
    assert.equal(
      await thresholdHandoff.evaluate(
        (element) => getComputedStyle(element, "::after").animationPlayState,
      ),
      "running",
      "The light crossing the threshold must move with the scene.",
    );
    const slowMotionStyle = await motionPage.addStyleTag({
      content:
        ".scene-handoff, .scene-handoff::after { animation-duration: 4s !important; }",
    });
    await motionPage.evaluate(() => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => document.documentElement.dataset.testVisibility ?? "visible",
      });
      document.documentElement.dataset.testVisibility = "hidden";
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await motionPage.waitForFunction(() => {
      const shell = document.querySelector(".game-shell");
      const handoff = document.querySelector(".scene-handoff");
      return (
        shell?.classList.contains("is-page-hidden") &&
        handoff?.getAnimations()[0]?.playState === "paused"
      );
    });
    assert.equal(
      await motionPage
        .locator(".world-scene")
        .evaluate((element) => getComputedStyle(element).animationPlayState),
      "paused",
      "The ambient scene drift must stop when the game tab is hidden.",
    );
    assert.equal(
      await thresholdHandoff.evaluate(
        (element) => getComputedStyle(element, "::after").animationPlayState,
      ),
      "paused",
      "The threshold light must stop when the game tab is hidden.",
    );
    await motionPage.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    const hiddenHandoffTime = await thresholdHandoff.evaluate(
      (element) => element.getAnimations()[0]?.currentTime,
    );
    await motionPage.waitForTimeout(180);
    assert.ok(
      Math.abs(
        (await thresholdHandoff.evaluate(
          (element) => element.getAnimations()[0]?.currentTime,
        )) - hiddenHandoffTime,
      ) < 0.1,
      "The transition timeline must not advance while the tab is hidden.",
    );
    await motionPage.evaluate(() => {
      document.documentElement.dataset.testVisibility = "visible";
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await motionPage.waitForFunction(() => {
      const shell = document.querySelector(".game-shell");
      const handoff = document.querySelector(".scene-handoff");
      return (
        !shell?.classList.contains("is-page-hidden") &&
        handoff?.getAnimations()[0]?.playState === "running"
      );
    });
    const resumedHandoffTime = await thresholdHandoff.evaluate(
      (element) => element.getAnimations()[0]?.currentTime,
    );
    await motionPage.waitForTimeout(120);
    assert.ok(
      (await thresholdHandoff.evaluate(
        (element) => element.getAnimations()[0]?.currentTime,
      )) > resumedHandoffTime,
      "The transition must resume from its saved time when the tab becomes visible.",
    );
    await slowMotionStyle.evaluate((element) => element.remove());
    await motionPage.getByRole("button", { name: "Pause game" }).click();
    await motionPage
      .getByRole("dialog", { name: "The court waits." })
      .waitFor();
    await motionPage.waitForFunction(() => {
      const handoff = document.querySelector(".scene-handoff");
      return (
        handoff?.getAnimations()[0]?.playState === "paused" &&
        getComputedStyle(handoff).animationPlayState === "paused"
      );
    });
    await motionPage.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    const pausedAnimationTime = await thresholdHandoff.evaluate(
      (element) => element.getAnimations()[0]?.currentTime,
    );
    await motionPage.waitForTimeout(120);
    assert.equal(
      await thresholdHandoff.evaluate(
        (element) => getComputedStyle(element).animationPlayState,
      ),
      "paused",
      "Pausing the story must freeze the scene hand-off.",
    );
    assert.ok(
      Math.abs(
        (await thresholdHandoff.evaluate(
          (element) => element.getAnimations()[0]?.currentTime,
        )) - pausedAnimationTime,
      ) < 0.1,
      "The hand-off animation time must stay fixed while the pause screen is open.",
    );
    assert.equal(
      await thresholdHandoff.evaluate(
        (element) => getComputedStyle(element, "::after").animationPlayState,
      ),
      "paused",
      "The moving light must stay fixed while the pause screen is open.",
    );
    await motionPage.getByRole("button", { name: "Continue story" }).click();
    await motionPage.waitForFunction(() => {
      const layer = document.querySelector(".scene-handoff");
      return layer && getComputedStyle(layer).opacity === "0";
    });
    assert.deepEqual(
      motionErrors,
      [],
      "The animated scene hand-off must not produce browser errors.",
    );
    await motionContext.close();
    console.log(
      "PASS: threshold-to-audience hand-off crossfades and shifts the light; hidden-tab and manual pauses freeze it, visibility restores motion and reduced motion cuts directly.",
    );

    const dramaContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const dramaPage = await dramaContext.newPage();
    const dramaErrors = [];
    dramaPage.on("pageerror", (error) => dramaErrors.push(error.message));
    await dramaPage.goto(appUrl, { waitUntil: "networkidle" });
    const dramaRoute = dramaPage.getByRole("button", {
      name: /Dramatic retelling/,
    });
    await dramaRoute.click();
    assert.equal(
      await dramaRoute.getAttribute("aria-pressed"),
      "true",
      "The dramatic route must be selectable from the title screen.",
    );
    await dramaPage.getByRole("button", { name: "Begin journey" }).click();
    await dramaPage.locator(".dialogue-scene").waitFor();
    const dramaInput = dramaPage.getByRole("textbox", {
      name: /Write your message/,
    });
    for (const [message, reply] of [
      ["I will write the truth", /A new brush\. I can hear it from here/],
      ["The time and who came", /Hours and names/],
      [
        "Hand him the draft",
        /Now the account of this audience has to be written/,
      ],
      ["Hide a copy", /The second page goes under a loose floorboard/],
    ]) {
      await dramaInput.fill(message);
      await dramaInput.press("Enter");
      await dramaPage.getByText(reply).waitFor();
    }
    assert.equal(
      await dramaPage.locator(".active-speaker").innerText(),
      "Narrator",
      "The dramatic route must reach its authored ending through typed input.",
    );
    await dramaPage
      .getByRole("button", { name: "Open decision record, 4 decisions" })
      .click();
    await dramaPage
      .getByRole("dialog", { name: "What they remember" })
      .getByText(/You wrote the full account and hid a second copy/)
      .waitFor();
    assert.deepEqual(
      dramaErrors,
      [],
      "The completed Yeonsangun dramatic route must not produce browser errors.",
    );
    await dramaContext.close();
    console.log(
      "PASS: complete Yeonsangun dramatic route, authored choices, typed alternatives, conditional hidden-copy ending, and saved four-choice recap.",
    );
  } else {
    console.log(
      "SKIP: story-specific browser check; the current checkout does not include the first-encounter episode.",
    );
  }
  console.log(
    "PASS: latest player/reply exchange fits at 280x480, 360x640, 390x844, 375x667, 768x1024, 667x375, 844x390 and 1440x900; the title remains reachable at 280x480; landscape portraits have an uncropped stage beside dialogue; short-landscape title clears at 390/560/600px; dialogue stays free-text-only; unrelated and unclear text is clarified without a story change; 240-character composer; 44px phone/tablet controls; authored episode title; episode-driven multi-stat HUD; help clarification; content-authored portraits; character handoff; saved decision recap; save recovery; keyboard-safe resume; in-flight draft retention; reduced-motion scene; character idle; and pause interruption.",
  );
  await context.close();

  const storageContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const storagePage = await storageContext.newPage();
  await storagePage.addInitScript(() => {
    for (const method of ["getItem", "setItem", "removeItem"]) {
      Object.defineProperty(Storage.prototype, method, {
        configurable: true,
        value() {
          throw new DOMException("Storage is blocked.", "SecurityError");
        },
      });
    }
  });
  await pinTechnicalEpisode(storagePage);
  await storagePage.goto(appUrl, { waitUntil: "networkidle" });
  await storagePage.getByRole("button", { name: "Begin journey" }).click();
  await storagePage.locator(".dialogue-scene").waitFor();
  await storagePage
    .locator(".game-warning")
    .getByText(/browser is blocking local storage/i)
    .waitFor();
  const storageInput = storagePage.getByRole("textbox", {
    name: /Write your message/,
  });
  await storageInput.fill("I will carry the book over");
  await storageInput.press("Enter");
  await storagePage.getByText("What can you show me?").waitFor();
  await storagePage.getByText("I will carry the book over").waitFor();
  await storageContext.close();
  console.log(
    "PASS: the game continues when browser storage reads, writes and removals all throw, and explains that reload recovery is unavailable.",
  );

  const replayContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const replayPage = await replayContext.newPage();
  await pinTechnicalEpisode(replayPage);
  let dropCommittedResponse = true;
  const turnRequests = [];
  await replayPage.route("**/api/sessions/*/turns", async (route) => {
    const request = route.request().postDataJSON();
    turnRequests.push(request);
    if (dropCommittedResponse) {
      dropCommittedResponse = false;
      await route.fetch();
      await route.abort("failed");
      return;
    }
    await route.continue();
  });
  await replayPage.goto(appUrl, { waitUntil: "networkidle" });
  await replayPage.getByRole("button", { name: "Begin journey" }).click();
  await replayPage.locator(".dialogue-scene").waitFor();
  const replayInput = replayPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await replayInput.fill("I can bring the ledger");
  await replayInput.press("Enter");
  await replayPage.getByRole("alert").waitFor();
  assert.match(
    await replayPage.getByRole("alert").innerText(),
    /couldn't confirm whether that message reached the game/i,
    "A committed turn with a lost response must explain the uncertain outcome.",
  );
  assert.equal(
    await replayInput.inputValue(),
    "I can bring the ledger",
    "A committed turn with a lost response must keep its draft available to retry.",
  );
  await replayInput.press("Enter");
  await replayPage.getByText("What can you show me?").waitFor();
  assert.equal(turnRequests.length, 2);
  assert.equal(
    turnRequests[0].requestId,
    turnRequests[1].requestId,
    "A retry after a lost response must reuse the request ID for its committed turn.",
  );
  assert.equal(
    turnRequests[0].expectedRevision,
    turnRequests[1].expectedRevision,
    "A replay must use the same expected revision as the original request.",
  );
  assert.equal(
    await replayPage
      .locator(".chat-line.from-player")
      .filter({ hasText: "I can bring the ledger" })
      .count(),
    1,
    "Replaying a committed turn must not duplicate the player's exchange.",
  );
  await replayContext.close();
  console.log(
    "PASS: a committed turn whose response is lost replays with the same request ID and displays once.",
  );

  const transitionContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const transitionPage = await transitionContext.newPage();
  await pinTechnicalEpisode(transitionPage);
  await transitionPage.route("**/api/sessions/*/turns", async (route) => {
    const response = await route.fetch();
    const result = await response.json();
    result.scene.backgroundImage = "/assets/palace-kitchen.webp";
    await route.fulfill({ response, json: result });
  });
  await transitionPage.goto(appUrl, { waitUntil: "networkidle" });
  await transitionPage.getByRole("button", { name: "Begin journey" }).click();
  await transitionPage.locator(".dialogue-scene").waitFor();
  const transitionInput = transitionPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await transitionInput.fill("I will bring the ledger");
  await transitionInput.press("Enter");
  await transitionPage.locator(".chat-line.from-character").last().waitFor();
  const sceneHandoff = transitionPage.locator(".scene-handoff");
  await sceneHandoff.waitFor();
  assert.match(
    await sceneHandoff.evaluate(
      (element) => getComputedStyle(element).animationName,
    ),
    /scene-handoff-fade/,
    "A scene background change must animate its outgoing authored background.",
  );
  assert.equal(
    await sceneHandoff.evaluate((element) =>
      element.style.getPropertyValue("background-image"),
    ),
    'url("/assets/joseon-king-interpretive.png")',
    "The scene hand-off must retain the previous authored background.",
  );
  await transitionContext.close();
  console.log(
    "PASS: generic scene-background changes animate the outgoing authored art without a story-specific episode.",
  );

  const chapterSavesContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const chapterSavesPage = await chapterSavesContext.newPage();
  await chapterSavesPage.goto(appUrl, { waitUntil: "networkidle" });
  await chapterSavesPage.setViewportSize({ width: 320, height: 568 });
  await chapterSavesPage.getByRole("button", { name: "Begin journey" }).click();
  await chapterSavesPage.locator(".dialogue-scene").waitFor();
  const firstChapterId = await chapterSavesPage.evaluate(() =>
    localStorage.getItem("joseon-game-session"),
  );
  const chapterInput = chapterSavesPage.getByRole("textbox", {
    name: /Write your message/,
  });
  for (let turn = 0; turn < 3; turn++) {
    const previousLines = await chapterSavesPage.locator(".chat-line").count();
    await chapterInput.fill("unrecognised wording");
    await chapterInput.press("Enter");
    await chapterSavesPage.waitForFunction(
      (count) => document.querySelectorAll(".chat-line").length >= count + 2,
      previousLines,
    );
  }
  await chapterSavesPage.locator(".chat-transcript").evaluate((element) => {
    element.scrollTop = 0;
  });
  await chapterSavesPage
    .getByRole("button", { name: /Latest exchange/ })
    .waitFor();
  await chapterSavesPage.getByRole("button", { name: "Pause game" }).click();
  await chapterSavesPage
    .getByRole("button", { name: "Leave this journey" })
    .click();
  await chapterSavesPage
    .getByRole("button", { name: "Return to chapter selection" })
    .click();
  await chapterSavesPage.locator(".title-screen").waitFor();
  assert.equal(
    await chapterSavesPage
      .getByRole("button", { name: /The recorder and the king.*Journey saved/ })
      .count(),
    1,
    "Returning to chapter selection must keep the current chapter visibly saved.",
  );
  await chapterSavesPage
    .getByRole("button", {
      name: "Resume History-inspired fiction journey for The recorder and the king",
    })
    .click();
  await chapterSavesPage.locator(".dialogue-scene").waitFor();
  await chapterSavesPage
    .getByRole("button", { name: /Latest exchange/ })
    .waitFor({ state: "hidden" });
  await chapterSavesPage.waitForFunction(() => {
    const transcript = document.querySelector(".chat-transcript");
    return (
      transcript instanceof HTMLElement &&
      transcript.scrollHeight -
        transcript.clientHeight -
        transcript.scrollTop <=
        24
    );
  });
  await assertSpeakerAndReplyFit(chapterSavesPage, "resumed saved scrollback");
  await chapterSavesPage.getByRole("button", { name: "Pause game" }).click();
  await chapterSavesPage
    .getByRole("button", { name: "Leave this journey" })
    .click();
  await chapterSavesPage
    .getByRole("button", { name: "Return to chapter selection" })
    .click();
  await chapterSavesPage
    .getByRole("button", { name: "A Line in the Annals" })
    .click();
  await chapterSavesPage
    .getByRole("button", { name: /Dramatic retelling/ })
    .click();
  await chapterSavesPage.getByRole("button", { name: "Begin journey" }).click();
  await chapterSavesPage.locator(".dialogue-scene").waitFor();
  const secondChapterId = await chapterSavesPage.evaluate(() =>
    localStorage.getItem("joseon-game-session"),
  );
  assert.notEqual(secondChapterId, firstChapterId);
  const savedChapterIds = await chapterSavesPage.evaluate(() =>
    Object.values(
      JSON.parse(localStorage.getItem("joseon-game-chapter-sessions") ?? "{}"),
    ),
  );
  assert.deepEqual(
    new Set(savedChapterIds),
    new Set([firstChapterId, secondChapterId]),
    "Starting a different chapter must retain both chapter session IDs.",
  );
  await chapterSavesPage.getByRole("button", { name: "Pause game" }).click();
  await chapterSavesPage
    .getByRole("button", { name: "Leave this journey" })
    .click();
  await chapterSavesPage
    .getByRole("button", { name: "Return to chapter selection" })
    .click();
  await chapterSavesPage
    .getByRole("button", {
      name: "Resume Dramatic retelling journey for A Line in the Annals",
    })
    .click();
  await chapterSavesPage.locator(".dialogue-scene").waitFor();
  assert.equal(
    await chapterSavesPage.evaluate(() =>
      localStorage.getItem("joseon-game-session"),
    ),
    secondChapterId,
    "A saved route button must restore its own chapter session.",
  );
  assert.equal(
    await chapterSavesPage.evaluate(async (id) => {
      const response = await fetch(`/api/sessions/${id}`);
      return (await response.json()).scene.route;
    }, secondChapterId),
    "drama",
    "A saved route button must restore its own route without requiring the player to select it first.",
  );
  await chapterSavesPage.getByRole("button", { name: "Pause game" }).click();
  await chapterSavesPage
    .getByRole("button", { name: "Leave this journey" })
    .click();
  await chapterSavesPage
    .getByRole("button", { name: "Return to chapter selection" })
    .click();
  const removeFirstSave = chapterSavesPage.getByRole("button", {
    name: "Remove History-inspired fiction saved journey for The recorder and the king",
  });
  let removalRequests = 0;
  await chapterSavesPage.route("**/api/sessions/*", async (route) => {
    if (route.request().method() !== "DELETE") {
      await route.continue();
      return;
    }
    removalRequests++;
    if (removalRequests === 1) {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error: { code: "temporarily_unavailable", message: "Try again." },
        }),
      });
      return;
    }
    await route.continue();
  });
  await removeFirstSave.click();
  const removeSaveDialog = chapterSavesPage.getByRole("dialog", {
    name: "Remove this saved journey?",
  });
  await chapterSavesPage.setViewportSize({ width: 320, height: 568 });
  const removeSaveControls = [
    await removeSaveDialog.getByRole("heading").boundingBox(),
    ...(await removeSaveDialog.getByRole("button").all()).map((button) =>
      button.boundingBox(),
    ),
  ];
  const removeSaveControlBounds = await Promise.all(removeSaveControls);
  assert.ok(
    removeSaveControlBounds.every(
      (box) =>
        box &&
        box.x >= 0 &&
        box.x + box.width <= 320 &&
        box.y >= 0 &&
        box.y + box.height <= 568,
    ),
    `The save-removal prompt must fit its short-phone viewport: ${JSON.stringify(removeSaveControlBounds)}`,
  );
  await chapterSavesPage.keyboard.press("Escape");
  await removeSaveDialog.waitFor({ state: "hidden" });
  assert.equal(
    await chapterSavesPage.evaluate(() =>
      document.activeElement?.getAttribute("data-episode-id"),
    ),
    "first-encounter",
    "Cancelling save removal must return focus to its chapter row.",
  );
  await chapterSavesPage
    .getByRole("button", {
      name: "Remove History-inspired fiction saved journey for The recorder and the king",
    })
    .click();
  const removalConfirmation = chapterSavesPage
    .getByRole("dialog", { name: "Remove this saved journey?" })
    .getByRole("button", { name: "Remove saved journey" });
  await removalConfirmation.click();
  await removeSaveDialog.getByRole("alert").waitFor();
  assert.deepEqual(
    await chapterSavesPage.evaluate(() =>
      Object.values(
        JSON.parse(
          localStorage.getItem("joseon-game-chapter-sessions") ?? "{}",
        ),
      ),
    ),
    [firstChapterId, secondChapterId],
    "A failed removal request must leave both the server save and local resume entries available for retry.",
  );
  assert.equal(
    await chapterSavesPage.evaluate(async (id) => {
      const response = await fetch(`/api/sessions/${id}`);
      return response.status;
    }, firstChapterId),
    200,
    "A failed delete response must not remove the server-side journey.",
  );
  await removalConfirmation.click();
  await removeSaveDialog.waitFor({ state: "hidden" });
  assert.equal(removalRequests, 2);
  const remainingChapterIds = await chapterSavesPage.evaluate(() =>
    Object.values(
      JSON.parse(localStorage.getItem("joseon-game-chapter-sessions") ?? "{}"),
    ),
  );
  assert.deepEqual(
    remainingChapterIds,
    [secondChapterId],
    "Removing one journey from chapter selection must leave the other chapter and route save intact.",
  );
  assert.equal(
    await chapterSavesPage.evaluate(() =>
      localStorage.getItem("joseon-game-session"),
    ),
    secondChapterId,
    "Removing a different chapter's save must not change the active resume pointer.",
  );
  assert.equal(
    await chapterSavesPage.evaluate(
      (id) => localStorage.getItem(`joseon-game-chat:${id}`),
      firstChapterId,
    ),
    null,
    "Removing a journey must also remove its local decision transcript.",
  );
  assert.equal(
    await chapterSavesPage.evaluate(async (id) => {
      const response = await fetch(`/api/sessions/${id}`);
      return response.status;
    }, firstChapterId),
    404,
    "Removing a journey must delete its server-side session as well as the browser save.",
  );
  await chapterSavesPage
    .getByRole("button", {
      name: "Resume Dramatic retelling journey for A Line in the Annals",
    })
    .click();
  await chapterSavesPage.locator(".dialogue-scene").waitFor();
  assert.equal(
    await chapterSavesPage.evaluate(async (id) => {
      const response = await fetch(`/api/sessions/${id}`);
      return (await response.json()).scene.route;
    }, secondChapterId),
    "drama",
    "The remaining route save must still resume after removing another journey.",
  );
  await chapterSavesContext.close();
  console.log(
    "PASS: separate chapters retain independent saves, resume correctly and delete without affecting other progress.",
  );

  const listContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const listPage = await listContext.newPage();
  await listPage.goto(appUrl, { waitUntil: "networkidle" });
  await listPage.getByRole("button", { name: "The List Remains" }).click();
  await listPage.getByRole("button", { name: "History and sources" }).click();
  const listSources = listPage.getByRole("dialog", {
    name: "History and sources",
  });
  await listSources
    .getByText(/Annals of King Jungjong, year 15, first lunar month, day 10/)
    .waitFor();
  await listSources
    .getByText(/Annals of King Jungjong, year 15, first lunar month, day 19/)
    .waitFor();
  await listSources.getByRole("button", { name: "Return to the game" }).click();
  await listPage.getByRole("button", { name: "Begin journey" }).click();
  const listInput = listPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await listPage.getByText(/Hanseong, 10 January 1520/).waitFor();
  await listInput.fill("Record that the king refused to cancel the list");
  await listInput.press("Enter");
  await listPage.getByText(/On 19 January/).waitFor();
  await listInput.fill(
    "Attribute the broad indictment to Nam Se-jun's memorial",
  );
  await listInput.press("Enter");
  await listPage.getByText(/The January entries preserve a refusal/).waitFor();
  assert.equal(
    await listPage.locator(".chapter-mark strong").innerText(),
    "The List Remains",
    "The 1520 record chapter must be selectable and playable end to end.",
  );
  await listContext.close();
  console.log(
    "PASS: The List Remains exposes its two primary sources and completes its 1520 historical route on a phone viewport.",
  );

  const annalistContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const annalistPage = await annalistContext.newPage();
  const annalistErrors = [];
  annalistPage.on("pageerror", (error) => annalistErrors.push(error.message));
  await annalistPage.goto(appUrl, { waitUntil: "networkidle" });
  await annalistPage
    .getByRole("button", { name: "The Annalist's Margin" })
    .click();
  await annalistPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const annalistSources = annalistPage.getByRole("dialog", {
    name: "History and sources",
  });
  await annalistSources
    .getByText(/Annals of King Jungjong, year 15, ninth lunar month, day 30/)
    .waitFor();
  assert.equal(
    await annalistSources.locator(".source-list a").getAttribute("href"),
    "https://sillok.history.go.kr/id/kka_11509030_001",
    "The retrospective chapter must expose its exact primary source.",
  );
  await annalistSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await annalistPage.getByRole("button", { name: "Begin journey" }).click();
  const annalistInput = annalistPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await annalistPage.getByText(/Hanseong, 30 September 1520/).waitFor();
  await annalistInput.fill("Name Jungjong as the speaker on faction");
  await annalistInput.press("Enter");
  await annalistPage.getByText(/Its historian's note says/).waitFor();
  await annalistInput.fill(
    "Mark the retrospective note as the historian's judgement",
  );
  await annalistInput.press("Enter");
  await annalistPage
    .getByText(/The entry preserves a court discussion/)
    .waitFor();
  assert.deepEqual(
    annalistErrors,
    [],
    "The historical retrospective flow must not produce browser errors.",
  );
  await annalistContext.close();
  console.log(
    "PASS: The Annalist's Margin exposes its exact source and completes the 1520 historical route on a phone viewport.",
  );

  const chargeContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const chargePage = await chargeContext.newPage();
  const chargeErrors = [];
  chargePage.on("pageerror", (error) => chargeErrors.push(error.message));
  await chargePage.goto(appUrl, { waitUntil: "networkidle" });
  await chargePage
    .getByRole("button", { name: "The Charge in the Record" })
    .click();
  await chargePage.getByRole("button", { name: "History and sources" }).click();
  const chargeSources = chargePage.getByRole("dialog", {
    name: "History and sources",
  });
  await chargeSources
    .getByText(/Annals of King Jungjong, year 15, tenth lunar month, day 1/)
    .waitFor();
  await chargeSources
    .getByText(/Annals of King Jungjong, year 15, tenth lunar month, day 29/)
    .waitFor();
  assert.deepEqual(
    await chargeSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.href)),
    [
      "https://sillok.history.go.kr/id/kka_11510001_001",
      "https://sillok.history.go.kr/id/kka_11510029_001",
    ],
    "The October chapter must expose both exact primary sources.",
  );
  await chargeSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await chargePage.getByRole("button", { name: "Begin journey" }).click();
  const chargeInput = chargePage.getByRole("textbox", {
    name: /Write your message/,
  });
  await chargePage.getByText(/Hanseong, 1 October 1520/).waitFor();
  await chargeInput.fill("Name Seohu as the speaker making the allegations");
  await chargeInput.press("Enter");
  await chargePage
    .getByText(/The same entry appends a historian's note/)
    .waitFor();
  await chargeInput.fill(
    "Label the rebuttal as the historian's note and omit its personal ridicule",
  );
  await chargeInput.press("Enter");
  await chargePage.getByText(/On 29 October/).waitFor();
  await chargeInput.fill(
    "Record both fears about how later readers may understand the punishment",
  );
  await chargeInput.press("Enter");
  await chargePage
    .getByText(/The October entries preserve accusations/)
    .waitFor();
  assert.deepEqual(
    chargeErrors,
    [],
    "The historical October debate flow must not produce browser errors.",
  );
  await chargeContext.close();
  console.log(
    "PASS: The Charge in the Record exposes its two exact sources and completes the October 1520 historical route on a phone viewport.",
  );

  const schoolContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const schoolPage = await schoolContext.newPage();
  const schoolErrors = [];
  schoolPage.on("pageerror", (error) => schoolErrors.push(error.message));
  await schoolPage.goto(appUrl, { waitUntil: "networkidle" });
  await schoolPage
    .getByRole("button", { name: "The School Is Remembered" })
    .click();
  await schoolPage.getByRole("button", { name: "History and sources" }).click();
  const schoolSources = schoolPage.getByRole("dialog", {
    name: "History and sources",
  });
  await schoolSources
    .getByText(/eleventh lunar month, day 16, item 3/)
    .waitFor();
  assert.deepEqual(
    await schoolSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.href)),
    ["https://sillok.history.go.kr/id/kka_11511016_003"],
    "The November chapter must expose the exact primary source.",
  );
  await schoolSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await schoolPage.getByRole("button", { name: "Begin journey" }).click();
  const schoolInput = schoolPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await schoolPage.getByText(/Hanseong, 16 November 1520/).waitFor();
  await schoolInput.fill("Name Pak Ho as the official who raises the concern");
  await schoolInput.press("Enter");
  await schoolPage
    .getByText(/Jungjong agrees\. The entry records a change to the schedule/)
    .waitFor();
  await schoolInput.fill(
    "Separate the agreed timetable from visits the entry does not document",
  );
  await schoolInput.press("Enter");
  await schoolPage
    .getByText(/The record leaves a small but important gap between a decision/)
    .waitFor();
  await schoolInput.fill(
    "Keep the decision without claiming the councillors all attended",
  );
  await schoolInput.press("Enter");
  await schoolPage
    .getByText(/It does not establish how faithfully the later turns were kept/)
    .waitFor();
  assert.deepEqual(
    schoolErrors,
    [],
    "The historical November chapter flow must not produce browser errors.",
  );
  await schoolContext.close();
  console.log(
    "PASS: The School Is Remembered exposes its exact primary source and completes the November 1520 historical route on a phone viewport.",
  );

  const uncertainContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const uncertainPage = await uncertainContext.newPage();
  const uncertainErrors = [];
  uncertainPage.on("pageerror", (error) => uncertainErrors.push(error.message));
  await uncertainPage.goto(appUrl, { waitUntil: "networkidle" });
  await uncertainPage
    .getByRole("button", { name: "A Case Marked Uncertain" })
    .click();
  await uncertainPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const uncertainSources = uncertainPage.getByRole("dialog", {
    name: "History and sources",
  });
  await uncertainSources
    .getByText(/twelfth lunar month, day 15, item 2/)
    .waitFor();
  assert.deepEqual(
    await uncertainSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.href)),
    ["https://sillok.history.go.kr/id/kka_11512015_002"],
    "The December chapter must expose the exact primary source.",
  );
  await uncertainSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await uncertainPage.getByRole("button", { name: "Begin journey" }).click();
  const uncertainInput = uncertainPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await uncertainPage.getByText(/Hanseong, 15 December 1520/).waitFor();
  await uncertainInput.fill(
    "Name Go Hyeongsan as the official proposing military training",
  );
  await uncertainInput.press("Enter");
  await uncertainPage
    .getByText(/the censors continue to criticise him/)
    .waitFor();
  await uncertainInput.fill(
    "Keep Go's qualified defence beside the censors' objection",
  );
  await uncertainInput.press("Enter");
  await uncertainPage
    .getByText(/The entry preserves a recommendation, a continuing objection/)
    .waitFor();
  await uncertainInput.fill(
    "Record the rejected petition and leave the disputed conduct open",
  );
  await uncertainInput.press("Enter");
  await uncertainPage
    .getByText(/does not settle every claim or document the later training/)
    .waitFor();
  assert.deepEqual(
    uncertainErrors,
    [],
    "The historical December chapter flow must not produce browser errors.",
  );
  await uncertainContext.close();
  console.log(
    "PASS: A Case Marked Uncertain exposes its primary source and completes the December 1520 historical route on a phone viewport.",
  );

  const arrowContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const arrowPage = await arrowContext.newPage();
  const arrowErrors = [];
  arrowPage.on("pageerror", (error) => arrowErrors.push(error.message));
  await arrowPage.goto(appUrl, { waitUntil: "networkidle" });
  await arrowPage
    .getByRole("button", { name: "The Arrow and Its Measure" })
    .click();
  await arrowPage.getByRole("button", { name: "History and sources" }).click();
  const arrowSources = arrowPage.getByRole("dialog", {
    name: "History and sources",
  });
  await arrowSources.getByText(/first lunar month, day 16, item 3/).waitFor();
  assert.deepEqual(
    await arrowSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.href)),
    ["https://sillok.history.go.kr/id/kka_11601016_003"],
    "The January 1521 chapter must expose the exact primary source.",
  );
  await arrowSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await arrowPage.getByRole("button", { name: "Begin journey" }).click();
  const arrowInput = arrowPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await arrowPage
    .getByText(/16th day of the first lunar month, 1521/)
    .waitFor();
  await arrowInput.fill(
    "Keep the 300-geun order apart from the 120-geun crossbow",
  );
  await arrowInput.press("Enter");
  await arrowPage
    .getByText(/Seo Hu says his whip-branch arrow reached/)
    .waitFor();
  await arrowInput.fill(
    "Attribute the 70-step account to Seo Hu and training rules to the king",
  );
  await arrowInput.press("Enter");
  await arrowPage
    .getByText(/The entry ends with instructions for training and manufacture/)
    .waitFor();
  await arrowInput.fill(
    "Say what was ordered but not whether the weapons worked",
  );
  await arrowInput.press("Enter");
  await arrowPage
    .getByText(/does not document a later trial or combat use/)
    .waitFor();
  assert.deepEqual(
    arrowErrors,
    [],
    "The historical January 1521 chapter flow must not produce browser errors.",
  );
  await arrowContext.close();
  console.log(
    "PASS: The Arrow and Its Measure exposes the January 1521 primary source and completes its historical route on a phone viewport.",
  );

  const reliefContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const reliefPage = await reliefContext.newPage();
  const reliefErrors = [];
  reliefPage.on("pageerror", (error) => reliefErrors.push(error.message));
  await reliefPage.goto(appUrl, { waitUntil: "networkidle" });
  await reliefPage
    .getByRole("button", { name: "Salt for the Relief Stores" })
    .click();
  await reliefPage.getByRole("button", { name: "History and sources" }).click();
  const reliefSources = reliefPage.getByRole("dialog", {
    name: "History and sources",
  });
  await reliefSources.getByText(/second lunar month, day 3, item 3/).waitFor();
  assert.deepEqual(
    await reliefSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.href)),
    ["https://sillok.history.go.kr/id/kka_11602003_003"],
    "The February 1521 chapter must expose the exact primary source.",
  );
  await reliefSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await reliefPage.getByRole("button", { name: "Begin journey" }).click();
  const reliefInput = reliefPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await reliefPage
    .getByText(
      /3 February 1521\. A short entry names Gyeonggi Governor Seong Un/,
    )
    .waitFor();
  await reliefInput.fill(
    "Record that the governor petitioned and the king agreed",
  );
  await reliefInput.press("Enter");
  await reliefPage
    .getByText(/The line records a request and its acceptance/)
    .waitFor();
  await reliefInput.fill(
    "Separate the king's agreement from proof of delivery",
  );
  await reliefInput.press("Enter");
  await reliefPage.getByText(/Your heading is almost ready/).waitFor();
  await reliefInput.fill("Say what the entry records and leave delivery open");
  await reliefInput.press("Enter");
  await reliefPage
    .getByText(
      /This brief entry supplies no quantities, recipients, delivery account or later result/,
    )
    .waitFor();
  assert.deepEqual(
    reliefErrors,
    [],
    "The historical February 1521 chapter flow must not produce browser errors.",
  );
  await reliefContext.close();
  console.log(
    "PASS: Salt for the Relief Stores exposes its exact February 1521 source and completes the historical route on a phone viewport.",
  );

  const fieldsContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const fieldsPage = await fieldsContext.newPage();
  const fieldsErrors = [];
  fieldsPage.on("pageerror", (error) => fieldsErrors.push(error.message));
  await fieldsPage.goto(appUrl, { waitUntil: "networkidle" });
  await fieldsPage
    .getByRole("button", { name: "Fields Before Famine" })
    .click();
  await fieldsPage.getByRole("button", { name: "History and sources" }).click();
  const fieldsSources = fieldsPage.getByRole("dialog", {
    name: "History and sources",
  });
  await fieldsSources.getByText(/third lunar month, day 8, item 4/).waitFor();
  assert.deepEqual(
    await fieldsSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.href)),
    ["https://sillok.history.go.kr/id/kka_11603008_004"],
    "The March 1521 chapter must expose its exact primary source.",
  );
  await fieldsSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await fieldsPage.getByRole("button", { name: "Begin journey" }).click();
  const fieldsInput = fieldsPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await fieldsPage
    .getByText(
      /eighth day of the third lunar month, 1521\. Governor Lee Un reports/,
    )
    .waitFor();
  await fieldsInput.fill(
    "Record that the governor proposed and the king approved",
  );
  await fieldsInput.press("Enter");
  await fieldsPage.getByText(/The entry records a plan/).waitFor();
  await fieldsInput.fill("Separate royal assent from evidence of planting");
  await fieldsInput.press("Enter");
  await fieldsPage
    .getByText(/Your heading can preserve the proposal/)
    .waitFor();
  await fieldsInput.fill(
    "Say that the entry records approval but not cultivation",
  );
  await fieldsInput.press("Enter");
  await fieldsPage
    .getByText(
      /does not establish that cultivation began, a harvest followed or relief succeeded/,
    )
    .waitFor();
  assert.ok(
    await fieldsPage.locator(".speaker-line").evaluate((speaker) => {
      const transcript = document.querySelector(".transcript-frame");
      return Boolean(
        transcript &&
        transcript.getBoundingClientRect().top >=
          speaker.getBoundingClientRect().bottom,
      );
    }),
    "On a phone, the speaker context must finish above the scrolling transcript.",
  );
  assert.deepEqual(
    fieldsErrors,
    [],
    "The historical March 1521 chapter flow must not produce browser errors.",
  );
  await fieldsContext.close();
  console.log(
    "PASS: Fields Before Famine exposes its exact March 1521 source and completes the historical route on a phone viewport.",
  );

  const petitionContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const petitionPage = await petitionContext.newPage();
  const petitionErrors = [];
  petitionPage.on("pageerror", (error) => petitionErrors.push(error.message));
  await petitionPage.goto(appUrl, { waitUntil: "networkidle" });
  await petitionPage
    .getByRole("button", { name: "When the Petition Reached the Ministry" })
    .click();
  await petitionPage
    .getByRole("button", { name: "History and sources" })
    .click();
  const petitionSources = petitionPage.getByRole("dialog", {
    name: "History and sources",
  });
  await petitionSources
    .getByText(/third lunar month, day 10, item 4/)
    .waitFor();
  assert.deepEqual(
    await petitionSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.href)),
    ["https://sillok.history.go.kr/id/kka_11603010_004"],
    "The March 1521 petition chapter must expose its exact primary source.",
  );
  await petitionSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await petitionPage.getByRole("button", { name: "Begin journey" }).click();
  const petitionInput = petitionPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await petitionPage
    .getByText(/tenth day of the third lunar month, 1521\. Lee Un's report/)
    .waitFor();
  await petitionInput.fill(
    "Keep the governor's requests separate from the ministry's replies",
  );
  await petitionInput.press("Enter");
  await petitionPage
    .getByText(/it requests a register of households and grain received/)
    .waitFor();
  await petitionInput.fill(
    "Say the debt remission was deferred pending a register",
  );
  await petitionInput.press("Enter");
  await petitionPage.getByText(/says not to carry out the request/).waitFor();
  await petitionInput.fill(
    "Keep the ministry not the king's assent as the source of this reply",
  );
  await petitionInput.press("Enter");
  await petitionPage.getByText(/The answer is not only refusal/).waitFor();
  await petitionInput.fill(
    "Keep green tangerines ox hair and personal tribute distinct",
  );
  await petitionInput.press("Enter");
  await petitionPage
    .getByText(/one matter awaited records, one request was refused/)
    .waitFor();
  await petitionInput.fill(
    "Say the entry records decisions but not their later effects",
  );
  await petitionInput.press("Enter");
  await petitionPage
    .getByText(
      /The entry records the decisions, not their later administration or effects/,
    )
    .waitFor();
  assert.deepEqual(
    petitionErrors,
    [],
    "The historical March 1521 petition flow must not produce browser errors.",
  );
  await petitionContext.close();
  console.log(
    "PASS: When the Petition Reached the Ministry exposes its exact March 1521 source and completes the historical route on a phone viewport.",
  );

  const skyContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const skyPage = await skyContext.newPage();
  const skyErrors = [];
  skyPage.on("pageerror", (error) => skyErrors.push(error.message));
  await skyPage.goto(appUrl, { waitUntil: "networkidle" });
  await skyPage
    .getByRole("button", { name: "When the Court Read the Sky" })
    .click();
  await skyPage.getByRole("button", { name: "History and sources" }).click();
  const skySources = skyPage.getByRole("dialog", {
    name: "History and sources",
  });
  await skySources.getByText(/third lunar month, day 12, item 1/).waitFor();
  assert.deepEqual(
    await skySources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.href)),
    ["https://sillok.history.go.kr/id/kka_11603012_001"],
    "The March 1521 court chapter must expose its exact primary source.",
  );
  await skySources.getByRole("button", { name: "Return to the game" }).click();
  await skyPage.getByRole("button", { name: "Begin journey" }).click();
  const skyInput = skyPage.getByRole("textbox", { name: /Write your message/ });
  await skyPage
    .getByText(/twelfth day of the third lunar month, 1521\. The entry reports/)
    .waitFor();
  await skyInput.fill("Keep the same-day reports but do not infer causation");
  await skyInput.press("Enter");
  await skyPage.getByText(/offer to resign/).waitFor();
  await skyInput.fill(
    "Keep the councillors' interpretation in their own voice",
  );
  await skyInput.press("Enter");
  await skyPage
    .getByText(/Jungjong replies that dismissing the chief councillors/)
    .waitFor();
  await skyInput.fill("Keep the offer and royal response in separate voices");
  await skyInput.press("Enter");
  await skyPage.getByText(/entry contains the day's reports/).waitFor();
  await skyInput.fill("Stop where the dated entry stops");
  await skyInput.press("Enter");
  await skyPage
    .getByText(/does not establish a modern cause for the natural events/)
    .waitFor();
  assert.deepEqual(
    skyErrors,
    [],
    "The historical March 1521 court flow must not produce browser errors.",
  );
  await skyContext.close();
  console.log(
    "PASS: When the Court Read the Sky exposes its exact March 1521 source and completes its historical route on a phone viewport.",
  );

  const riteContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const ritePage = await riteContext.newPage();
  const riteErrors = [];
  ritePage.on("pageerror", (error) => riteErrors.push(error.message));
  await ritePage.goto(appUrl, { waitUntil: "networkidle" });
  await ritePage
    .getByRole("button", { name: "The Report Before the Rite" })
    .click();
  await ritePage
    .locator(".chapter-content-note")
    .getByText(/coercive demand, not its fulfilment/i)
    .waitFor();
  await ritePage.getByRole("button", { name: "History and sources" }).click();
  const riteSources = ritePage.getByRole("dialog", {
    name: "History and sources",
  });
  await riteSources.waitFor();
  assert.deepEqual(
    await riteSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.href)),
    [
      "https://sillok.history.go.kr/id/kka_11604018_004",
      "https://sillok.history.go.kr/id/kka_11604026_001",
      "https://sillok.history.go.kr/id/kka_11604027_002",
    ],
    "The April 1521 chapter must expose each exact dated source in order.",
  );
  await riteSources.getByRole("button", { name: "Return to the game" }).click();
  await ritePage.getByRole("button", { name: "Begin journey" }).click();
  const riteInput = ritePage.getByRole("textbox", {
    name: /Write your message/,
  });
  await riteInput.fill("Keep the emperor's death unconfirmed for now");
  await riteInput.press("Enter");
  await ritePage
    .getByText(/give different ages for the successor: one says thirteen/i)
    .waitFor();
  await riteInput.fill("Do not choose which reported age is correct");
  await riteInput.press("Enter");
  await ritePage
    .getByText(
      /same account relays an imperial demand to select young women and child eunuch candidates/i,
    )
    .waitFor();
  await riteInput.fill("Document the demand without implying compliance");
  await riteInput.press("Enter");
  await ritePage
    .getByText(/a provincial report gives the court a further account/i)
    .waitFor();
  await riteInput.fill(
    "Keep the received confirmation beside the royal decision",
  );
  await riteInput.press("Enter");
  await ritePage
    .getByText(/preserves the chain of reports and the court's action/i)
    .waitFor();
  assert.deepEqual(
    riteErrors,
    [],
    "The historical April 1521 route must not produce browser errors.",
  );
  await riteContext.close();
  console.log(
    "PASS: The Report Before the Rite exposes three exact April 1521 sources, foregrounds its coercion note and completes the historical route on a phone viewport.",
  );

  const edictContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const edictPage = await edictContext.newPage();
  const edictErrors = [];
  edictPage.on("pageerror", (error) => edictErrors.push(error.message));
  await edictPage.goto(appUrl, { waitUntil: "networkidle" });
  await edictPage
    .getByRole("button", { name: "Before the Envoy's Feast" })
    .click();
  await edictPage
    .locator(".chapter-content-note")
    .getByText(
      /coercive demand.*not whether anyone was selected or transferred/i,
    )
    .waitFor();
  await edictPage.getByRole("button", { name: "History and sources" }).click();
  const edictSources = edictPage.getByRole("dialog", {
    name: "History and sources",
  });
  await edictSources.waitFor();
  assert.deepEqual(
    await edictSources
      .locator(".source-list a")
      .evaluateAll((links) => links.map((link) => link.href)),
    ["https://sillok.history.go.kr/id/kka_11605025_002"],
    "The May 1521 chapter must expose its exact dated source.",
  );
  await edictSources
    .getByRole("button", { name: "Return to the game" })
    .click();
  await edictPage.getByRole("button", { name: "Begin journey" }).click();
  const edictInput = edictPage.getByRole("textbox", {
    name: /Write your message/,
  });
  await edictInput.fill(
    "Mark the question as unresolved rather than implying a decision",
  );
  await edictInput.press("Enter");
  await edictPage
    .getByText(/Yoon points to the new emperor's testament/i)
    .waitFor();
  await edictInput.fill(
    "Keep the release instruction distinct from the eunuch petition",
  );
  await edictInput.press("Enter");
  await edictPage
    .getByText(
      /Jungjong agrees that an edict difficult to carry out should be explained/i,
    )
    .waitFor();
  await edictInput.fill("Stop at the referral to the State Council");
  await edictInput.press("Enter");
  await edictPage
    .getByText(/The index closes on a debate, not a resolution/i)
    .waitFor();
  for (const viewport of [
    { width: 280, height: 480 },
    { width: 320, height: 568 },
    { width: 390, height: 844 },
  ]) {
    await edictPage.setViewportSize(viewport);
    await edictPage.waitForFunction(() => {
      const transcript = document.querySelector(".chat-transcript");
      const latest = transcript?.querySelector(".chat-line:last-child");
      return (
        transcript instanceof HTMLElement &&
        latest instanceof HTMLElement &&
        Math.abs(
          latest.getBoundingClientRect().top -
            transcript.getBoundingClientRect().top,
        ) <= 2
      );
    });
    const endingTranscript = await edictPage
      .locator(".chat-transcript")
      .boundingBox();
    const endingLines = await edictPage
      .locator(".chat-transcript .chat-line")
      .evaluateAll((lines) =>
        lines.map((line) => {
          const bounds = line.getBoundingClientRect();
          return { top: bounds.top, bottom: bounds.bottom };
        }),
      );
    assert.ok(
      endingTranscript &&
        endingLines.at(-1) &&
        Math.abs(endingLines.at(-1).top - endingTranscript.y) <= 2 &&
        endingLines
          .slice(0, -1)
          .every((line) => line.bottom <= endingTranscript.y),
      `The ending reply must begin cleanly at the transcript top without a clipped fragment at ${viewport.width}x${viewport.height}.`,
    );
    await edictPage.waitForFunction(
      () => !document.querySelector(".transcript-latest"),
    );
  }
  assert.deepEqual(
    edictErrors,
    [],
    "The historical May 1521 route must not produce browser errors.",
  );
  await edictContext.close();
  console.log(
    "PASS: Before the Envoy's Feast exposes its exact May 1521 source, foregrounds the unresolved coercive order and completes its historical route on a phone viewport.",
  );

  const chronicleContext = await browser.newContext({
    viewport: { width: 360, height: 640 },
    isMobile: true,
    hasTouch: true,
    acceptDownloads: true,
  });
  const chroniclePage = await chronicleContext.newPage();
  await chroniclePage.goto(appUrl, { waitUntil: "networkidle" });
  await chroniclePage
    .getByRole("button", { name: "The recorder and the king" })
    .click();
  await chroniclePage.getByRole("button", { name: "Begin journey" }).click();
  const chronicleInput = chroniclePage.getByRole("textbox", {
    name: /Write your message/,
  });
  await chronicleInput.fill("[I will write the truth](#)");
  await chronicleInput.press("Enter");
  await chroniclePage
    .getByText(/A new brush\. I can hear it from here/)
    .waitFor();
  await chroniclePage
    .getByRole("button", { name: /Open decision record/ })
    .click();
  const chronicleDecisions = chroniclePage.getByRole("dialog", {
    name: "What they remember",
  });
  await chronicleDecisions
    .getByText(/You told the eunuch you were there to record/)
    .waitFor();
  await chronicleDecisions
    .getByRole("button", { name: /Return to the conversation/ })
    .click();
  await chroniclePage.getByRole("button", { name: "Pause game" }).click();
  const downloadRecordButton = chroniclePage.getByRole("button", {
    name: "Download journey record",
  });
  const downloadRecordBounds = await downloadRecordButton.boundingBox();
  assert.ok(
    downloadRecordBounds && downloadRecordBounds.height >= 44,
    "The journey-record action must remain easy to tap on a phone.",
  );
  const [chronicleDownload] = await Promise.all([
    chroniclePage.waitForEvent("download"),
    downloadRecordButton.click(),
  ]);
  assert.equal(
    chronicleDownload.suggestedFilename(),
    "the-crown-of-joseon-the-recorder-and-the-king-historical.md",
    "The exported chronicle must use a readable, route-specific filename.",
  );
  const chronicleStream = await chronicleDownload.createReadStream();
  assert.ok(chronicleStream, "The browser must create the requested file.");
  const chronicleChunks = [];
  for await (const chunk of chronicleStream) chronicleChunks.push(chunk);
  const chronicleMarkdown = Buffer.concat(chronicleChunks).toString("utf8");
  assert.match(chronicleMarkdown, /# The Crown of Joseon/);
  assert.match(chronicleMarkdown, /## The recorder and the king/);
  assert.match(chronicleMarkdown, /Route: History-inspired fiction/);
  assert.ok(
    chronicleMarkdown.includes("\\[I will write the truth\\]\\(\\#\\)"),
    "Player text must be escaped so it cannot inject Markdown links into an exported record.",
  );
  assert.match(chronicleMarkdown, /Your honesty rose by 1/);
  assert.match(
    chronicleMarkdown,
    /https:\/\/sillok\.history\.go\.kr\/id\/kja_11003013_008/,
    "The player-owned file must retain its exact historical citation.",
  );
  assert.match(chronicleMarkdown, /No dialogue is a historical quotation/);
  await chronicleContext.close();
  console.log(
    "PASS: a player can download a private Markdown chronicle with the conversation, decision record and chapter sources.",
  );

  let catalogueApiAvailable = false;
  const cachedCatalogueContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await cachedCatalogueContext.addInitScript(
    (catalogue) => {
      localStorage.setItem(
        "joseon-game-episode-catalogue",
        JSON.stringify(catalogue),
      );
    },
    [
      {
        id: technicalEpisode.id,
        title: technicalEpisode.title,
        routes: ["historical", "drama"],
        historicalContext: {
          summary:
            "This cached context is available to browse without the game server.",
          dramatization: "The scene remains an invented conversation.",
          sources: [
            {
              title: "Cached test source",
              publisher: "Test publisher",
              url: "https://example.org/cached-source",
              supports: "A source citation shown in the cached catalogue.",
            },
          ],
        },
      },
    ],
  );
  const cachedCataloguePage = await cachedCatalogueContext.newPage();
  await cachedCataloguePage.route("**/api/episodes", (route) =>
    catalogueApiAvailable
      ? route.fulfill({
          status: 200,
          contentType: "application/json",
          json: [
            {
              id: technicalEpisode.id,
              title: technicalEpisode.title,
              routes: ["historical", "drama"],
            },
          ],
        })
      : route.abort("failed"),
  );
  await cachedCataloguePage.goto(appUrl, { waitUntil: "networkidle" });
  await cachedCataloguePage
    .getByRole("button", { name: technicalEpisode.title })
    .waitFor();
  assert.equal(
    await cachedCataloguePage
      .getByRole("button", { name: /reconnect to begin your journey/i })
      .isDisabled(),
    true,
    "A cached catalogue must never imply that the unavailable game server can create a session.",
  );
  await cachedCataloguePage
    .getByText(/browsing the last story catalogue saved on this device/i)
    .waitFor();
  await cachedCataloguePage
    .getByRole("button", { name: "History and sources" })
    .click();
  await cachedCataloguePage
    .getByRole("link", { name: /cached test source/i })
    .waitFor();
  await cachedCataloguePage
    .getByRole("button", { name: "Return to the game" })
    .click();
  catalogueApiAvailable = true;
  await cachedCataloguePage
    .getByRole("button", { name: "Retry connection" })
    .click();
  await cachedCataloguePage
    .getByRole("button", { name: "Begin journey" })
    .waitFor({ state: "visible" });
  assert.equal(
    await cachedCataloguePage
      .getByRole("button", { name: "Begin journey" })
      .isDisabled(),
    false,
    "A successful catalogue retry must unlock server-backed play.",
  );
  await cachedCatalogueContext.close();
  console.log(
    "PASS: when the catalogue API is unavailable, a valid local catalogue keeps chapter and source browsing available while session creation stays gated until retry succeeds.",
  );
} finally {
  await browser.close();
}

import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const options = parseOptions(process.argv.slice(2));
const author = required(options, "author");
const name = required(options, "name");
const why = required(options, "why");
const width = positiveInteger(options.width ?? "1440", "width");
const height = positiveInteger(options.height ?? "900", "height");
const flow = options.flow ?? (options.message ? "play" : "title");
const route = options.route ?? "historical";
const chapterId =
  options["chapter-id"] ??
  (["saved", "delete-confirmation"].includes(flow) ? "first-encounter" : null);
let savedChapterTitle = null;
const scenario = options.scenario ?? null;
const scenarios = {
  "dramatic-ending": {
    route: "drama",
    steps: [
      ["I will write the truth", /A new brush\. I can hear it from here/],
      ["The time and who came", /Hours and names/],
      [
        "Hand him the draft",
        /Now the account of this audience has to be written/,
      ],
      ["Hide a copy", /The second page goes under a loose floorboard/],
    ],
    ending: /The second page goes under a loose floorboard/,
  },
  "chapter-completion": {
    route: "historical",
    steps: [
      ["I will write the truth", /A new brush\. I can hear it from here/],
      ["The time and who came", /Hours and names/],
      [
        "Hand him the draft",
        /Now the account of this audience has to be written/,
      ],
      [
        "Record what was said and done",
        /You write it down and give the page to the archive/,
      ],
    ],
    ending: /You write it down and give the page to the archive/,
  },
  "salt-relief-historical": {
    route: "historical",
    steps: [
      [
        "Name Seong Un's request and the king's assent",
        /The line records a request and its acceptance/,
      ],
      [
        "Record assent without claiming that supplies arrived",
        /Your heading is almost ready/,
      ],
      [
        "Close with the recorded request and assent, leaving delivery open",
        /Your index records Seong Un's request/,
      ],
    ],
    ending: /Your index records Seong Un's request/,
  },
  "jeju-famine-fields-historical": {
    route: "historical",
    steps: [
      [
        "Name Lee Un as the petitioner and Jungjong as the one who agrees",
        /The entry records a plan/,
      ],
      [
        "Record approval of the plan without claiming cultivation began",
        /Your heading can preserve the proposal/,
      ],
      [
        "Name the approved plan and leave its execution open",
        /Your index records Lee Un's proposal/,
      ],
    ],
    ending: /Approval is where this record ends/,
  },
  "jeju-petition-mixed-ruling-historical": {
    route: "historical",
    steps: [
      [
        "Name Lee Un's petition, then identify the ministry as respondent",
        /it requests a register of households and grain received/,
      ],
      [
        "Record that reconsideration awaits household and grain records",
        /says not to carry out the request/,
      ],
      [
        "Keep the ministry, not the king's assent, as the source of this reply",
        /The answer is not only refusal/,
      ],
      [
        "Name the unpaid goods and the two-year half reduction separately",
        /one matter awaited records, one request was refused/,
      ],
      [
        "Close with the mixed decisions and leave later effects unclaimed",
        /The entry records the decisions, not their later administration or effects/,
      ],
    ],
    ending:
      /The entry records the decisions, not their later administration or effects/,
  },
  "court-natural-events-historical": {
    route: "historical",
    steps: [
      [
        "Record both events on the same day without claiming one caused the other",
        /Left and right chief councillors Nam Gon and Yi Yu-cheong/,
      ],
      [
        "Attribute the political reading and resignation offer to the councillors",
        /Jungjong replies that dismissing the chief councillors/,
      ],
      [
        "Record that Jungjong refuses the offers and calls for mutual correction",
        /The entry contains the day's reports/,
      ],
      [
        "Close with the court's attributed interpretation, not a causal claim",
        /does not establish a modern cause for the natural events/,
      ],
    ],
    ending: /does not establish a modern cause for the natural events/,
  },
  "april-diplomatic-report-historical": {
    route: "historical",
    steps: [
      [
        "Keep the emperor's death unconfirmed for now",
        /give different ages for the successor: one says thirteen/i,
      ],
      [
        "Do not choose which reported age is correct",
        /same account relays an imperial demand to select young women/i,
      ],
      [
        "Document the demand without implying compliance",
        /a provincial report gives the court a further account/i,
      ],
      [
        "Keep the received confirmation beside the royal decision",
        /preserves the chain of reports and the court's action/i,
      ],
    ],
    ending: /preserves the chain of reports and the court's action/i,
  },
  "envoy-feast-historical": {
    route: "historical",
    steps: [
      [
        "Mark the question as unresolved rather than implying a decision",
        /Yoon points to the new emperor's testament/i,
      ],
      [
        "Keep the release instruction distinct from the eunuch petition",
        /Jungjong agrees that an edict difficult to carry out should be explained/i,
      ],
      [
        "Stop at the referral to the State Council",
        /The index closes on a debate, not a resolution/i,
      ],
    ],
    ending: /The index closes on a debate, not a resolution/i,
  },
  "silver-reserve-historical": {
    route: "historical",
    steps: [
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
    ],
    ending: /The sources cited here do not establish that mining began/,
  },
};
const baseUrl = new URL(options.url ?? "http://127.0.0.1:5173/");
const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
const applicationDirectories = ["apps/", "packages/", "content/", "assets/"];
const applicationFiles = new Set([
  "package.json",
  "package-lock.json",
  "tsconfig.json",
]);

if (baseUrl.protocol !== "http:" || !localHosts.has(baseUrl.hostname)) {
  throw new Error(
    "Evidence capture only accepts an HTTP localhost preview URL.",
  );
}
if (options.message && options.message.length > 240) {
  throw new Error("--message must fit the game's 240-character chat limit.");
}
if (chapterId && !/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(chapterId)) {
  throw new Error("--chapter-id must be a valid authored chapter ID.");
}
if (scenario && !scenarios[scenario]) {
  throw new Error(`Unknown --scenario: ${scenario}.`);
}
if (scenario && options.message) {
  throw new Error("Use either --message or --scenario, not both.");
}

if (
  ![
    "title",
    "play",
    "sources",
    "help",
    "saved",
    "delete-confirmation",
    "journey-record",
  ].includes(flow)
) {
  throw new Error(
    "--flow must be title, play, sources, help, saved, delete-confirmation or journey-record.",
  );
}
if (!["historical", "drama"].includes(route)) {
  throw new Error("--route must be either historical or drama.");
}
if (scenario && (flow !== "play" || route !== scenarios[scenario].route)) {
  throw new Error(
    `--scenario ${scenario} requires --flow play --route ${scenarios[scenario].route}.`,
  );
}

// Read Git state before this capture creates its own untracked evidence files.
let revision = "unknown";
let workingTree = "unknown";
let applicationWorkingTree = "unknown";
let pendingEvidenceFiles = 0;
try {
  revision = execFileSync("git", ["rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const status = execFileSync(
    "git",
    ["status", "--porcelain", "--untracked-files=all"],
    {
      encoding: "utf8",
    },
  )
    .split("\n")
    .filter(Boolean);
  const changedPaths = status.map((line) => line.slice(3).split(" -> ").at(-1));
  workingTree = status.length ? "has uncommitted changes" : "clean";
  applicationWorkingTree = changedPaths.some(
    (changedPath) =>
      changedPath &&
      (applicationFiles.has(changedPath) ||
        applicationDirectories.some((directory) =>
          changedPath.startsWith(directory),
        )),
  )
    ? "has uncommitted application files"
    : "application files match code revision";
  pendingEvidenceFiles = changedPaths.filter((changedPath) =>
    changedPath?.startsWith("development-evidence/"),
  ).length;
} catch {
  workingTree = "Git metadata unavailable";
  applicationWorkingTree = "Git metadata unavailable";
}

const slug = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "capture";

const timestamp = new Date()
  .toISOString()
  .replace(/[-:]/g, "")
  .replace(/\.\d{3}Z$/, "Z");
const fileStem = `${timestamp}-${slug(author)}-${slug(name)}-${width}x${height}`;
const evidenceDirectory = path.resolve("development-evidence/gameplay");
const screenshotPath = path.join(evidenceDirectory, `${fileStem}.png`);
const manifestPath = path.join(evidenceDirectory, `${fileStem}.json`);

await mkdir(evidenceDirectory, { recursive: true });

let browser;
let page;
let captureStage = "launching Chromium";
try {
  browser = await chromium.launch({ headless: true });
  captureStage = "creating browser context";
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    isMobile: width <= 600,
    hasTouch: width <= 600,
    reducedMotion: "reduce",
  });
  page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  if (flow === "saved" || flow === "delete-confirmation") {
    captureStage = "creating a saved chapter for the title screen preview";
    const savedResponse = await fetch(new URL("/api/sessions", baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ episodeId: chapterId, route }),
    });
    if (!savedResponse.ok)
      throw new Error(
        `The preview save could not be created (${savedResponse.status}).`,
      );
    const savedSession = await savedResponse.json();
    savedChapterTitle = savedSession.scene.episodeTitle;
    const slot = `${savedSession.scene.episodeTitle}::${route}`;
    await page.addInitScript(
      ({ savedSlot, sessionId }) => {
        localStorage.setItem(
          "joseon-game-chapter-sessions",
          JSON.stringify({ [savedSlot]: sessionId }),
        );
      },
      { savedSlot: slot, sessionId: savedSession.id },
    );
  }

  captureStage = "opening the local preview";
  await page.goto(baseUrl.toString(), {
    waitUntil: "networkidle",
    timeout: 30_000,
  });
  await page
    .locator(".game-shell")
    .waitFor({ state: "visible", timeout: 15_000 });

  if (chapterId) {
    captureStage = `selecting chapter ${chapterId}`;
    const chapter = page.locator(
      `.chapter-choice[data-episode-id="${chapterId}"]`,
    );
    await chapter.waitFor({ state: "visible", timeout: 15_000 });
    await chapter.click();
  }

  if (flow === "title" || flow === "saved" || flow === "delete-confirmation") {
    captureStage = "waiting for the title screen";
    await page
      .locator(".title-screen")
      .waitFor({ state: "visible", timeout: 15_000 });
    await page
      .locator(".begin-button:not(:disabled)")
      .waitFor({ state: "visible", timeout: 15_000 });
    if (flow === "saved" && route === "drama") {
      await page
        .locator(".route-choice")
        .filter({ hasText: "Dramatic retelling" })
        .click();
    }
    if (flow === "delete-confirmation") {
      captureStage = "opening the saved-journey removal prompt";
      await page
        .getByRole("button", {
          name: `Remove ${route === "historical" ? "History-inspired fiction" : "Dramatic retelling"} saved journey for ${savedChapterTitle}`,
        })
        .click();
      await page
        .getByRole("dialog", { name: "Remove this saved journey?" })
        .waitFor({ state: "visible", timeout: 15_000 });
    }
  } else if (flow === "sources") {
    captureStage = "opening the historical sources panel";
    await page.getByRole("button", { name: "History and sources" }).click();
    await page
      .getByRole("dialog", { name: "History and sources" })
      .waitFor({ state: "visible", timeout: 15_000 });
    await page.waitForFunction(() => {
      const dialog = document.querySelector(".source-shade");
      const panel = document.querySelector(".source-panel");
      return (
        dialog instanceof HTMLElement &&
        document.activeElement === dialog &&
        panel?.scrollTop === 0
      );
    });
  } else {
    captureStage = "starting the selected story route";
    const routeButton = page.getByRole("button", {
      name:
        route === "historical"
          ? /History-inspired fiction \(prototype\)/
          : /Dramatic retelling/,
    });
    await routeButton.click();
    await page.locator(".begin-button:not(:disabled)").click();
    await page
      .locator(".dialogue-scene")
      .waitFor({ state: "visible", timeout: 15_000 });

    if (flow === "help") {
      captureStage = "opening the gameplay help panel";
      await page.getByRole("button", { name: "How to play" }).click();
      await page
        .getByRole("dialog", { name: "Your words guide the scene." })
        .waitFor({ state: "visible", timeout: 15_000 });
    }

    if (flow === "journey-record") {
      captureStage = "creating a choice and opening the journey record action";
      const input = page.getByRole("textbox", { name: /Write your message/ });
      await input.fill("I will write the truth");
      await page.getByRole("button", { name: "Send phrase" }).click();
      await page
        .getByText(/A new brush\. I can hear it from here/)
        .waitFor({ timeout: 15_000 });
      await page.getByRole("button", { name: "Pause game" }).click();
      await page
        .getByRole("dialog", { name: "The court waits." })
        .getByRole("button", { name: "Download journey record" })
        .waitFor({ state: "visible", timeout: 15_000 });
    }

    if (scenario) {
      captureStage = `playing the ${scenario} scenario`;
      const input = page.getByRole("textbox", { name: /Write your message/ });
      const scriptedScenario = scenarios[scenario];
      for (const [message, reply] of scriptedScenario.steps) {
        await input.fill(message);
        await page.getByRole("button", { name: "Send phrase" }).click();
        await page.getByText(reply).waitFor();
        await page.waitForFunction(
          (submitted) => {
            const transcript = document.querySelector(".chat-transcript");
            return Boolean(
              transcript?.textContent?.includes(submitted) &&
              !transcript.querySelector(".typing-indicator"),
            );
          },
          message,
          { timeout: 15_000 },
        );
      }
      await page.getByText(scriptedScenario.ending).waitFor();
      if (scenario === "dramatic-ending") {
        if (
          (await page.locator(".active-speaker").innerText()) !== "Narrator"
        ) {
          throw new Error("The dramatic ending did not reach the narrator.");
        }
        await page
          .getByRole("button", { name: "Open decision record, 4 decisions" })
          .click();
        await page
          .getByRole("dialog", { name: "What they remember" })
          .getByText(/You wrote the full account and hid a second copy/)
          .waitFor();
        await page
          .getByRole("button", { name: "Return to the conversation" })
          .click();
      }
      if (scenario === "chapter-completion") {
        if (
          (await page.locator(".active-speaker").innerText()) !== "Narrator"
        ) {
          throw new Error("The historical chapter did not reach its ending.");
        }
        await page
          .getByRole("button", { name: "Return to chapter selection" })
          .click();
        const completedChapter = page.locator(
          '.chapter-choice[data-episode-id="first-encounter"]',
        );
        await completedChapter.getByText("1 of 2 journeys complete").waitFor();
        await page
          .getByRole("button", {
            name: "Review ending for The recorder and the king · History-inspired fiction",
          })
          .waitFor();
      }
    } else if (options.message) {
      const input = page.getByRole("textbox", { name: /Write your message/ });
      await input.fill(options.message);
      await page.getByRole("button", { name: "Send phrase" }).click();
      await page
        .locator(".chat-transcript")
        .waitFor({ state: "visible", timeout: 15_000 });
      await page.waitForFunction(
        (submitted) => {
          const transcript = document.querySelector(".chat-transcript");
          return Boolean(
            transcript?.textContent?.includes(submitted) &&
            !transcript.querySelector(".typing-indicator"),
          );
        },
        options.message,
        { timeout: 15_000 },
      );
    }
  }

  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images].map((image) =>
        image.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              image.addEventListener("load", resolve, { once: true });
              image.addEventListener("error", resolve, { once: true });
            }),
      ),
    );
  });
  // Let the entry motion finish so the saved frame shows the actual HUD and stage.
  await page.waitForTimeout(400);
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });

  if (errors.length) {
    throw new Error(
      `The page logged browser errors; refusing to label this as a success:\n${errors.join("\n")}`,
    );
  }

  captureStage = "saving the labelled screenshot";
  await page.screenshot({ path: screenshotPath, animations: "disabled" });

  const manifest = {
    result: "success",
    capturedAt: new Date().toISOString(),
    author,
    scene: name,
    why,
    flow,
    route:
      flow === "play" ||
      flow === "help" ||
      flow === "saved" ||
      flow === "delete-confirmation" ||
      flow === "journey-record"
        ? route
        : null,
    chapterId,
    scenario,
    scenarioMessages: scenario
      ? scenarios[scenario].steps.map(([message]) => message)
      : [],
    typedMessage: options.message ?? null,
    localPreview: baseUrl.toString(),
    viewport: { width, height, mobileEmulation: width <= 600 },
    codeRevision: revision,
    workingTree,
    applicationWorkingTree,
    pendingEvidenceFiles,
    screenshot: path.relative(process.cwd(), screenshotPath),
  };
  await writeFile(
    manifestPath,
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
  console.log(`Screenshot: ${path.relative(process.cwd(), screenshotPath)}`);
  console.log(`Label: ${why}`);
  console.log(`Manifest: ${path.relative(process.cwd(), manifestPath)}`);
  await context.close();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  let diagnosticScreenshot = null;

  if (page && !page.isClosed()) {
    try {
      await page.screenshot({ path: screenshotPath, animations: "disabled" });
      diagnosticScreenshot = path.relative(process.cwd(), screenshotPath);
    } catch {
      // Keep the failure record even when the browser cannot save an image.
    }
  }

  const manifest = {
    result: "failure",
    capturedAt: new Date().toISOString(),
    author,
    scene: name,
    why,
    flow,
    route:
      flow === "play" ||
      flow === "help" ||
      flow === "saved" ||
      flow === "delete-confirmation" ||
      flow === "journey-record"
        ? route
        : null,
    chapterId,
    scenario,
    scenarioMessages: scenario
      ? scenarios[scenario].steps.map(([message]) => message)
      : [],
    typedMessage: options.message ?? null,
    localPreview: baseUrl.toString(),
    viewport: { width, height, mobileEmulation: width <= 600 },
    codeRevision: revision,
    workingTree,
    applicationWorkingTree,
    pendingEvidenceFiles,
    failedAt: captureStage,
    error: message,
    screenshot: diagnosticScreenshot,
  };

  await writeFile(
    manifestPath,
    `${JSON.stringify(manifest, null, 2)}\n`,
    "utf8",
  );
  console.error(`Capture failed during ${captureStage}: ${message}`);
  console.error(
    `Failure record: ${path.relative(process.cwd(), manifestPath)}`,
  );
  if (diagnosticScreenshot) {
    console.error(`Diagnostic screenshot: ${diagnosticScreenshot}`);
  }
  process.exitCode = 1;
} finally {
  await browser?.close();
}

function parseOptions(args) {
  const result = {};
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (!argument.startsWith("--")) {
      throw new Error(`Unexpected argument: ${argument}`);
    }
    const key = argument.slice(2);
    const value = args[index + 1];
    if (!value || value.startsWith("--")) {
      throw new Error(`Missing value for --${key}.`);
    }
    result[key] = value;
    index += 1;
  }
  return result;
}

function required(values, key) {
  const value = values[key]?.trim();
  if (!value)
    throw new Error(`Pass --${key} so the evidence can be properly labelled.`);
  return value;
}

function positiveInteger(value, label) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new Error(`--${label} must be a positive whole number.`);
  }
  return number;
}

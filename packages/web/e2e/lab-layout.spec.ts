import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

/**
 * Regressione strutturale del Laboratorio.
 *
 * Gli snapshot pixel sono fragili tra sistemi operativi (font e rendering
 * diversi in CI Linux vs macOS/Windows): qui verifichiamo la proprietà che
 * era davvero rotta — le tre colonne degli approcci devono essere affiancate
 * su desktop e impilate su mobile — e salviamo comunque screenshot nei due
 * temi come artefatto visivo consultabile dalla CI.
 */
const SHOT_DIR = "visual-screenshots";

test.beforeAll(() => {
  mkdirSync(SHOT_DIR, { recursive: true });
});

test.describe("Regressione layout Laboratorio", () => {
  test("desktop scuro: tre colonne affiancate, poi vista focus", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => localStorage.setItem("fd-theme", JSON.stringify("dark")));
    await page.goto("/#/laboratorio");
    await page.emulateMedia({ reducedMotion: "reduce" });

    const columns = page.locator(".approach-column");
    await expect(columns).toHaveCount(3);

    const tracks = await page
      .locator(".approach-columns")
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
    expect(tracks).toBe(3);

    const boxes = await columns.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width) };
      }),
    );
    expect(Math.abs(boxes[0].top - boxes[2].top)).toBeLessThanOrEqual(2);
    expect(boxes[1].left).toBeGreaterThan(boxes[0].left + boxes[0].width - 2);
    expect(boxes[2].left).toBeGreaterThan(boxes[1].left + boxes[1].width - 2);

    await page.locator(".approach-columns").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${SHOT_DIR}/lab-desktop-dark.png` });

    await page.getByRole("button", { name: /^Autonomo$/ }).click();
    await expect(columns).toHaveCount(1);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${SHOT_DIR}/lab-desktop-focus-dark.png` });
  });

  test("desktop chiaro: le tre colonne restano leggibili e si fotografano", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => localStorage.setItem("fd-theme", JSON.stringify("light")));
    await page.goto("/#/laboratorio");
    await page.emulateMedia({ reducedMotion: "reduce" });

    await expect(page.locator(".approach-column")).toHaveCount(3);
    await page.locator(".approach-columns").scrollIntoViewIfNeeded();
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${SHOT_DIR}/lab-desktop-light.png` });
  });

  test("mobile 390: colonne impilate, selettore a scorrimento, nessun overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => localStorage.setItem("fd-theme", JSON.stringify("dark")));
    await page.goto("/#/laboratorio");
    await page.emulateMedia({ reducedMotion: "reduce" });

    await expect(page.locator(".approach-column")).toHaveCount(3);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);

    const tops = await page
      .locator(".approach-column")
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
    expect(tops[2]).toBeGreaterThan(tops[0] + 200);

    const subjectScroller = page.locator(".subject-grid");
    const scrollable = await subjectScroller.evaluate(
      (el) => el.scrollWidth > el.clientWidth + 4,
    );
    expect(scrollable).toBe(true);

    await page.waitForTimeout(300);
    await page.screenshot({ path: `${SHOT_DIR}/lab-mobile-dark.png` });
  });

  test("attività guidata: selezione, esito e feedback restano visibili", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.addInitScript(() => localStorage.setItem("fd-theme", JSON.stringify("dark")));
    await page.goto("/#/laboratorio");
    await page.emulateMedia({ reducedMotion: "reduce" });

    const question = page.locator(".guided-question").first();
    await question.locator(".guided-options button").first().click();
    await expect(question.locator(".guided-options button.picked")).toHaveCount(1);

    await question.getByRole("button", { name: "Confronta la risposta" }).click();
    await expect(question.locator(".guided-options button.correct")).toHaveCount(1);
    await expect(question.locator(".guided-feedback")).toBeVisible();
    await expect(
      question.locator(".guided-feedback.is-correct, .guided-feedback.is-review"),
    ).toHaveCount(1);
  });

  test("traguardo a 12/12: mostra il riepilogo e porta all'autoverifica", async ({ page }) => {
    const ids = [
      "math",
      "law",
      "science",
      "history",
      "physics",
      "geography",
      "civics",
      "italian",
      "religion",
      "everyday-math",
      "english",
      "art",
    ];
    await page.addInitScript((list) => {
      localStorage.setItem("fd-theme", JSON.stringify("dark"));
      const works = Object.fromEntries(
        list.map((id) => [id, { choices: [0, 0], submitted: [true, true] }]),
      );
      localStorage.setItem("fd-lab-works", JSON.stringify(works));
    }, ids);

    await page.goto("/#/laboratorio");
    await page.emulateMedia({ reducedMotion: "reduce" });

    await expect(page.locator(".compare-counter")).toContainText("12/12");
    const milestone = page.locator(".lab-milestone");
    await expect(milestone).toBeVisible();
    await expect(milestone.getByRole("heading", { level: 3 })).toContainText(
      "Hai attraversato tutte le strade.",
    );

    await milestone.getByRole("button", { name: /Vai all.autoverifica/ }).click();
    await expect(page.locator(".quiz-panel")).toBeVisible();
  });

  test("lo scenario scelto resta dopo il ricaricamento", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => localStorage.setItem("fd-theme", JSON.stringify("dark")));
    await page.goto("/#/laboratorio");
    await page.emulateMedia({ reducedMotion: "reduce" });

    await page.locator(".subject-grid button").nth(1).click();
    await expect(page.locator(".scenario-brief h3")).toHaveText(
      "Un sospetto non è una colpa provata.",
    );

    await page.reload();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".scenario-brief h3")).toHaveText(
      "Un sospetto non è una colpa provata.",
    );
    await expect(page.locator(".subject-grid button.selected strong")).toHaveText("Diritto");
  });
});

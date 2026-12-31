import { expect, test } from "@playwright/test";

test.describe("Stampa di Laboratorio e autoverifica", () => {
  test("il Laboratorio in stampa nasconde i controlli e mostra tutte le tappe", async ({
    page,
  }) => {
    await page.goto("/#/laboratorio");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".approach-column")).toHaveCount(3);

    // A schermo, la tappa 2 e 3 di ogni colonna sono nel DOM ma nascoste.
    await expect(page.locator(".path-stage")).toHaveCount(9);
    await expect(page.locator(".path-stage.is-stage-hidden").first()).toBeHidden();

    await page.emulateMedia({ media: "print" });

    await expect(page.locator(".comparison-controls")).toBeHidden();
    await expect(page.locator(".stage-navigation")).toBeHidden();
    await expect(page.locator(".lab-tabs")).toBeHidden();
    // In stampa le tappe nascoste diventano visibili (3 colonne × 3 tappe).
    await expect(page.locator(".path-stage.is-stage-hidden").first()).toBeVisible();
    await expect(page.locator(".path-stage")).toHaveCount(9);
  });

  test("il ritratto dell'autoverifica in stampa espande la revisione e nasconde le azioni", async ({
    page,
  }) => {
    await page.goto("/#/laboratorio");
    await page.getByRole("button", { name: /Autoverifica/ }).click();

    for (let index = 0; index < 10; index += 1) {
      await page.locator(".answer-options button").first().click();
      await page.getByRole("button", { name: /Verifica la risposta/ }).click();
      await page
        .getByRole("button", { name: index === 9 ? "Vedi il risultato" : "Prossima domanda" })
        .click();
    }

    await expect(page.locator(".quiz-result")).toBeVisible();
    // Prima della stampa i dettagli revisione sono chiusi.
    await expect(page.locator(".results-review details p").first()).toBeHidden();

    await page.emulateMedia({ media: "print" });

    await expect(page.locator(".quiz-result-actions")).toBeHidden();
    await expect(page.locator(".results-review details p").first()).toBeVisible();
  });
});

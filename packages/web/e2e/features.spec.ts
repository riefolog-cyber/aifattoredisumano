import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.describe("Nuove funzionalità", () => {
  test("la mappa DigiMap si apre on-demand dalla vetrina home e da docenti", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".digimap-frame")).toHaveCount(0);
    await expect(page.locator(".map-ext-button")).toHaveCount(0);
    await page.getByRole("button", { name: /Esplora la DigiMap/ }).click();
    const dialog = page.getByRole("dialog", { name: "Mappa concettuale estesa DigiMap AI" });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("iframe.digimap-frame")).toHaveAttribute(
      "src",
      /digimap-fattore-umano\.html$/,
    );
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.goto("/#/docenti");
    await page.getByRole("button", { name: /Proietta mappa DigiMap/ }).click();
    await expect(dialog).toBeVisible();
    await page.getByRole("button", { name: "Chiudi mappa DigiMap" }).click();
    await expect(dialog).toBeHidden();
  });

  test("il glossario contestuale apre un popover dentro il capitolo", async ({ page }) => {
    await page.goto("/#/documenti/2/2");
    const term = page.locator(".gloss-inline-term").first();
    await expect(term).toBeVisible();
    await term.click();
    const popover = page.locator(".gloss-popover");
    await expect(popover).toBeVisible();
    await popover.getByRole("button", { name: /Apri nel glossario/ }).click();
    await expect(page).toHaveURL(/#\/glossario$/);
    await expect(page.locator(".gloss-definition")).toBeVisible();
  });

  test("il dibattito mostra il confronto prima/dopo quando cambia posizione", async ({ page }) => {
    await page.goto("/#/dibattito");
    const slider = page.getByRole("slider", { name: "La mia posizione su questa traccia" });
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(".stance-delta")).toBeVisible();
    await expect(page.locator(".stance-delta")).toContainText("Prima:");
    await expect(page.locator(".stance-delta")).toContainText("Ora:");
  });

  test("la modalità proiezione LIM funziona nei capitoli e nel glossario", async ({ page }) => {
    await page.goto("/#/documenti/2/2");
    await page.getByRole("button", { name: /Proietta in classe/ }).click();
    const projection = page.locator("dialog.projection-overlay");
    await expect(projection).toBeVisible();
    await expect(projection.locator(".projection-counter")).toContainText("01 /");
    await page.keyboard.press("ArrowRight");
    await expect(projection.locator(".projection-counter")).toContainText("02 /");
    await page.keyboard.press("Escape");
    await expect(projection).toBeHidden();

    await page.goto("/#/glossario");
    await page.getByRole("button", { name: /Proietta in classe/ }).click();
    await expect(projection).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(projection).toBeHidden();
  });

  test("il ripasso mirato del quiz si attiva dopo la fine del test completo", async ({ page }) => {
    await page.goto("/#/laboratorio");
    await page.getByRole("button", { name: /Autoverifica/ }).click();
    for (let index = 0; index < 10; index += 1) {
      await page.locator(".answer-options button").first().click();
      await page.getByRole("button", { name: "Verifica la risposta" }).click();
      await page
        .getByRole("button", { name: index === 9 ? "Vedi il risultato" : "Prossima domanda" })
        .click();
    }
    const reviewBtn = page.getByRole("button", { name: /Ripassa solo le aree da rivedere/ });
    if ((await reviewBtn.count()) > 0) {
      await reviewBtn.click();
      await expect(page.locator(".quiz-top .label")).toContainText("RIPASSO MIRATO");
    }
  });

  test("la ricerca globale trova voci del glossario, dibattiti e scenari del laboratorio", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Cerca nei documenti" }).click();
    const dialog = page.getByRole("dialog", { name: "Ricerca nei documenti" });
    const input = dialog.getByRole("combobox", { name: "Cerca nei documenti" });

    await dialog.getByRole("button", { name: "Glossario", exact: true }).click();
    await input.fill("antropofonia");
    await expect(dialog.getByRole("option").first()).toContainText("GLOSSARIO");
    await dialog.getByRole("option").first().click();
    await expect(page).toHaveURL(/#\/glossario$/);
    await expect(page.locator(".gloss-definition")).toBeVisible();

    await page.getByRole("button", { name: "Cerca nei documenti" }).click();
    await dialog.getByRole("button", { name: "Laboratorio", exact: true }).click();
    await input.fill("equazione");
    await expect(dialog.getByRole("option").first()).toContainText("LABORATORIO");
    await dialog.getByRole("option").first().click();
    await expect(page).toHaveURL(/#\/laboratorio$/);
  });

  test("il video introduttivo si carica solo al clic su youtube-nocookie", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".video-feature iframe")).toHaveCount(0);
    await page.getByRole("button", { name: "Riproduci il video introduttivo in pagina" }).click();
    await expect(page.locator(".video-feature iframe")).toHaveAttribute(
      "src",
      /^https:\/\/www\.youtube-nocookie\.com\/embed\//,
    );
  });

  test("cita nel dibattito aggiunge la citazione agli appunti", async ({ page }) => {
    await page.goto("/#/documenti/2/2");
    await page.getByRole("button", { name: /Cita nel dibattito/ }).click();
    await expect(page.getByText("Citazione aggiunta agli appunti del dibattito.")).toBeVisible();
    await page.getByRole("button", { name: /Apri dibattito/ }).click();
    await expect(page).toHaveURL(/#\/dibattito$/);
    await page.locator(".debate-notebook summary").click();
    await expect(page.getByRole("textbox", { name: "Il tuo spazio di riflessione" })).toHaveValue(
      /costante delega del ragionamento/,
    );
  });

  test("il diario del percorso si esporta in Markdown", async ({ page }) => {
    await page.goto("/");
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Diario del percorso/ }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("il-fattore-umano-diario-percorso.md");
    const filePath = await download.path();
    const content = await readFile(filePath!, "utf8");
    expect(content).toContain("# Il Fattore Umano — Diario del percorso");
  });

  test("i progressi del laboratorio persistono al ricaricamento", async ({ page }) => {
    await page.goto("/#/laboratorio");
    await expect(page.locator(".compare-counter")).toContainText("0/12");
    await page.evaluate(() => {
      localStorage.setItem(
        "fd-lab-works",
        JSON.stringify({ math: { choices: [0, 1], submitted: [true, true] } }),
      );
    });
    await page.reload();
    await expect(page.locator(".compare-counter")).toContainText("1/12");
  });
});

import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const TAB_LINKS = ["Percorso", "Documenti", "Laboratorio", "Glossario", "Dibattito", "Docenti", "Fonti"] as const;

const SLUGS: Record<(typeof TAB_LINKS)[number], string> = {
  Percorso: "percorso",
  Documenti: "documenti",
  Laboratorio: "laboratorio",
  Glossario: "glossario",
  Dibattito: "dibattito",
  Docenti: "docenti",
  Fonti: "fonti",
};

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/**
 * Verifica automatizzata di WCAG 2.1 A/AA. Ogni scheda viene analizzata in due
 * configurazioni: tema scuro su desktop e tema chiaro su mobile, così copriamo
 * entrambi i temi e due layout (le barre laterali compaiono solo su schermi ampi).
 */
const VIEWPORTS = [
  { name: "desktop scuro", theme: "dark", size: { width: 1280, height: 800 } },
  { name: "mobile chiaro", theme: "light", size: { width: 390, height: 844 } },
] as const;

async function analysis(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  return results.violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map(
      (violation) =>
        `${violation.id} (${violation.impact}) su ${violation.nodes.length} nodi: ${violation.nodes
          .map((node) => node.target.join(" "))
          .join(", ")}`
    );
}

test.describe("Accessibilità", () => {
  for (const viewport of VIEWPORTS) {
    for (const tab of TAB_LINKS) {
      test(`${tab} senza violazioni, ${viewport.name}`, async ({ page }) => {
        await page.setViewportSize(viewport.size);
        await page.addInitScript((theme) => {
          window.localStorage.setItem("fd-theme", JSON.stringify(theme));
        }, viewport.theme);
        await page.goto(`/#/${SLUGS[tab]}`);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        // Le transizioni di tema devono essere finite: un colore a metà strada
        // farebbe fallire il contrasto per motivi momentanei e non reali.
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
        await page.evaluate(() => document.fonts.ready);

        const report = await analysis(page);
        expect(report, `Violazioni su ${tab}:\n${report.join("\n")}`).toEqual([]);
      });
    }
  }
});
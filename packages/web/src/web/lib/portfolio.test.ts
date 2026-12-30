import { describe, expect, it } from "vitest";
import { buildProcessDiaryMarkdown } from "./portfolio";

describe("diario del percorso", () => {
  it("genera un dossier Markdown completo con capitoli, quiz e laboratorio", () => {
    const md = buildProcessDiaryMarkdown({
      completed: ["1:0", "1:1"],
      bestScore: 8,
      labWorks: {
        matematica: { choices: [0, 1], submitted: [true, true] },
        diritto: { choices: [0, null], submitted: [true, false] },
      },
      scenarios: [
        { id: "matematica", name: "Matematica", subject: "Algebra" },
        { id: "diritto", name: "Diritto", subject: "Costituzione" },
      ],
      now: new Date("2026-12-30T10:00:00Z"),
    });

    expect(md).toContain("# Il Fattore Umano — Diario del percorso");
    expect(md).toContain("**Capitoli del percorso letti:** 2/6");
    expect(md).toContain("**Record autoverifica:** 8/10");
    expect(md).toContain("**Scenari del laboratorio completati:** 1/2");
    expect(md).toContain("**Matematica** (Algebra)");
    expect(md).not.toContain("- **Diritto**");
    expect(md).toContain("So spiegare la tesi opposta con parole mie.");
  });
});

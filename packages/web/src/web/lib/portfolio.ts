import { CHAPTERS, chapterKey } from "./site";
import type { LabWorksMap } from "./progress";

export type DiaryScenario = { id: string; name: string; subject: string };

export type ProcessDiaryInput = {
  completed: readonly string[];
  bestScore: number | null;
  labWorks: LabWorksMap;
  scenarios: readonly DiaryScenario[];
  now?: Date;
};

export function buildProcessDiaryMarkdown(input: ProcessDiaryInput): string {
  const dateLabel = (input.now ?? new Date()).toLocaleDateString("it-IT", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const pathDone = CHAPTERS.filter(([, , , doc, section]) =>
    input.completed.includes(chapterKey(doc, section)),
  ).length;
  const doneScenarios = input.scenarios.filter((scenario) =>
    input.labWorks[scenario.id]?.submitted.every(Boolean),
  );

  const lines: string[] = [
    "# Il Fattore Umano — Diario del percorso",
    "",
    `> Esportato il ${dateLabel} · Dati salvati solo in locale nel browser`,
    "",
    "## Sintesi",
    "",
    `- **Capitoli del percorso letti:** ${pathDone}/${CHAPTERS.length} (totale sezioni completate: ${input.completed.length})`,
    `- **Record autoverifica:** ${input.bestScore !== null ? `${input.bestScore}/10` : "non ancora svolta"}`,
    `- **Scenari del laboratorio completati:** ${doneScenarios.length}/${input.scenarios.length}`,
    "",
    "## 1. Tappe del percorso",
    "",
  ];

  CHAPTERS.forEach(([title, , tag, doc, section], index) => {
    const done = input.completed.includes(chapterKey(doc, section));
    lines.push(`- [${done ? "x" : " "}] **0${index + 1}. ${title}** (${tag})`);
  });

  lines.push("", "## 2. Laboratorio — Confronto dei modelli", "");
  if (doneScenarios.length === 0) {
    lines.push("Nessuno scenario completato finora.");
  } else {
    doneScenarios.forEach((scenario) => {
      lines.push(`- **${scenario.name}** (${scenario.subject})`);
    });
  }

  lines.push(
    "",
    "## 3. Autovalutazione finale dello studente",
    "",
    "- [ ] So spiegare la tesi opposta con parole mie.",
    "- [ ] Ho portato almeno una prova e ho detto da dove viene.",
    "- [ ] Ho cambiato qualcosa nella mia posizione dopo il confronto? Perché?",
    "- [ ] Ho usato parole mie o formule prese da un modello?",
    "",
    "---",
    "Il Fattore Umano · riefolog-cyber.github.io/aifattoredisumano",
  );

  return lines.join("\n");
}

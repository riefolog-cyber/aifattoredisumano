import { normalizeCompleted } from "./site";

export type LabWork = {
  choices: (number | null)[];
  submitted: boolean[];
};

export type LabWorksMap = Record<string, LabWork>;

export type ProgressSnapshot = {
  app: "il-fattore-umano";
  version: 1;
  exportedAt: string;
  completed: string[];
  bestScore: number | null;
  labWorks?: LabWorksMap;
};

export function sanitizeLabWorks(input: unknown): LabWorksMap {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const result: LabWorksMap = {};
  for (const [id, raw] of Object.entries(input as Record<string, unknown>)) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const entry = raw as Record<string, unknown>;
    if (!Array.isArray(entry.choices) || !Array.isArray(entry.submitted)) continue;
    const choices = entry.choices.slice(0, 2).map((item) =>
      typeof item === "number" && Number.isInteger(item) && item >= 0 ? item : null,
    );
    const submitted = entry.submitted.slice(0, 2).map((item) => Boolean(item));
    while (choices.length < 2) choices.push(null);
    while (submitted.length < 2) submitted.push(false);
    result[id] = { choices, submitted };
  }
  return result;
}

export function buildProgressSnapshot(
  completed: readonly string[],
  bestScore: number | null,
  labWorks?: LabWorksMap,
): ProgressSnapshot {
  const snapshot: ProgressSnapshot = {
    app: "il-fattore-umano",
    version: 1,
    exportedAt: new Date().toISOString(),
    completed: normalizeCompleted(completed),
    bestScore,
  };
  if (labWorks) {
    const clean = sanitizeLabWorks(labWorks);
    if (Object.keys(clean).length > 0) snapshot.labWorks = clean;
  }
  return snapshot;
}

/** Legge un backup dei progressi; lancia un errore leggibile se non è valido. */
export function parseProgressSnapshot(text: string): {
  completed: string[];
  bestScore: number | null;
  labWorks?: LabWorksMap;
} {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Il file non è un JSON valido.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Formato non riconosciuto.");
  }
  const record = data as Record<string, unknown>;
  if (record.app !== "il-fattore-umano" || record.version !== 1) {
    throw new Error("Il file non è un backup dei progressi di questo sito.");
  }
  if (
    !Array.isArray(record.completed) ||
    record.completed.some((value) => typeof value !== "string" || !/^\d+:\d+$/.test(value))
  ) {
    throw new Error("Elenco dei capitoli non valido.");
  }
  const bestScore = record.bestScore;
  if (
    bestScore !== null &&
    (typeof bestScore !== "number" || !Number.isInteger(bestScore) || bestScore < 0 || bestScore > 10)
  ) {
    throw new Error("Punteggio del quiz non valido.");
  }
  const output: {
    completed: string[];
    bestScore: number | null;
    labWorks?: LabWorksMap;
  } = {
    completed: normalizeCompleted(record.completed as string[]),
    bestScore: bestScore as number | null,
  };
  if (record.labWorks !== undefined) {
    if (
      !record.labWorks ||
      typeof record.labWorks !== "object" ||
      Array.isArray(record.labWorks)
    ) {
      throw new Error("Attività del laboratorio non valide.");
    }
    output.labWorks = sanitizeLabWorks(record.labWorks);
  }
  return output;
}

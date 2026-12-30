export type SearchParagraph = { text: string };
export type SearchSection = { title: string; paragraphs: readonly SearchParagraph[] };
export type SearchDocument = { name: string; sections: readonly SearchSection[] };

export type SearchResult = {
  di: number;
  si: number;
  pi: number;
  title: string;
  doc: string;
  text: string;
};

export type GlobalSearchKind = "document" | "glossary" | "debate" | "lab";

export type GlobalSearchResult =
  | {
      kind: "document";
      di: number;
      si: number;
      pi: number;
      label: string;
      title: string;
      text: string;
    }
  | {
      kind: "glossary";
      term: string;
      label: string;
      title: string;
      text: string;
    }
  | {
      kind: "debate";
      debateIndex: number;
      label: string;
      title: string;
      text: string;
    }
  | {
      kind: "lab";
      scenarioId: string;
      label: string;
      title: string;
      text: string;
    };

export type SearchAllInput = {
  documents: readonly SearchDocument[];
  glossary: readonly { term: string; meaning: string }[];
  debates: readonly { title: string; question: string }[];
  scenarios: readonly { id: string; name: string; subject: string; title: string; task: string }[];
  query: string;
  scope?: "all" | GlobalSearchKind;
  limit?: number;
};

export function makeSnippet(text: string, query: string, size = 300) {
  if (text.length <= size) return text;
  const index = text.toLowerCase().indexOf(query.toLowerCase().trim());
  const start = Math.max(0, index - 80);
  return text.slice(start, start + size) + "…";
}

export const MAX_SEARCH_RESULTS = 60;

export function searchDocuments(
  documents: readonly SearchDocument[],
  query: string,
  limit = MAX_SEARCH_RESULTS,
): SearchResult[] {
  const term = query.toLowerCase().trim();
  if (term.length < 2) return [];
  const results: SearchResult[] = [];
  for (let di = 0; di < documents.length; di++) {
    const document = documents[di];
    for (let si = 0; si < document.sections.length; si++) {
      const section = document.sections[si];
      for (let pi = 0; pi < section.paragraphs.length; pi++) {
        const paragraph = section.paragraphs[pi];
        if (paragraph.text.toLowerCase().includes(term)) {
          results.push({ di, si, pi, title: section.title, doc: document.name, text: paragraph.text });
          if (results.length >= limit) return results;
        }
      }
    }
  }
  return results;
}

/**
 * Ricerca globale multi-sorgente: i passaggi dei documenti restano sempre
 * in testa per preservare la navigazione rapida da tastiera.
 */
export function searchAll(input: SearchAllInput): GlobalSearchResult[] {
  const term = input.query.toLowerCase().trim();
  if (term.length < 2) return [];
  const limit = input.limit ?? MAX_SEARCH_RESULTS;
  const scope = input.scope ?? "all";
  const out: GlobalSearchResult[] = [];

  if (scope === "all" || scope === "document") {
    for (const hit of searchDocuments(input.documents, input.query, limit)) {
      out.push({
        kind: "document",
        di: hit.di,
        si: hit.si,
        pi: hit.pi,
        label: `${hit.doc} · CAPITOLO ${hit.si + 1}`,
        title: hit.title.replace(/^\d+\. /, ""),
        text: hit.text,
      });
      if (out.length >= limit) return out;
    }
  }

  if (scope === "all" || scope === "glossary") {
    for (const entry of input.glossary) {
      if ((entry.term + " " + entry.meaning).toLowerCase().includes(term)) {
        out.push({
          kind: "glossary",
          term: entry.term,
          label: "GLOSSARIO",
          title: entry.term,
          text: entry.meaning,
        });
        if (out.length >= limit) return out;
      }
    }
  }

  if (scope === "all" || scope === "debate") {
    input.debates.forEach((debate, index) => {
      if ((debate.title + " " + debate.question).toLowerCase().includes(term)) {
        out.push({
          kind: "debate",
          debateIndex: index,
          label: `DIBATTITO · TRACCIA ${index + 1}`,
          title: debate.title,
          text: debate.question,
        });
      }
    });
    if (out.length >= limit) return out.slice(0, limit);
  }

  if (scope === "all" || scope === "lab") {
    for (const scenario of input.scenarios) {
      if (
        (scenario.name + " " + scenario.subject + " " + scenario.title + " " + scenario.task)
          .toLowerCase()
          .includes(term)
      ) {
        out.push({
          kind: "lab",
          scenarioId: scenario.id,
          label: `LABORATORIO · ${scenario.name.toUpperCase()}`,
          title: scenario.title,
          text: scenario.task,
        });
        if (out.length >= limit) return out;
      }
    }
  }

  return out;
}

import content from "../data/documents.json";
import { HighlightText } from "./highlight-text";

type GlossaryMatchEntry = {
  term: string;
  base: string;
  meaning: string;
};

const GLOSSARY_ENTRIES: GlossaryMatchEntry[] = content.glossary
  .map((entry) => ({
    term: entry.term,
    base: entry.term.split("(")[0].trim(),
    meaning: entry.meaning,
  }))
  .filter((entry) => entry.base.length >= 4)
  .sort((a, b) => b.base.length - a.base.length);

const ENTRY_BY_LOWER = new Map(GLOSSARY_ENTRIES.map((entry) => [entry.base.toLowerCase(), entry]));

const GLOSSARY_REGEX = new RegExp(
  `\\b(${GLOSSARY_ENTRIES.map((entry) =>
    entry.base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  ).join("|")})\\b`,
  "gi",
);

type GlossaryTextProps = {
  text: string;
  searchTerm: string;
  onSelectTerm: (term: string, meaning: string) => void;
};

export function GlossaryText({ text, searchTerm, onSelectTerm }: GlossaryTextProps) {
  if (searchTerm.trim().length >= 2) {
    return <HighlightText text={text} term={searchTerm} />;
  }

  const parts = text.split(GLOSSARY_REGEX);
  if (parts.length <= 1) return <>{text}</>;

  return (
    <>
      {parts.map((part, index) => {
        const entry = ENTRY_BY_LOWER.get(part.toLowerCase());
        if (!entry) return part;
        return (
          <button
            key={index}
            type="button"
            className="gloss-inline-term"
            onClick={() => onSelectTerm(entry.term, entry.meaning)}
            title={`Vedi definizione: ${entry.base}`}
          >
            {part}
          </button>
        );
      })}
    </>
  );
}

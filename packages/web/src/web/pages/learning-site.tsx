import { lazy, Suspense, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import content from "../data/documents.json";
import { scenarios as comparisonScenarios } from "../data/comparisons";
import { debateChallenges } from "../data/debate-challenges";
import { debateStances } from "../data/debate-stances";
import { ScrollTop } from "../components/scroll-top";
import { SearchDialog } from "../components/search-dialog";
import { SiteFooter } from "../components/site-footer";
import { SiteHeader } from "../components/site-header";
import { UpdatePrompt } from "../components/update-prompt";
import { HomeSection } from "../sections/home-section";
import type { LabView } from "../sections/lab-section";
import { downloadJson, downloadText } from "../lib/download";
import { buildProcessDiaryMarkdown } from "../lib/portfolio";
import {
  buildProgressSnapshot,
  parseProgressSnapshot,
  sanitizeLabWorks,
  type LabWorksMap,
} from "../lib/progress";
import { searchAll, type GlobalSearchKind, type GlobalSearchResult } from "../lib/search";
import {
  CHAPTERS,
  STORAGE_KEYS,
  chapterFromHash,
  chapterHash,
  chapterKey,
  isSectionVisible,
  normalizeCompleted,
  type ChapterRef,
  type Tab,
} from "../lib/site";
import { readRaw, writeRaw } from "../lib/storage";
import { applyTheme, initialTheme, readStoredTheme, type Theme } from "../lib/theme";
import { useHashTab } from "../lib/use-hash-tab";
import { useIdlePrefetch } from "../lib/use-idle-prefetch";
import { usePageMeta } from "../lib/use-page-meta";
import { useStored } from "../lib/use-stored";

const DocumentsSection = lazy(() =>
  import("../sections/documents-section").then((m) => ({ default: m.DocumentsSection })),
);
const LabSection = lazy(() =>
  import("../sections/lab-section").then((m) => ({ default: m.LabSection })),
);
const GlossarySection = lazy(() =>
  import("../sections/glossary-section").then((m) => ({ default: m.GlossarySection })),
);
const DebateSection = lazy(() =>
  import("../sections/debate-section").then((m) => ({ default: m.DebateSection })),
);
const TeachersSection = lazy(() =>
  import("../sections/teachers-section").then((m) => ({ default: m.TeachersSection })),
);
const SourcesSection = lazy(() =>
  import("../sections/sources-section").then((m) => ({ default: m.SourcesSection })),
);

const prefetchMainSections = () => {
  void import("../sections/documents-section");
  void import("../components/model-comparison");
};

type SearchFocus = {
  di: number;
  si: number;
  pi: number;
  query: string;
  shown: boolean;
};

type SearchScope = "all" | GlobalSearchKind;

/**
 * La sezione glossario in coda alla Guida didattica è coperta dal tab
 * Glossario: la si svuota per la ricerca mantenendo gli indici originali.
 */
const searchableDocuments = content.documents.map((document, di) => ({
  ...document,
  sections: document.sections.map((section, si) =>
    isSectionVisible(di, si) ? section : { ...section, paragraphs: [] },
  ),
}));

function resolveChapter(ref: ChapterRef | null): ChapterRef {
  if (!ref) return { doc: 0, section: 0 };
  const doc = Math.min(Math.max(ref.doc, 0), content.documents.length - 1);
  const sections = content.documents[doc].sections;
  let section = Math.min(Math.max(ref.section, 0), sections.length - 1);
  if (!isSectionVisible(doc, section)) {
    section = sections.findIndex((_, index) => isSectionVisible(doc, index));
  }
  return { doc, section: Math.max(section, 0) };
}

function readJsonRecord<T>(key: string, fallback: T): T {
  const raw = readRaw(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function SectionFallback() {
  return (
    <main className="inner-main" id="contenuto" tabIndex={-1}>
      <p className="lab-loading" role="status">
        Caricamento della sezione…
      </p>
    </main>
  );
}

export default function LearningSite() {
  const [tab, navigate] = useHashTab("Percorso");
  usePageMeta(tab);

  const [docIndex, setDocIndex] = useState(() => resolveChapter(chapterFromHash()).doc);
  const [section, setSection] = useState(() => resolveChapter(chapterFromHash()).section);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchFocus, setSearchFocus] = useState<SearchFocus | null>(null);
  const [searchScope, setSearchScope] = useState<SearchScope>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [labView, setLabView] = useState<LabView>("confronto");
  const [targetTerm, setTargetTerm] = useState<string | null>(null);
  const [targetDebate, setTargetDebate] = useState<number | null>(null);
  const [targetScenario, setTargetScenario] = useState<string | null>(null);
  const [completedStored, setCompletedStored] = useStored<(number | string)[]>(
    STORAGE_KEYS.completed,
    [],
  );
  const completed = useMemo(() => normalizeCompleted(completedStored), [completedStored]);
  const pathCompleted = CHAPTERS.filter(([, , , doc, section]) =>
    completed.includes(chapterKey(doc, section)),
  ).length;
  const [bestScore, setBestScore] = useStored<number | null>(STORAGE_KEYS.bestScore, null);
  const [theme, setTheme] = useStored<Theme>(STORAGE_KEYS.theme, initialTheme);
  const [announcement, setAnnouncement] = useState("");
  const previousTab = useRef(tab);

  useIdlePrefetch(prefetchMainSections);

  useEffect(() => {
    if (previousTab.current === tab) return;
    previousTab.current = tab;
    const main = document.getElementById("contenuto");
    main?.focus({ preventScroll: true });
    setAnnouncement(`Sezione ${tab} aperta.`);
  }, [tab]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setSearchOpen(true);
        return;
      }
      const target = event.target instanceof HTMLElement ? event.target : null;
      const typing =
        target?.isContentEditable ||
        (target ? ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) : false);
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = (event: MediaQueryListEvent) => {
      if (readStoredTheme() !== null) return;
      applyTheme(event.matches ? "light" : "dark");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEYS.theme) return;
      const next = readStoredTheme();
      if (next) setTheme(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [setTheme]);

  useEffect(() => {
    if (tab !== "Documenti") setSearchFocus(null);
  }, [tab]);

  useEffect(() => {
    if (tab !== "Documenti") return;
    const next = chapterHash(docIndex, section);
    if (window.location.hash !== next) window.history.replaceState(null, "", next);
  }, [tab, docIndex, section]);

  useEffect(() => {
    const syncChapter = () => {
      const ref = chapterFromHash();
      if (!ref) return;
      const next = resolveChapter(ref);
      setDocIndex(next.doc);
      setSection(next.section);
    };
    window.addEventListener("hashchange", syncChapter);
    return () => window.removeEventListener("hashchange", syncChapter);
  }, []);

  const results = useMemo(
    () =>
      searchAll({
        documents: searchableDocuments,
        glossary: content.glossary,
        debates: content.debates,
        scenarios: comparisonScenarios,
        query: deferredQuery,
        scope: searchScope,
      }),
    [deferredQuery, searchScope],
  );

  const go = (next: Tab) => {
    setSearchFocus(null);
    navigate(next);
    if (next === "Documenti") {
      window.history.replaceState(null, "", chapterHash(docIndex, section));
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const read = (
    documentIndex: number,
    sectionIndex: number,
    match?: { pi: number; query: string },
  ) => {
    setDocIndex(documentIndex);
    setSection(sectionIndex);
    setSearchOpen(false);
    setSearchFocus(
      match ? { di: documentIndex, si: sectionIndex, ...match, shown: false } : null,
    );
    navigate("Documenti");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const selectResult = (result: GlobalSearchResult) => {
    if (result.kind === "document") {
      read(result.di, result.si, { pi: result.pi, query: deferredQuery });
      return;
    }
    setSearchOpen(false);
    if (result.kind === "glossary") {
      setTargetTerm(result.term);
      go("Glossario");
      return;
    }
    if (result.kind === "debate") {
      setTargetDebate(result.debateIndex);
      go("Dibattito");
      return;
    }
    setTargetScenario(result.scenarioId);
    setLabView("confronto");
    go("Laboratorio");
  };

  const openPassage = (doc: number, section: number, term: string) => {
    const paragraphs = content.documents[doc]?.sections[section]?.paragraphs ?? [];
    const pi = term
      ? paragraphs.findIndex((paragraph) => paragraph.text.toLowerCase().includes(term.toLowerCase()))
      : -1;
    read(doc, section, pi >= 0 ? { pi, query: term } : undefined);
  };

  const markSearchFocusShown = useCallback(() => {
    setSearchFocus((current) => (current && !current.shown ? { ...current, shown: true } : current));
  }, []);

  const clearTargetTerm = useCallback(() => setTargetTerm(null), []);
  const clearTargetDebate = useCallback(() => setTargetDebate(null), []);
  const clearTargetScenario = useCallback(() => setTargetScenario(null), []);

  const toggleComplete = (key: string) => {
    const next = normalizeCompleted(completedStored);
    setCompletedStored(
      next.includes(key) ? next.filter((value) => value !== key) : [...next, key],
    );
  };

  const quoteToDebate = (debateIndex: number, citation: string) => {
    const existing = readJsonRecord<Record<string, string>>(STORAGE_KEYS.notes, {});
    const current = (existing[debateIndex] ?? "").trim();
    const updated = current ? `${current}\n\n${citation}` : citation;
    writeRaw(STORAGE_KEYS.notes, JSON.stringify({ ...existing, [debateIndex]: updated }));
  };

  const openDebate = (debateIndex: number) => {
    setTargetDebate(debateIndex);
    go("Dibattito");
  };

  const exportProgress = () => {
    const labWorks = sanitizeLabWorks(readJsonRecord<unknown>(STORAGE_KEYS.labWorks, {}));
    const labCount = Object.values(labWorks).filter((work) => work.submitted.every(Boolean)).length;
    downloadJson(
      "il-fattore-umano-progressi.json",
      buildProgressSnapshot(completed, bestScore, labWorks),
    );
    return `Backup creato: ${completed.length} capitoli completati${
      labCount > 0 ? `, ${labCount} scenari laboratorio` : ""
    }${bestScore !== null ? `, record ${bestScore}/10` : ""}.`;
  };

  const exportDiary = () => {
    const labWorks: LabWorksMap = sanitizeLabWorks(readJsonRecord<unknown>(STORAGE_KEYS.labWorks, {}));
    const stances = readJsonRecord<Record<string, number>>(STORAGE_KEYS.debateStance, {});
    const initialStances = readJsonRecord<Record<string, number>>(
      STORAGE_KEYS.debateInitialStance,
      {},
    );
    const moves = readJsonRecord<Record<string, string[]>>(STORAGE_KEYS.debateMoves, {});
    const notes = readJsonRecord<Record<string, string>>(STORAGE_KEYS.notes, {});
    const challenges = readJsonRecord<Record<string, number>>(STORAGE_KEYS.debateChallenges, {});
    const challengesWon = content.debates.filter(
      (_, index) => challenges[index] === debateChallenges[index]?.correct,
    ).length;

    const markdown = buildProcessDiaryMarkdown({
      completed,
      bestScore,
      labWorks,
      scenarios: comparisonScenarios,
      debates: content.debates,
      stances,
      initialStances,
      stancePoles: debateStances,
      moves,
      notes,
      challengesWon,
    });
    downloadText("il-fattore-umano-diario-percorso.md", markdown, "text/markdown;charset=utf-8");
    return "Diario del percorso esportato in Markdown.";
  };

  const importProgress = async (file: File) => {
    try {
      const parsed = parseProgressSnapshot(await file.text());
      if (
        (completed.length > 0 || bestScore !== null) &&
        !window.confirm("Sostituire i progressi presenti con quelli del file?")
      ) {
        return "Importazione annullata.";
      }
      setCompletedStored(parsed.completed);
      setBestScore(parsed.bestScore);
      if (parsed.labWorks) {
        writeRaw(STORAGE_KEYS.labWorks, JSON.stringify(parsed.labWorks));
      }
      return `Importati ${parsed.completed.length} capitoli completati.`;
    } catch (error) {
      return error instanceof Error ? error.message : "File non valido.";
    }
  };

  return (
    <div className="site-shell">
      <div className="sr-only site-announcer" role="status" aria-live="polite">
        {announcement}
      </div>

      <a
        className="skip-link"
        href="#contenuto"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("contenuto");
          main?.focus();
          main?.scrollIntoView();
        }}
      >
        Vai al contenuto
      </a>

      <SiteHeader
        tab={tab}
        completedCount={pathCompleted}
        theme={theme}
        onNavigate={go}
        onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {tab === "Percorso" && (
        <HomeSection
          completed={completed}
          bestScore={bestScore}
          onRead={read}
          onNavigate={go}
          onStartQuiz={() => {
            setLabView("quiz");
            go("Laboratorio");
          }}
          onOpenLab={() => {
            setLabView("confronto");
            go("Laboratorio");
          }}
          onExportDiary={() => {
            setAnnouncement(exportDiary());
          }}
        />
      )}

      {tab !== "Percorso" && (
        <Suspense fallback={<SectionFallback />}>
          {tab === "Documenti" && (
            <DocumentsSection
              docIndex={docIndex}
              section={section}
              focus={searchFocus}
              onFocusShown={markSearchFocusShown}
              completed={completed}
              onSelectDoc={(index) => {
                setDocIndex(index);
                setSection(0);
                setSearchFocus(null);
              }}
              onSelectSection={(index) => {
                setSection(index);
                setSearchFocus(null);
              }}
              onToggleComplete={toggleComplete}
              onOpenSearch={() => setSearchOpen(true)}
              onExportProgress={exportProgress}
              onImportProgress={importProgress}
              onExportDiary={exportDiary}
              onQuoteToDebate={quoteToDebate}
              onOpenDebate={openDebate}
              onOpenGlossaryTerm={(term) => {
                setTargetTerm(term);
                go("Glossario");
              }}
            />
          )}

          {tab === "Laboratorio" && (
            <LabSection
              labView={labView}
              bestScore={bestScore}
              onLabViewChange={setLabView}
              onBestScore={setBestScore}
              onOpenPassage={openPassage}
              initialScenarioId={targetScenario}
              onScenarioOpened={clearTargetScenario}
            />
          )}

          {tab === "Glossario" && (
            <GlossarySection
              onRead={read}
              initialTerm={targetTerm}
              onTermOpened={clearTargetTerm}
            />
          )}

          {tab === "Dibattito" && (
            <DebateSection
              initialDebateIndex={targetDebate}
              onDebateOpened={clearTargetDebate}
            />
          )}

          {tab === "Fonti" && <SourcesSection />}

          {tab === "Docenti" && (
            <TeachersSection
              onNavigate={go}
              onRead={read}
              onOpenLab={() => {
                setLabView("confronto");
                go("Laboratorio");
              }}
              onStartQuiz={() => {
                setLabView("quiz");
                go("Laboratorio");
              }}
            />
          )}
        </Suspense>
      )}

      <SiteFooter
        onOpenDocuments={() => {
          setDocIndex(0);
          setSection(0);
          go("Documenti");
        }}
        onOpenSources={() => go("Fonti")}
      />

      <ScrollTop />
      <UpdatePrompt />

      {searchOpen && (
        <SearchDialog
          highlightQuery={deferredQuery}
          query={query}
          scope={searchScope}
          results={results}
          onQueryChange={setQuery}
          onScopeChange={setSearchScope}
          onSelect={selectResult}
          onClose={() => setSearchOpen(false)}
        />
      )}
    </div>
  );
}

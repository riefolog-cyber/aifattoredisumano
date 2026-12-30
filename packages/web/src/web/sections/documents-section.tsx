import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
} from "react";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  Maximize2,
  Minimize2,
  Printer,
  Presentation,
  Search,
  Upload,
  X,
} from "lucide-react";
import content from "../data/documents.json";
import { CHAPTER_SUMMARIES } from "../data/chapter-summaries";
import { CHAPTERS, STORAGE_KEYS, chapterKey, isSectionVisible } from "../lib/site";
import { useStored } from "../lib/use-stored";
import { HighlightText } from "../components/highlight-text";
import { GlossaryText } from "../components/glossary-text";
import { ProjectionMode, type ProjectionSlide } from "../components/projection-mode";
import { PageHeading } from "../components/page-heading";
import { FIGURE_FOR_SECTION, ReadingFigure } from "../components/reading-figures";
import { ChapterCover } from "../components/chapter-cover";
import { ChapterShare } from "../components/chapter-share";
import { MiniMap } from "../components/concept-map";
import { PATH_BY_KEY, PATH_CHAPTERS } from "../data/path";

const PATH_CHAPTER_KEYS = new Set(
  CHAPTERS.map(([, , , doc, section]) => chapterKey(doc, section)),
);

function isTableParagraph(text: string) {
  return (
    text.includes(",") &&
    /^Gruppo|^Controllo,|^IA Oracolo,|^IA Socratico,|^Modello|^Approccio/.test(text)
  );
}

type DocumentsSectionProps = {
  docIndex: number;
  section: number;
  focus: { di: number; si: number; pi: number; query: string; shown: boolean } | null;
  onFocusShown: () => void;
  completed: string[];
  onSelectDoc: (index: number) => void;
  onSelectSection: (index: number) => void;
  onToggleComplete: (key: string) => void;
  onOpenSearch: () => void;
  onExportProgress: () => string;
  onImportProgress: (file: File) => Promise<string>;
  onExportDiary?: () => string;
  onQuoteToDebate?: (debateIndex: number, citation: string) => void;
  onOpenDebate?: (debateIndex: number) => void;
  onOpenGlossaryTerm?: (term: string) => void;
};

export function DocumentsSection({
  docIndex,
  section,
  focus,
  onFocusShown,
  completed,
  onSelectDoc,
  onSelectSection,
  onToggleComplete,
  onOpenSearch,
  onExportProgress,
  onImportProgress,
  onExportDiary,
  onQuoteToDebate,
  onOpenDebate,
  onOpenGlossaryTerm,
}: DocumentsSectionProps) {
  const safeDocIndex = Math.min(Math.max(docIndex, 0), content.documents.length - 1);
  const currentDoc = content.documents[safeDocIndex];
  const visibleIndices = currentDoc.sections
    .map((_, index) => index)
    .filter((index) => isSectionVisible(safeDocIndex, index));
  const safeSection = visibleIndices.includes(section)
    ? section
    : (visibleIndices[0] ?? 0);
  const currentSection = currentDoc.sections[safeSection];
  const position = visibleIndices.indexOf(safeSection);
  const activeFocus =
    focus && focus.di === safeDocIndex && focus.si === safeSection ? focus : null;
  const searchTerm = activeFocus ? activeFocus.query.trim() : "";
  const extraIndices = visibleIndices.filter(
    (index) => !PATH_CHAPTER_KEYS.has(chapterKey(safeDocIndex, index)),
  );
  const figureAfter = Math.min(2, Math.max(currentSection.paragraphs.length - 1, 0));

  const goToSection = (index: number) => {
    if (!visibleIndices.includes(index)) return;
    onSelectSection(index);
    window.scrollTo({ top: 200, behavior: "smooth" });
  };
  const paperRef = useRef<HTMLElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const [hitParagraph, setHitParagraph] = useState<number | null>(null);
  const [progressStatus, setProgressStatus] = useState("");
  const [readingScale, setReadingScale] = useStored<number>(STORAGE_KEYS.readingScale, 100);
  const [focusMode, setFocusMode] = useState(false);
  const [activeGloss, setActiveGloss] = useState<{ term: string; meaning: string } | null>(null);
  const [projectionOpen, setProjectionOpen] = useState(false);
  const scale = Math.min(130, Math.max(90, Math.round(readingScale / 10) * 10));
  const adjustScale = (delta: number) =>
    setReadingScale(Math.min(130, Math.max(90, scale + delta)));
  const summary = CHAPTER_SUMMARIES[chapterKey(safeDocIndex, safeSection)];
  const pathChapter = PATH_BY_KEY.get(chapterKey(safeDocIndex, safeSection));
  const pullAfter = pathChapter ? Math.min(3, Math.max(currentSection.paragraphs.length - 1, 0)) : -1;
  const leadIndex = currentSection.paragraphs.findIndex(
    (paragraph) => !paragraph.style.startsWith("Heading") && !isTableParagraph(paragraph.text),
  );

  useEffect(() => {
    document.documentElement.classList.toggle("reading-focus", focusMode);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFocusMode(false);
        setActiveGloss(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.documentElement.classList.remove("reading-focus");
    };
  }, [focusMode]);

  useEffect(() => {
    setActiveGloss(null);
  }, [safeDocIndex, safeSection]);

  const projectionSlides: ProjectionSlide[] = [
    {
      kicker: `${currentDoc.name} · CAPITOLO ${position + 1} DI ${visibleIndices.length}`,
      title: pathChapter ? pathChapter.shortTitle : currentSection.title.replace(/^\d+\. /, ""),
      body: pathChapter
        ? pathChapter.deck
        : (currentSection.paragraphs[leadIndex]?.text ?? "").slice(0, 320),
      note: pathChapter ? `${pathChapter.marginTerm}: ${pathChapter.marginText}` : undefined,
    },
    ...(pathChapter
      ? [
          {
            kicker: `CITAZIONE · ${pathChapter.quoteSource}`,
            title: pathChapter.marginTerm,
            body: `“${pathChapter.quote}”`,
          },
        ]
      : []),
    ...currentSection.paragraphs
      .filter((paragraph) => !paragraph.style.startsWith("Heading") && !isTableParagraph(paragraph.text))
      .slice(0, 6)
      .map((paragraph, idx) => ({
        kicker: `PASSAGGIO ${idx + 1}`,
        title: currentSection.title.replace(/^\d+\. /, ""),
        body: paragraph.text.length > 360 ? `${paragraph.text.slice(0, 360)}…` : paragraph.text,
      })),
  ];

  const importProgress = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setProgressStatus(await onImportProgress(file));
  };

  // Apre il capitolo di un risultato di ricerca sul paragrafo trovato:
  // scroll e alone valgono una sola volta, anche se si torna sulla sezione.
  useEffect(() => {
    if (!activeFocus) {
      setHitParagraph(null);
      return;
    }
    if (activeFocus.shown) return;
    const target = paperRef.current?.querySelector<HTMLElement>(
      `.paragraph-block[data-paragraph="${activeFocus.pi}"]`,
    );
    if (!target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    setHitParagraph(activeFocus.pi);
    onFocusShown();
  }, [activeFocus, onFocusShown]);

  useEffect(() => {
    if (hitParagraph === null) return;
    const timer = window.setTimeout(() => setHitParagraph(null), 2400);
    return () => window.clearTimeout(timer);
  }, [hitParagraph]);

  const words = currentSection.paragraphs.reduce(
    (total, paragraph) => total + paragraph.text.split(/\s+/).filter(Boolean).length,
    0,
  );
  const minutes = Math.max(1, Math.round(words / 180));

  // La barra di avanzamento si aggiorna direttamente sul DOM: evita un
  // re-render dell'intero articolo a ogni frame di scorrimento.
  useEffect(() => {
    const paper = paperRef.current;
    const bar = progressBarRef.current;
    if (!paper || !bar) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const total = paper.offsetHeight - window.innerHeight;
      const read = total <= 0 ? 1 : Math.min(Math.max(-paper.getBoundingClientRect().top, 0), total) / total;
      bar.style.width = `${Math.round(read * 100)}%`;
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [safeDocIndex, safeSection]);

  useEffect(() => {
    const paper = paperRef.current;
    if (!paper || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    paper.classList.add("reveal");
    const blocks = paper.querySelectorAll(".paragraph-block");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    blocks.forEach((block) => observer.observe(block));
    return () => {
      observer.disconnect();
      paper.classList.remove("reveal");
    };
  }, [safeDocIndex, safeSection]);

  const stepSection = (delta: number) => {
    const next = visibleIndices[position + delta];
    if (next === undefined) return;
    onSelectSection(next);
    window.scrollTo({ top: 200, behavior: "auto" });
  };

  return (
    <main className="inner-main" id="contenuto" tabIndex={-1}>
      <PageHeading
        label="LA BIBLIOTECA DEL PERCORSO"
        title="Leggi. Fermati. Interroga."
        text="Due documenti, un unico filo: l’autonomia del pensiero. Esplora i testi integrali del percorso."
      />
      <div className="doc-toolbar">
        <div className="segmented">
          {content.documents.map((document, index) => (
            <button
              key={document.name}
              className={docIndex === index ? "selected" : ""}
              aria-pressed={docIndex === index}
              onClick={() => onSelectDoc(index)}
            >
              {document.name}
            </button>
          ))}
        </div>
        <div className="doc-tools">
          <button className="text-button" onClick={onOpenSearch}>
            <Search size={17} /> Cerca nei testi
          </button>
          <a
            className="text-button"
            href={`${import.meta.env.BASE_URL}${currentDoc.file.replace(/^\//, "")}`}
            download
            title={`Scarica il documento originale (${currentDoc.name})`}
          >
            <FileDown size={16} /> DOCX originale
          </a>
          <button
            className="text-button"
            title="Capitoli letti, laboratorio e record del quiz"
            onClick={() => setProgressStatus(onExportProgress())}
          >
            <Download size={16} /> Esporta progressi
          </button>
          {onExportDiary && (
            <button
              className="text-button"
              title="Diario riepilogativo del percorso in Markdown"
              onClick={() => setProgressStatus(onExportDiary())}
            >
              <Download size={16} /> Diario (.md)
            </button>
          )}
          <button
            className="text-button"
            title="Ripristina capitoli letti e record del quiz"
            onClick={() => importRef.current?.click()}
          >
            <Upload size={16} /> Importa
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={importProgress}
          />
        </div>
      </div>
      {progressStatus && (
        <p className="progress-status" role="status">
          {progressStatus}
        </p>
      )}
      {extraIndices.length > 0 && (
        <details className="extra-sections">
          <summary>
            <span>Oltre il percorso · {extraIndices.length} approfondimenti in questo documento</span>
            <span className="small-muted">Sezioni integrali non incluse nelle 6 tappe</span>
          </summary>
          <div className="extra-sections-list">
            {extraIndices.map((index) => (
              <button key={index} onClick={() => goToSection(index)}>
                <span className="extra-index">0{visibleIndices.indexOf(index) + 1}</span>
                <span>{currentDoc.sections[index].title.replace(/^\d+\. /, "")}</span>
                <ArrowUpRight size={15} />
              </button>
            ))}
          </div>
        </details>
      )}
      <div className="reader-layout">
        <aside className="reader-sidebar">
          <MiniMap
            doc={safeDocIndex}
            section={safeSection}
            onSelect={(doc, section) => {
              onSelectDoc(doc);
              onSelectSection(section);
            }}
          />
          <div className="label">INDICE DEL DOCUMENTO</div>
          {visibleIndices.map((index) => {
            const item = currentDoc.sections[index];
            return (
              <button
                key={item.title}
                className={index === safeSection ? "selected" : ""}
                aria-current={index === safeSection ? "true" : undefined}
                onClick={() => goToSection(index)}
              >
                <span>0{visibleIndices.indexOf(index) + 1}</span>
                {item.title.replace(/^\d+\. /, "")}
                {completed.includes(chapterKey(safeDocIndex, index)) && (
                  <span className="read-dot" role="img" aria-label="Capitolo letto" />
                )}
              </button>
            );
          })}
        </aside>
        <article
          className="reading-paper"
          ref={paperRef}
          key={`${safeDocIndex}-${safeSection}`}
          style={{ "--reading-scale": scale / 100 } as CSSProperties}
        >
          <div className="print-cover" aria-hidden="true">
            <span className="print-cover-brand">IL FATTORE UMANO</span>
            <h1>{currentSection.title.replace(/^\d+\. /, "")}</h1>
            <p>{currentDoc.name}</p>
            <p>prof. Riefolo Giovanni · Ferraris-Fermi, Verona</p>
            <p>
              Capitolo {position + 1} di {visibleIndices.length} ·{" "}
              {currentSection.paragraphs.length} paragrafi · ~{minutes} min di lettura
            </p>
            <p className="print-cover-url">riefolog-cyber.github.io/aifattoredisumano</p>
            <p>Versione 13 novembre 2026 · Uso didattico</p>
          </div>
          {pathChapter ? (
            <ChapterCover
              chapter={pathChapter}
              fullTitle={currentSection.title}
              total={PATH_CHAPTERS.length}
              minutes={minutes}
            />
          ) : (
            <div className="reading-visual">
              <span className="reading-num" aria-hidden="true">
                {String(position + 1).padStart(2, "0")}
              </span>
              <div className="reading-meta">
                {currentDoc.name} <span>CAPITOLO {position + 1} / {visibleIndices.length}</span>
              </div>
              <h2>{currentSection.title.replace(/^\d+\. /, "")}</h2>
              <div className="reading-stats">
                <span>{currentSection.paragraphs.length} paragrafi</span>
                <span>~{minutes} min di lettura</span>
              </div>
            </div>
          )}
          <div className="reading-tools-row">
            <div className="reading-tools" role="group" aria-label="Dimensione del testo">
              <span className="label">TESTO</span>
              <button
                onClick={() => adjustScale(-10)}
                disabled={scale <= 90}
                >
<span aria-hidden="true">A−</span>
<span className="sr-only">Riduci il testo</span>
              </button>
              <span className="reading-scale" aria-live="polite">
                {scale}%
              </span>
              <button
                onClick={() => adjustScale(10)}
                disabled={scale >= 130}
                >
<span aria-hidden="true">A+</span>
<span className="sr-only">Ingrandisci il testo</span>
              </button>
            </div>
            <div className="reading-tools-actions">
              <button
                className="reading-mode-button"
                onClick={() => setProjectionOpen(true)}
              >
                <Presentation size={15} /> Proietta in classe
              </button>
              <button
                className="reading-mode-button"
                aria-pressed={focusMode}
                onClick={() => setFocusMode((value) => !value)}
              >
                {focusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                {focusMode ? "Modalità normale" : "Modalità lettura"}
              </button>
            </div>
          </div>
          {focusMode && (
            <button className="focus-exit" onClick={() => setFocusMode(false)}>
              <Minimize2 size={16} /> Esci dalla lettura
            </button>
          )}
          {summary && (
            <aside className="chapter-summary" aria-label="Sintesi in tre punti">
              <span className="label">IN TRE PUNTI</span>
              <ul>
                {summary.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </aside>
          )}
          {pathChapter && (
            <aside className="margin-note">
              <span className="label">PAROLA CHIAVE</span>
              <strong>{pathChapter.marginTerm}</strong>
              <p>{pathChapter.marginText}</p>
              <a href="#/glossario">
                Apri il glossario <ArrowUpRight size={12} />
              </a>
            </aside>
          )}
          <div className="reading-progress" aria-hidden="true">
            <span ref={progressBarRef} />
          </div>
          {currentSection.paragraphs.map((paragraph, index) => {
            const figure =
              index === figureAfter ? FIGURE_FOR_SECTION[`${safeDocIndex}:${safeSection}`] : undefined;
            const heading = paragraph.style.startsWith("Heading");
            const table = isTableParagraph(paragraph.text);
            return (
              <div
                className={`paragraph-block${hitParagraph === index ? " search-hit" : ""}`}
                data-paragraph={index}
                key={index}
              >
                {figure && (
                  <figure className="reading-figure">
                    <ReadingFigure kind={figure.kind} />
                    <figcaption>{figure.caption}</figcaption>
                  </figure>
                )}
                {heading ? (
                  <h3>
                    <HighlightText text={paragraph.text} term={searchTerm} />
                  </h3>
                ) : table ? (
                  <div className="original-table-row">
                    <HighlightText text={paragraph.text} term={searchTerm} />
                  </div>
                ) : (
                  <p
                    className={[
                      paragraph.text.startsWith("Risposta") ? "original-answer" : "",
                      index === leadIndex ? "lead" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <GlossaryText
                      text={paragraph.text}
                      searchTerm={searchTerm}
                      onSelectTerm={(term, meaning) => setActiveGloss({ term, meaning })}
                    />
                  </p>
                )}
                {pathChapter && index === pullAfter && (
                  <blockquote className="pull-quote">
                    “{pathChapter.quote}”
                    <cite>{pathChapter.quoteSource}</cite>
                  </blockquote>
                )}
              </div>
            );
          })}
          {pathChapter && <ChapterShare chapter={pathChapter} onQuoteToDebate={onQuoteToDebate} onOpenDebate={onOpenDebate} />}
          <div className="reading-footer">
            <button
              disabled={position <= 0}
              onClick={() => stepSection(-1)}
            >
              <ChevronLeft size={17} /> Precedente
            </button>
            <button
              className="mark-complete"
              aria-pressed={completed.includes(chapterKey(safeDocIndex, safeSection))}
              onClick={() => onToggleComplete(chapterKey(safeDocIndex, safeSection))}
            >
              <Check size={17} />
              {completed.includes(chapterKey(safeDocIndex, safeSection))
                ? "Capitolo completato"
                : "Segna come letto"}
            </button>
            <button
              disabled={position >= visibleIndices.length - 1}
              onClick={() => stepSection(1)}
            >
              Successivo <ChevronRight size={17} />
            </button>
            <button onClick={() => window.print()}>
              <Printer size={16} /> Stampa / PDF
            </button>
          </div>
        </article>
      </div>
      {activeGloss && (
        <aside
          className="gloss-popover"
          role="region"
          aria-label={`Definizione: ${activeGloss.term}`}
        >
          <div className="gloss-popover-head">
            <div>
              <span className="label">DAL GLOSSARIO</span>
              <h4>{activeGloss.term.split("(")[0].trim()}</h4>
            </div>
            <button
              type="button"
              className="gloss-popover-close"
              aria-label="Chiudi definizione"
              onClick={() => setActiveGloss(null)}
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <p>{activeGloss.meaning}</p>
          {onOpenGlossaryTerm && (
            <button
              type="button"
              className="gloss-popover-link"
              onClick={() => {
                const term = activeGloss.term;
                setActiveGloss(null);
                onOpenGlossaryTerm(term);
              }}
            >
              Apri nel glossario <ArrowUpRight size={13} aria-hidden="true" />
            </button>
          )}
        </aside>
      )}
      {projectionOpen && (
        <ProjectionMode
          deckTitle={currentSection.title.replace(/^\d+\. /, "")}
          slides={projectionSlides}
          onClose={() => setProjectionOpen(false)}
        />
      )}
    </main>
  );
}


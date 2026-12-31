import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Layers,
  ListChecks,
  Printer,
} from "lucide-react";
import { quiz, quizAreas } from "../data/quiz";
import { QUIZ_AREA_CHAPTER } from "../data/path";
import { QUIZ_SOURCES } from "../data/quiz-sources";
import { QuizPortrait } from "../components/quiz-portrait";
import { PageHeading } from "../components/page-heading";
import { downloadText } from "../lib/download";
import { readRaw, writeRaw } from "../lib/storage";
import {
  QUIZ_SIZE,
  QUIZ_VERSION,
  emptyQuizProgress,
  isQuizComplete,
  quizScore,
  selectQuizByAreas,
  selectQuizQuestions,
  type QuizProgress,
  type QuizQuestion,
} from "../lib/quiz";
import { STORAGE_KEYS } from "../lib/site";
import { useStored } from "../lib/use-stored";

const ModelComparison = lazy(() =>
  import("../components/model-comparison").then((module) => ({
    default: module.ModelComparison,
  })),
);

export type LabView = "confronto" | "quiz";

type LabSectionProps = {
  labView: LabView;
  bestScore: number | null;
  onLabViewChange: (view: LabView) => void;
  onBestScore: Dispatch<SetStateAction<number | null>>;
  onOpenPassage: (doc: number, section: number, term: string) => void;
  initialScenarioId?: string | null;
  onScenarioOpened?: () => void;
};

function createQuizSeed() {
  return Math.floor(Math.random() * 1_000_000_000) + 1;
}

function saveQuizSeed(seed: number) {
  writeRaw(STORAGE_KEYS.quizSeed, String(seed));
}

function readQuizSeed() {
  const raw = readRaw(STORAGE_KEYS.quizSeed);
  const value = raw ? Number(raw) : Number.NaN;
  if (Number.isFinite(value) && value > 0) return value;
  const seed = createQuizSeed();
  saveQuizSeed(seed);
  return seed;
}

export function LabSection({
  labView,
  bestScore,
  onLabViewChange,
  onBestScore,
  onOpenPassage,
  initialScenarioId,
  onScenarioOpened,
}: LabSectionProps) {
  const [progress, setProgress] = useStored<QuizProgress>(STORAGE_KEYS.quiz, emptyQuizProgress);
  const [seed, setSeed] = useState(readQuizSeed);
  const [reviewAreas, setReviewAreas] = useState<string[] | null>(null);
  const [shareStatus, setShareStatus] = useState("");
  const questions = useMemo(
    () =>
      reviewAreas && reviewAreas.length > 0
        ? selectQuizByAreas(quiz, reviewAreas, Math.min(6, QUIZ_SIZE), seed)
        : selectQuizQuestions(quiz, QUIZ_SIZE, seed),
    [reviewAreas, seed],
  );
  const answers = progress.answers;
  const score = quizScore(answers, questions);
  const complete = isQuizComplete(progress, questions);
  const question = questions[Math.min(progress.pos, questions.length - 1)];
  const areaResults = quizAreas
    .map((area) => {
      const rows = questions
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => item.area === area);
      return {
        area,
        total: rows.length,
        correct: rows.filter(({ item, index }) => answers[index] === item.correct).length,
      };
    })
    .filter((entry) => entry.total > 0);
  const sourceFor = (item: QuizQuestion) =>
    QUIZ_SOURCES[quiz.findIndex((entry) => entry.q === item.q)];

  // Le riprese salvate con una banca o un formato precedente non sono più
  // allineate alle nuove estrazioni: si azzerano una sola volta.
  useEffect(() => {
    const key = STORAGE_KEYS.quizVersion;
    if (readRaw(key) === String(QUIZ_VERSION)) return;
    writeRaw(key, String(QUIZ_VERSION));
    setProgress(emptyQuizProgress);
  }, [setProgress]);

  useEffect(() => {
    if (!complete || reviewAreas) return;
    onBestScore((current) => (current === null || score > current ? score : current));
  }, [complete, reviewAreas, score, onBestScore]);

  const restartQuiz = () => {
    const nextSeed = createQuizSeed();
    saveQuizSeed(nextSeed);
    setSeed(nextSeed);
    setReviewAreas(null);
    setProgress(emptyQuizProgress);
  };

  const startTargetedReview = (areas: string[]) => {
    const nextSeed = createQuizSeed();
    setSeed(nextSeed);
    setReviewAreas(areas);
    setProgress(emptyQuizProgress);
  };

  const optionState = (index: number) => {
    if (!progress.submitted) return progress.selected === index ? "picked" : "";
    if (index === question.correct) return "correct";
    return progress.selected === index ? "incorrect" : "";
  };

  const exportResult = () => {
    const lines = [
      "IL FATTORE UMANO — ESITO DELL'AUTOVERIFICA",
      new Date().toLocaleString("it-IT"),
      `Punteggio: ${score}/${questions.length}`,
      "",
      ...areaResults.map(
        (entry) => `${entry.area}: ${entry.correct}/${entry.total}`,
      ),
      "",
      ...questions.map((item, index) => {
        const given = answers[index];
        return [
          `${index + 1}. ${item.q}`,
          `Risposta data: ${given !== undefined ? item.a[given] : "—"}`,
          `Risposta corretta: ${item.a[item.correct]}`,
          given === item.correct ? "Esito: corretta" : "Esito: da rivedere",
        ].join("\n");
      }),
    ];
    downloadText("il-fattore-umano-esito.txt", lines.join("\n\n"));
  };

  const copyResult = async () => {
    const text = [
      "IL FATTORE UMANO — RITRATTO DELL'AUTOVERIFICA",
      `Punteggio: ${score}/${questions.length}`,
      ...areaResults.map((entry) => `${entry.area}: ${entry.correct}/${entry.total}`),
      "riefolog-cyber.github.io/aifattoredisumano",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setShareStatus("Esito copiato negli appunti.");
    } catch {
      setShareStatus("Copia non disponibile in questo browser.");
    }
  };

  return (
    <main className="inner-main" id="contenuto" tabIndex={-1}>
      <PageHeading
        label="DAL PRODOTTO AL PROCESSO"
        title="Allena il tuo giudizio."
        text="Non conta soltanto trovare una risposta. Conta capire come ci sei arrivato."
      />
      <div className="segmented lab-tabs">
        <button
          className={labView === "confronto" ? "selected" : ""}
          aria-pressed={labView === "confronto"}
          onClick={() => onLabViewChange("confronto")}
        >
          <Layers size={17} /> Confronto dei modelli
        </button>
        <button
          className={labView === "quiz" ? "selected" : ""}
          aria-pressed={labView === "quiz"}
          onClick={() => onLabViewChange("quiz")}
        >
          <ListChecks size={17} /> Autoverifica · {QUIZ_SIZE} domande
        </button>
      </div>
      {labView === "confronto" ? (
        <Suspense
          fallback={
            <p className="lab-loading" role="status">
              Caricamento del laboratorio…
            </p>
          }
        >
          <ModelComparison
            initialScenarioId={initialScenarioId}
            onScenarioOpened={onScenarioOpened}
            onOpenQuiz={() => onLabViewChange("quiz")}
          />
        </Suspense>
      ) : (
        <section className="quiz-panel">
          {complete ? (
            <div className="quiz-result">
              <span className="eyebrow">IL TUO RISULTATO</span>
              <h2>
                {score}
                <span>/{questions.length}</span>
              </h2>
              <h3>
                {score >= 8
                  ? "Il pensiero critico è in movimento."
                  : "Ogni dubbio è un punto di partenza."}
              </h3>
              <p>
                Rileggi le spiegazioni e torna ai capitoli per approfondire. Miglior risultato
                salvato in questo browser: {bestScore ?? score}/{questions.length}.
              </p>
              <QuizPortrait areas={areaResults} />
              <div className="quiz-areas" aria-live="polite">
                <span className="label">DOVE TORNARE</span>
                {areaResults.every((entry) => entry.correct === entry.total) ? (
                  <p className="areas-ok">Nessun punto debole: hai colto tutte le aree del percorso.</p>
                ) : (
                  <>
                    <ul>
                      {areaResults
                        .filter((entry) => entry.correct < entry.total)
                        .map((entry) => {
                          const target = QUIZ_AREA_CHAPTER[entry.area];
                          return (
                            <li key={entry.area}>
                              <button
                                className="inline-link"
                                onClick={() => onOpenPassage(target.doc, target.section, "")}
                              >
                                {entry.area}
                              </button>
                              <span>
                                {entry.correct}/{entry.total} · rileggi la tappa
                              </span>
                            </li>
                          );
                        })}
                    </ul>
                    {!reviewAreas && (
                      <button
                        type="button"
                        className="text-button"
                        onClick={() =>
                          startTargetedReview(
                            areaResults
                              .filter((entry) => entry.correct < entry.total)
                              .map((entry) => entry.area),
                          )
                        }
                      >
                        Ripassa solo le aree da rivedere <ArrowRight size={15} />
                      </button>
                    )}
                  </>
                )}
              </div>
              <div className="results-review">
                {questions.map((item, index) => (
                  <details key={item.q}>
                    <summary>
                      <span className={answers[index] === item.correct ? "right" : "wrong"}>
                        {answers[index] === item.correct ? "✓" : "×"}
                      </span>
                      {index + 1}. {item.q}
                    </summary>
                    <p>La tua risposta: {item.a[answers[index]]}</p>
                    <p>
                      <b>Risposta corretta:</b> {item.a[item.correct]}
                    </p>
                    <p>{item.explanation}</p>
                    {(() => {
                      const source = sourceFor(item);
                      if (!source) return null;
                      return (
                        <button
                          className="passage-link"
                          onClick={() => onOpenPassage(source.doc, source.section, source.term)}
                        >
                          Vai al passaggio <ArrowUpRight size={14} />
                        </button>
                      );
                    })()}
                  </details>
                ))}
              </div>
              <div className="quiz-result-actions">
                <button className="primary" onClick={restartQuiz}>
                  {reviewAreas ? "Torna al quiz completo" : "Riprova il quiz"}{" "}
                  <ArrowRight size={17} />
                </button>
                <button className="text-button" onClick={exportResult}>
                  <Download size={16} /> Esporta l’esito
                </button>
                <button className="text-button" onClick={() => window.print()}>
                  <Printer size={16} /> Stampa il ritratto
                </button>
                <button className="text-button" onClick={copyResult}>
                  <Copy size={16} /> Copia esito
                </button>
                {shareStatus && (
                  <span className="share-status" role="status">
                    {shareStatus}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="quiz-top">
                <span className="label">
                  {reviewAreas ? "RIPASSO MIRATO · " : ""}DOMANDA {progress.pos + 1} /{" "}
                  {questions.length}
                </span>
                <span className="small-muted">
                  {answers.length > 0
                    ? `Ripresa automatica · ${answers.length}/${questions.length} risposte`
                    : "Comprensione, non memorizzazione"}
                </span>
              </div>
              <div className="quiz-progress">
                <span style={{ width: `${(progress.pos / questions.length) * 100}%` }} />
              </div>
              <h2>{question.q}</h2>
              <div className="answer-options">
                {question.a.map((answer, index) => (
                  <button
                    key={answer}
                    disabled={progress.submitted}
                    onClick={() => setProgress({ ...progress, selected: index })}
                    aria-pressed={progress.selected === index}
                    className={optionState(index)}
                  >
                    <span>{String.fromCharCode(65 + index)}</span>
                    {answer}
                    {progress.submitted && index === question.correct && <Check size={19} />}
                  </button>
                ))}
              </div>
              {progress.submitted && (
                <div className="quiz-explanation">
                  <strong>
                    {progress.selected === question.correct
                      ? "Esatto."
                      : "Una distinzione da approfondire."}
                  </strong>
                  <p>{question.explanation}</p>
                </div>
              )}
              <div className="quiz-actions">
                {!progress.submitted ? (
                  <button
                    className="primary"
                    disabled={progress.selected === null}
                    onClick={() => setProgress({ ...progress, submitted: true })}
                  >
                    Verifica la risposta <Check size={17} />
                  </button>
                ) : (
                  <button
                    className="primary"
                    onClick={() =>
                      setProgress({
                        answers: [...progress.answers, progress.selected ?? 0],
                        pos: progress.pos + 1,
                        selected: null,
                        submitted: false,
                      })
                    }
                  >
                    {progress.pos === questions.length - 1
                      ? "Vedi il risultato"
                      : "Prossima domanda"}
                    <ArrowRight size={17} />
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
}

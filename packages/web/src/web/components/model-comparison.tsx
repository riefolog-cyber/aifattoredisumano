import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
  Target,
  Trophy,
  X,
} from "lucide-react";
import { approaches, scenarios } from "../data/comparisons";
import { sanitizeLabWorks, type LabWork, type LabWorksMap } from "../lib/progress";
import { STORAGE_KEYS } from "../lib/site";
import { useStored } from "../lib/use-stored";
import "./model-comparison.css";

const emptyWork = (): LabWork => ({
  choices: [null, null],
  submitted: [false, false],
});

const stages = ["Il punto di partenza", "Il processo", "Senza supporto"];

const approachIcons = [Target, CircleHelp, Lightbulb];

const decisiveAnswer = [
  "Tu, in autonomia.",
  "Tu, con una domanda guida.",
  "La macchina; tu devi ricostruirlo.",
];

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type ModelComparisonProps = {
  initialScenarioId?: string | null;
  onScenarioOpened?: () => void;
  onOpenQuiz?: () => void;
};

export function ModelComparison({
  initialScenarioId,
  onScenarioOpened,
  onOpenQuiz,
}: ModelComparisonProps) {
  const [storedScenarioId, setStoredScenarioId] = useStored<string | null>(
    STORAGE_KEYS.labScenario,
    null,
  );
  const [scenarioIndex, setScenarioIndex] = useState(() => {
    if (initialScenarioId) {
      const found = scenarios.findIndex((item) => item.id === initialScenarioId);
      if (found >= 0) return found;
    }
    if (storedScenarioId) {
      const found = scenarios.findIndex((item) => item.id === storedScenarioId);
      if (found >= 0) return found;
    }
    return 0;
  });
  const [stage, setStage] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [navNote, setNavNote] = useState("");
  const briefRef = useRef<HTMLElement | null>(null);
  const matrixRef = useRef<HTMLDetailsElement | null>(null);
  const [storedWorks, setStoredWorks] = useStored<LabWorksMap>(STORAGE_KEYS.labWorks, {});
  // I dati in localStorage possono venire da versioni precedenti, backup o
  // scritture manuali: li normalizziamo sempre prima di leggerli o modificarli.
  const works = useMemo(() => sanitizeLabWorks(storedWorks), [storedWorks]);
  const setWorks = useCallback<Dispatch<SetStateAction<LabWorksMap>>>(
    (action) => {
      setStoredWorks((prev) => {
        const base = sanitizeLabWorks(prev ?? {});
        const next =
          typeof action === "function"
            ? (action as (value: LabWorksMap) => LabWorksMap)(base)
            : action;
        return sanitizeLabWorks(next);
      });
    },
    [setStoredWorks],
  );

  const scrollToBrief = useCallback(() => {
    briefRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  const openMatrix = useCallback(() => {
    const matrix = matrixRef.current;
    if (!matrix) return;
    matrix.open = true;
    matrix.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  useEffect(() => {
    if (!initialScenarioId) return;
    const found = scenarios.findIndex((item) => item.id === initialScenarioId);
    if (found >= 0) {
      setScenarioIndex(found);
      setStage(0);
      setShowAll(false);
      setStoredScenarioId(scenarios[found].id);
      setNavNote(`Scenario aperto: ${scenarios[found].name}.`);
      // Il brief è già montato e la sua posizione è stabile: lo portiamo in vista.
      scrollToBrief();
    }
    onScenarioOpened?.();
  }, [initialScenarioId, onScenarioOpened, scrollToBrief, setStoredScenarioId]);

  const scenario = scenarios[scenarioIndex];
  const work = works[scenario.id] || emptyWork();
  const totalQuestions = scenario.questions.length;

  const changeWork = (patch: Partial<LabWork>) =>
    setWorks((prev) => ({
      ...prev,
      [scenario.id]: { ...(prev[scenario.id] || emptyWork()), ...patch },
    }));

  const answered = work.submitted.filter(Boolean).length;
  const correctCount = scenario.questions.reduce(
    (count, question, qi) =>
      count + (work.submitted[qi] && work.choices[qi] === question.correct ? 1 : 0),
    0,
  );
  const scenarioComplete = answered === totalQuestions;
  const hasWork =
    answered > 0 || work.choices.some((choice) => choice !== null && choice !== undefined);
  const completed = scenarios.filter((s) => works[s.id]?.submitted.every(Boolean)).length;
  const overallPct = Math.round((completed / scenarios.length) * 100);
  const scenarioPct = Math.round((answered / totalQuestions) * 100);
  const allScenariosDone = completed === scenarios.length;

  const labTotals = useMemo(
    () =>
      scenarios.reduce(
        (acc, s) => {
          const w = works[s.id];
          if (!w) return acc;
          s.questions.forEach((q, qi) => {
            if (w.submitted[qi]) {
              acc.answered += 1;
              if (w.choices[qi] === q.correct) acc.correct += 1;
            }
          });
          return acc;
        },
        { answered: 0, correct: 0 },
      ),
    [works],
  );

  const selectScenario = useCallback(
    (i: number, shouldScroll = false) => {
      const next = scenarios[i];
      if (!next) return;
      setScenarioIndex(i);
      setStage(0);
      setShowAll(false);
      setStoredScenarioId(next.id);
      setNavNote(`Scenario: ${next.name}. ${next.title}`);
      if (shouldScroll) requestAnimationFrame(() => scrollToBrief());
    },
    [scrollToBrief, setStoredScenarioId],
  );

  const goStage = useCallback((i: number) => {
    setStage(i);
    setNavNote(`Tappa ${i + 1} di 3: ${stages[i]}`);
  }, []);

  const resetScenario = () => {
    setWorks((prev) => {
      const next = { ...prev };
      delete next[scenario.id];
      return next;
    });
  };

  const nextScenarioIndex = (scenarioIndex + 1) % scenarios.length;

  return (
    <div className="comparison-lab">
      <p className="sr-only" role="status" aria-live="polite">
        {navNote}
      </p>
      <div className="compare-intro">
        <div className="compare-intro-copy">
          <div className="eyebrow">STESSO COMPITO. DIVERSA RESPONSABILITÀ.</div>
          <h2>Tre strade, non tre livelli di intelligenza.</h2>
          <p>
            Confronta chi fa il lavoro, quali aiuti riceve e che cosa resta quando lo strumento si
            spegne.
          </p>
        </div>
        <span className="compare-counter">
          <Target size={18} />
          <b>{completed}/{scenarios.length}</b> attività completate
        </span>
      </div>

      <div
        className="lab-overall-track"
        role="progressbar"
        aria-label="Scenari del laboratorio completati"
        aria-valuemin={0}
        aria-valuemax={scenarios.length}
        aria-valuenow={completed}
        aria-valuetext={`${completed} di ${scenarios.length} scenari completati`}
      >
        <span style={{ width: `${overallPct}%` }} />
      </div>

      <div className="subject-index">
        <span className="label" id="materie-label">
          SCEGLI LA MATERIA · {scenarios.length} SCENARI
        </span>
        <div className="subject-grid" role="group" aria-labelledby="materie-label">
          {scenarios.map((s, i) => {
            const done = works[s.id]?.submitted.every(Boolean) ?? false;
            return (
              <button
                key={s.id}
                className={scenarioIndex === i ? "selected" : ""}
                aria-pressed={scenarioIndex === i}
                onClick={() => selectScenario(i, true)}
              >
                <span className="subject-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="subject-text">
                  <strong>{s.name}</strong>
                  <small>{s.subject}</small>
                </span>
                <span className={`scenario-status ${done ? "done" : ""}`} aria-hidden="true">
                  {done ? <Check size={15} /> : <ArrowRight size={15} />}
                </span>
                {done && <span className="sr-only">, completato</span>}
              </button>
            );
          })}
        </div>
      </div>

      <section className="scenario-brief" ref={briefRef} aria-label="Il compito comune">
        <div className="brief-head">
          <span className="eyebrow">{scenario.subject}</span>
          <span className="brief-index" aria-hidden="true">
            {String(scenarioIndex + 1).padStart(2, "0")} / {String(scenarios.length).padStart(2, "0")}
          </span>
        </div>
        <h3>{scenario.title}</h3>
        <div className="brief-columns">
          <div>
            <span className="label">IL COMPITO COMUNE</span>
            <p>{scenario.task}</p>
          </div>
          <div>
            <span className="label">
              <Target size={13} /> L’OBIETTIVO DI APPRENDIMENTO
            </span>
            <p>{scenario.goal}</p>
          </div>
        </div>
      </section>

      <div className="comparison-stage">
        <div className="lab-deck">
          <div className="comparison-controls">
            <div className="approach-filter" role="group" aria-label="Modalità da confrontare">
              <button
                aria-pressed={focus === null}
                className={focus === null ? "selected" : ""}
                onClick={() => setFocus(null)}
              >
                Tutte a confronto
              </button>
              {approaches.map((a, i) => (
                <button
                  key={a.name}
                  aria-pressed={focus === i}
                  className={focus === i ? "selected " + a.tone : ""}
                  onClick={() => setFocus(i)}
                >
                  <span className={`filter-dot ${a.tone}`} aria-hidden="true" />
                  {a.short}
                </button>
              ))}
            </div>
            <button
              className="reveal-button"
              onClick={() => setShowAll(!showAll)}
              aria-pressed={showAll}
            >
              {showAll ? "Torna alle tappe" : "Mostra tutte le tappe"}
              <BookOpen size={15} />
            </button>
          </div>

          {!showAll && (
            <div className="stage-navigation">
              <div className="stage-buttons" role="group" aria-label="Tappe del confronto">
                {stages.map((s, i) => (
                  <button
                    key={s}
                    className={stage === i ? "selected" : stage > i ? "visited" : ""}
                    aria-pressed={stage === i}
                    onClick={() => goStage(i)}
                  >
                    <span>{i + 1}</span>
                    {s}
                  </button>
                ))}
              </div>
              <div className="stage-arrows">
                <button
                  aria-label="Tappa precedente"
                  disabled={stage === 0}
                  onClick={() => goStage(stage - 1)}
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  aria-label="Tappa successiva"
                  disabled={stage === stages.length - 1}
                  onClick={() => goStage(stage + 1)}
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className={"approach-columns " + (focus !== null ? "focused" : "")}>
          {approaches.map(
            (a, i) =>
              (focus === null || focus === i) && (
                <article className={"approach-column " + a.tone} key={a.name}>
                  <div className="approach-heading">
                    <span className="approach-symbol">
                      {(() => {
                        const Icon = approachIcons[i];
                        return <Icon size={21} />;
                      })()}
                    </span>
                    <div className="approach-title">
                      <div className="label">{a.label}</div>
                      <h3>{a.name}</h3>
                    </div>
                    <span className="approach-index" aria-hidden="true">
                      0{i + 1}
                    </span>
                  </div>
                  <p className="approach-role">{a.role}</p>
                  <div className="path-stages">
                    {scenario.paths[i].map((item, j) => {
                      const stageVisible = showAll || stage === j;
                      return (
                        <section
                          className={"path-stage" + (stageVisible ? "" : " is-stage-hidden")}
                          key={item.title}
                          aria-hidden={!stageVisible || undefined}
                        >
                          <span className="label path-stage-label">
                            <span className="stage-dot" aria-hidden="true">
                              {j + 1}
                            </span>
                            TAPPA {j + 1} · {stages[j].toUpperCase()}
                          </span>
                          <h4>{item.title}</h4>
                          <p>{item.text}</p>
                          <div className="student-action">
                            <ArrowRight size={14} />
                            <span>{item.action}</span>
                          </div>
                        </section>
                      );
                    })}
                  </div>
                  <div className="approach-bottom">
                    <span className="label">CHI FA IL PASSO DECISIVO?</span>
                    <strong>{decisiveAnswer[i]}</strong>
                  </div>
                </article>
              ),
          )}
        </div>
      </div>

      <div className="comparison-caption">
        <span className="mini-dot" />
        Esempi didattici predefiniti, non una chat in tempo reale. Il confronto descrive pratiche
        d’uso, non punteggi o risultati sperimentali.
      </div>

      <details className="comparison-matrix" ref={matrixRef}>
        <summary>
          <span className="matrix-summary-title">
            <LayersIcon /> Vantaggi, limiti e contesti d’uso
          </span>
          <span className="matrix-summary-right">
            <span className="matrix-summary-hint hint-closed">Apri la sintesi</span>
            <span className="matrix-summary-hint hint-open">Chiudi la sintesi</span>
            <ChevronDown className="matrix-chevron" size={17} aria-hidden="true" />
          </span>
        </summary>
        <div className="matrix-scroll">
          <table>
            <caption>Confronto qualitativo delle tre modalità</caption>
            <thead>
              <tr>
                <th scope="col">Che cosa cambia</th>
                {approaches.map((a) => (
                  <th scope="col" key={a.name} className={a.tone}>
                    {a.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Vantaggio", "benefit"],
                  ["Possibile limite", "risk"],
                  ["Quando usarla", "when"],
                  ["Buona pratica", "safeguard"],
                ] as const
              ).map(([label, key]) => (
                <tr key={key}>
                  <th scope="row">{label}</th>
                  {approaches.map((a) => (
                    <td key={a.name}>{a[key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <section className="guided-activity" aria-label="Attività guidata">
        <div className="activity-heading">
          <div className="activity-heading-copy">
            <span className="eyebrow">ORA TOCCA A TE / {scenario.name.toUpperCase()}</span>
            <h3>Dalla lettura alla prova.</h3>
            <p>Applica la distinzione e confronta le risposte.</p>
          </div>
          <div className="activity-heading-side">
            <span className="activity-count">
              {answered}/{totalQuestions} risposte esplorate
            </span>
            <button
              type="button"
              className="activity-reset"
              onClick={resetScenario}
              disabled={!hasWork}
              aria-label={`Azzera le risposte dell’esercizio di ${scenario.name}`}
            >
              <RotateCcw size={13} /> Azzera
            </button>
          </div>
        </div>

        <div
          className="activity-progress"
          role="progressbar"
          aria-label="Avanzamento degli esercizi dello scenario"
          aria-valuemin={0}
          aria-valuemax={totalQuestions}
          aria-valuenow={answered}
          aria-valuetext={`${answered} di ${totalQuestions} esercizi completati`}
        >
          <span style={{ width: `${scenarioPct}%` }} />
        </div>

        {scenarioComplete && (
          <div className="activity-complete" role="status">
            <span className="activity-complete-icon" aria-hidden="true">
              <BadgeCheck size={22} />
            </span>
            <div>
              <strong>
                Scenario completato: {correctCount}/{totalQuestions} risposte corrette.
              </strong>
              <p>
                {correctCount === totalQuestions
                  ? "Hai riconosciuto con precisione dove resta il passo decisivo dello studente."
                  : "Rileggi il feedback e riprova: l’obiettivo è saper motivare la distinzione, non solo indovinare."}
              </p>
            </div>
          </div>
        )}

        <div className="guided-questions">
          {scenario.questions.map((q, qi) => {
            const chosen = work.choices[qi];
            const isSubmitted = work.submitted[qi];
            const questionCorrect = chosen === q.correct;
            return (
              <div className="guided-question" key={q.title}>
                <div className="label">
                  ESERCIZIO 0{qi + 1} · {q.title.toUpperCase()}
                </div>
                <h4>{q.prompt}</h4>
                <div className="guided-options">
                  {q.options.map((option, oi) => {
                    const isCorrectOption = isSubmitted && oi === q.correct;
                    const isWrongPick = isSubmitted && chosen === oi && oi !== q.correct;
                    return (
                      <button
                        key={option}
                        disabled={isSubmitted}
                        aria-pressed={chosen === oi}
                        onClick={() =>
                          changeWork({
                            choices: work.choices.map((v, i) => (i === qi ? oi : v)),
                          })
                        }
                        className={
                          (chosen === oi ? "picked " : "") +
                          (isCorrectOption ? "correct" : isWrongPick ? "incorrect" : "")
                        }
                      >
                        <span className="option-letter" aria-hidden="true">
                          {String.fromCharCode(65 + oi)}
                        </span>
                        <span className="option-text">{option}</span>
                        <span className="option-mark" aria-hidden="true">
                          {isCorrectOption ? (
                            <Check size={16} strokeWidth={3} />
                          ) : isWrongPick ? (
                            <X size={16} strokeWidth={3} />
                          ) : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {isSubmitted ? (
                  <>
                    <div
                      className={
                        "guided-feedback " + (questionCorrect ? "is-correct" : "is-review")
                      }
                      aria-live="polite"
                    >
                      <strong>
                        {questionCorrect ? <Check size={15} strokeWidth={3} /> : <Lightbulb size={15} />}
                        {questionCorrect
                          ? "Hai individuato il punto decisivo."
                          : "Il punto da distinguere è questo."}
                      </strong>
                      <p>{q.feedback}</p>
                    </div>
                    <button
                      className="activity-retry"
                      onClick={() =>
                        changeWork({
                          submitted: work.submitted.map((v, i) => (i === qi ? false : v)),
                          choices: work.choices.map((v, i) => (i === qi ? null : v)),
                        })
                      }
                    >
                      <RotateCcw size={13} /> Riprova questo esercizio
                    </button>
                  </>
                ) : (
                  <button
                    className="activity-check"
                    disabled={chosen === null || chosen === undefined}
                    onClick={() =>
                      changeWork({
                        submitted: work.submitted.map((v, i) => (i === qi ? true : v)),
                      })
                    }
                  >
                    Confronta la risposta <ArrowRight size={15} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <div className="activity-footer">
          <p className="activity-note">
            <ShieldCheck size={16} />
            <span>
              I progressi di questo laboratorio restano salvati in questo browser e nei backup
              JSON che esporti. Nessun invio a server esterni.
            </span>
          </p>
          <button
            className="activity-next"
            onClick={() => selectScenario(nextScenarioIndex, true)}
          >
            Passa a {scenarios[nextScenarioIndex].name.toLowerCase()}
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {allScenariosDone && (
        <section className="lab-milestone" aria-label="Traguardo del laboratorio">
          <span className="milestone-icon" aria-hidden="true">
            <Trophy size={27} />
          </span>
          <div className="milestone-copy">
            <span className="eyebrow">
              PERCORSO COMPLETO · {scenarios.length}/{scenarios.length} MATERIE
            </span>
            <h3>Hai attraversato tutte le strade.</h3>
            <p>
              Hai confrontato i tre approcci in tutte le materie e completato le attività guidate:{" "}
              <strong>
                {labTotals.correct}/{labTotals.answered} risposte corrette
              </strong>
              . Ora metti alla prova il quadro generale con l’autoverifica da 10 domande.
            </p>
          </div>
          <div className="milestone-actions">
            {onOpenQuiz && (
              <button type="button" className="primary" onClick={onOpenQuiz}>
                Vai all’autoverifica <ArrowRight size={17} />
              </button>
            )}
            <button type="button" className="text-button" onClick={openMatrix}>
              Rivedi la tabella di confronto
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function LayersIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

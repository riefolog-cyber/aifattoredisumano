import { scenarioMeta, type ScenarioMeta } from "./scenario-meta";
import { scenarioContent, type ScenarioContent } from "./scenario-content";

export const approaches = [
  {
    name: "Senza IA",
    short: "Autonomo",
    tone: "autonomous",
    label: "COSTRUISCI IL PROCEDIMENTO",
    role: "Sei tu a scegliere la strada, sperimentare e correggere.",
    benefit: "Rende visibili ragionamento e lacune personali.",
    risk: "Puoi bloccarti o consolidare un errore senza feedback.",
    when: "Primo tentativo, esercizio di base e prova finale.",
    safeguard: "Confronta il procedimento con un criterio, una fonte o un docente.",
  },
  {
    name: "IA Socratica",
    short: "Socratico",
    tone: "socratic",
    label: "RICEVI AIUTO, NON LA SOLUZIONE",
    role: "Il tutor pone domande; i passaggi decisivi restano tuoi.",
    benefit: "Offre sostegno mirato senza consegnare tutto il compito.",
    risk: "Anche un indizio può essere fuorviante o diventare una dipendenza.",
    when: "Dopo un tentativo autonomo, per superare un ostacolo preciso.",
    safeguard: "Chiedi un solo indizio, motiva il passaggio e riprova senza aiuto.",
  },
  {
    name: "IA Oracolo",
    short: "Oracolo",
    tone: "oracle",
    label: "RICEVI UN PRODOTTO COMPLETO",
    role: "La macchina propone la soluzione; a te resta il controllo.",
    benefit: "Fornisce un esempio completo da esaminare e discutere.",
    risk: "Copiare il prodotto può nascondere una comprensione incompleta.",
    when: "Confronto critico dopo il tentativo, o attività già padroneggiate.",
    safeguard: "Non fermarti al risultato: controlla, ricostruisci e adatta.",
  },
];

export type Approach = (typeof approaches)[number];
export type Scenario = ScenarioMeta & ScenarioContent;

/**
 * I metadati leggeri (scenario-meta) e i contenuti pesanti (scenario-content)
 * sono separati: la ricerca globale e il diario usano solo i primi, mentre
 * il Laboratorio — caricato in lazy — compone anche percorsi ed esercizi.
 */
export const scenarios: Scenario[] = scenarioMeta.map((meta) => ({
  ...meta,
  ...scenarioContent[meta.id],
}));

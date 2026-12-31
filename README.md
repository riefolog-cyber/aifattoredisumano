# Il Fattore Umano

Percorso didattico interattivo su intelligenza artificiale, cognizione e autonomia del pensiero per studenti e docenti.

## Struttura

Monorepo snello con un unico pacchetto attivo in `packages/web` (React 19, Vite 8, TypeScript, CSS modulare a layer, Vitest, Playwright + axe-core).

- `packages/web/src/web/styles/` — sistema di design token, base, layout (header, footer, ricerca), home, lettore editoriale, sezioni (quiz, glossario, docenti, fonti), proiezione LIM e stampa
- `packages/web/src/web/components/model-comparison.css` — stile dedicato del Laboratorio di confronto (tre approcci, tappe sincronizzate, attività guidata)
- `packages/web/src/web/sections/` — sezioni principali del percorso (caricamento lazy per le viste secondarie)
- `packages/web/src/web/components/` — componenti riutilizzabili, mappe, diagrammi interattivi e laboratorio di confronto
- `packages/web/src/web/data/` — documenti originali, quiz, glossario e scenari di confronto. Gli scenari sono divisi in `scenario-meta.ts` (campi leggeri per ricerca, diario e selettore, nel chunk iniziale) e `scenario-content.ts` (percorsi ed esercizi, nel chunk lazy del Laboratorio), composti da `comparisons.ts`
- `packages/web/public/` — manifest PWA, service worker, icone, file `.docx` originali e mappa DigiMap autonoma

## Il Laboratorio

Due modalità nella stessa scheda: **Confronto dei modelli** (12 scenari disciplinari, tre approcci — autonomo, socratico, oracolo — con tappe sincronizzate, filtro per approccio, sintesi tabellare e attività guidata con feedback e progresso salvato in `localStorage`) e **Autoverifica** (10 domande estratte per seme, ripasso mirato per aree, ritratto radar ed esportazione dell’esito). La materia selezionata viene ricordata al ritorno, il cambio scenario porta al compito e annuncia il cambiamento alle tecnologie assistive; completando tutti i 12 scenari appare un traguardo con punteggio aggregato e collegamento all’Autoverifica. I progressi del laboratorio sono normalizzati con `sanitizeLabWorks` e inclusi nei backup JSON e nel diario Markdown.

## Comandi

- `bun install` — installa le dipendenze
- `bun run dev` — avvia il server di sviluppo su `http://localhost:4200`
- `bun run build` — controlla i tipi e genera la build statica in `packages/web/dist`
- `bun run preview` — avvia l'anteprima locale della build di produzione
- `bun run lint` — analisi statica con `oxlint`
- `bun run typecheck` — verifica TypeScript (`tsc --noEmit`)
- `bun run test` — test unitari con Vitest
- `bun run test:e2e` — test end-to-end e audit WCAG 2.1 AA con Playwright + axe-core; `lab-layout.spec.ts` verifica la disposizione a tre colonne/impilata del Laboratorio e salva screenshot di regressione in `packages/web/visual-screenshots/` (caricati come artefatto dalla CI)

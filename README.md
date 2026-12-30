# Il Fattore Umano

Percorso didattico interattivo su intelligenza artificiale, cognizione e autonomia del pensiero per studenti e docenti.

## Struttura

Monorepo snello con un unico pacchetto attivo in `packages/web` (React 19, Vite 8, TypeScript, CSS modulare a layer, Vitest, Playwright + axe-core).

- `packages/web/src/web/styles/` — sistema di design token, layout, sezioni, lettore editoriale, dibattito, modalità aula e stampa
- `packages/web/src/web/sections/` — sezioni principali del percorso (caricamento lazy per le viste secondarie)
- `packages/web/src/web/components/` — componenti riutilizzabili, mappe, diagrammi interattivi e laboratorio di confronto
- `packages/web/src/web/data/` — documenti originali, quiz, glossario, dibattiti e scenari di confronto
- `packages/web/public/` — manifest PWA, service worker, icone, file `.docx` originali e mappa DigiMap autonoma

## Comandi

- `bun install` — installa le dipendenze
- `bun run dev` — avvia il server di sviluppo su `http://localhost:4200`
- `bun run build` — controlla i tipi e genera la build statica in `packages/web/dist`
- `bun run preview` — avvia l'anteprima locale della build di produzione
- `bun run lint` — analisi statica con `oxlint`
- `bun run typecheck` — verifica TypeScript (`tsc --noEmit`)
- `bun run test` — test unitari con Vitest
- `bun run test:e2e` — test end-to-end e audit WCAG 2.1 AA con Playwright + axe-core

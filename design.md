# Il Fattore Umano — Direzione Editoriale e Sistema Visivo

Sito web didattico italiano per studenti e docenti. Estetica editoriale contemporanea che contrappone calore umano della carta e rigore tecnico del circuito, lontana dall'immaginario generico dei chatbot.

## Palette e temi

Doppio tema nativo con sincronizzazione `color-scheme` e contrasti verificati WCAG 2.1 AA (≥ 4.5:1 per il testo normale, ≥ 3:1 per controlli e bordi):

| Ruolo | Scuro (Notte d'Inchiostro) | Chiaro (Carta da Edizione) |
|---|---|---|
| Sfondo pagina | `#0c1216` | `#f6f4ea` |
| Superficie pannelli | `#121b20` | `#fbfaf4` |
| Superficie elevata | `#182329` | `#ffffff` |
| Testo primario | `#f2f1e8` | `#151f1c` |
| Testo secondario | `#a9b6b4` | `#45544e` |
| Accento primario | `#d4f96a` (testo `#0e1612`) | `#476805` (testo `#fbfaf4`) |
| Foglio di lettura | `#f7f4ea` (testo `#1a2421`) | `#fdfcf6` (testo `#1a2421`) |

Toni semantici del Laboratorio di confronto:
- **Autonomo**: `#7fd0e8` (scuro) / `#0f5f7a` (chiaro)
- **Socratico**: `#d4f96a` (scuro) / `#3e5e04` (chiaro)
- **Oracolo**: `#f0b96e` (scuro) / `#8a5108` (chiaro)

## Tipografia

- **Titoli ed editoriale**: `Instrument Serif` (self-hosted via `@fontsource/instrument-serif`)
- **Interfaccia**: `Poppins` (self-hosted via `@fontsource/poppins`)
- **Lettura lunga**: `Georgia`, serif con scala regolabile 90–130%
- **Indici, timer ed etichette tecniche**: monospace con `font-variant-numeric: tabular-nums`

## Architettura CSS

CSS modulare organizzato con `@layer base, layout, components, sections, utilities, print;` in `packages/web/src/web/styles/`:

- `tokens.css` — design token semantici, temi, ombre, gradienti superficie, glow, raggi, motion, scrollbars e Forced Colors Mode
- `base.css` — reset selettivo, sfondo atmosferico globale (bagliori + grana), gerarchia tipografica, bottoni, focus ring, scrollbar WebKit, modali nativi
- `layout.css` — header sticky traslucido con hairline sfumata, menu mobile, footer, comando ricerca, torna-su
- `home.css` — hero atmosferica, diagramma mente/circuito, manifesto, video, guida in 4 mosse, mappa nativa e percorso
- `reader.css` — barra strumenti documenti, indice laterale, copertine capitolo, modalità lettura, diagrammi interattivi
- `sections.css` — quiz e ritratto radar, glossario, pagina docenti, rubrica e fonti
- `components/model-comparison.css` — Laboratorio: selettore scenari a card (scroll orizzontale su mobile), brief, deck di controllo sticky, griglia 3 colonne degli approcci con rail cromatici, matrice, attività guidata con stati e progress
- `projection.css` — modalità proiezione LIM per capitoli e glossario
- `print.css` — copertine di stampa, poster delle tappe, scheda studente e scheda d'aula; la stampa di quiz e Laboratorio forza la palette chiara, espande tutte le tappe e i `<details>` (anche via `lib/print.ts` con `beforeprint`) e nasconde i controlli interattivi

## Laboratorio di confronto

- Le tre colonne `.approach-columns` sono una vera griglia `3 × 1fr` su desktop (una colonna singola in modalità focus o sotto `1080px`); sotto `900px` il deck di controllo smette di essere sticky.
- I toni `autonomous/socratic/oracle` codificano icone, rail superiore, badge e callout dell’azione; il testo resta sui token neutri per preservare il contrasto AA.
- Le opzioni dell’attività guidata usano classi `picked/correct/incorrect` (coerenti col quiz), con lettera in badge, icona di esito e feedback `aria-live`; le opzioni inviate non vengono sbiadite dall’opacità dei `disabled`.
- Progresso scenario e avanzamento generale sono barre `role="progressbar"`; il reset dello scenario e la persistenza (`fd-lab-works`, normalizzata da `sanitizeLabWorks`) sono espliciti e il copy non dichiara più una mancata persistenza.

## Principi UX e Accessibilità

- Nessun account, nessun tracker, nessun servizio esterno obbligatorio: progressi, appunti e quiz restano nel browser.
- Navigazione completa da tastiera (`/` e `Ctrl/Cmd+K` per la ricerca, `Esc` per chiudere pannelli e modalità lettura, skip-link al contenuto).
- Animazioni rispettose di `prefers-reduced-motion`, modali con `overscroll-behavior: contain` e light dismiss nativo.
- Contenuti integrali preservati e file `.docx` originali scaricabili dalla Biblioteca.

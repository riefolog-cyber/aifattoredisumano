// Metadati leggeri degli scenari del Laboratorio.
// Sono i campi usati da ricerca globale, diario del percorso e selettore.
// Percorsi operativi e domande (più pesanti) vivono in scenario-content.ts.
export type ScenarioMeta = {
  id: string;
  name: string;
  subject: string;
  title: string;
  task: string;
  goal: string;
};

export const scenarioMeta: ScenarioMeta[] = [
  {
    "id": "math",
    "name": "Matematica",
    "subject": "UN’EQUAZIONE, TRE STRADE",
    "title": "Il risultato è 4. Ma il procedimento è tuo?",
    "task": "Risolvi 2x + 5 = 13 e spiega perché ogni passaggio conserva l’uguaglianza.",
    "goal": "Saper giustificare le operazioni e riutilizzarle in un’equazione diversa."
  },
  {
    "id": "law",
    "name": "Diritto",
    "subject": "ACCUSA, PROVA, DIRITTI",
    "title": "Un sospetto non è una colpa provata.",
    "task": "Durante l’intervallo scompare un telefono in classe. Alcuni compagni accusano Luca perché «lo ha già fatto in passato». Si propone di escluderlo subito dalla gita senza ascoltarlo né raccogliere prove. Valuta la decisione alla luce dell’art. 27 della Costituzione: «La responsabilità penale è personale. L’imputato non è considerato colpevole sino alla condanna definitiva» e del diritto di essere ascoltati.",
    "goal": "Distinguere sospetto, prova e decisione; riconoscere presunzione di non colpevolezza, diritto di difesa e proporzionalità."
  },
  {
    "id": "science",
    "name": "Scienze",
    "subject": "TRE PIANTE, UN SOLO FATTORE",
    "title": "Osservare i dati non basta: serve isolare la variabile.",
    "task": "Dopo 14 giorni: pianta A (100 ml d’acqua, senza concime) 12 cm; pianta B (50 ml, senza concime) 8 cm; pianta C (100 ml, con concime) 18 cm. Che cosa puoi concludere sul concime?",
    "goal": "Distinguere un confronto valido da uno fuorviante e capire quali dati mancano per parlare di causa."
  },
  {
    "id": "history",
    "name": "Storia",
    "subject": "UNA DATA, UN NESSO DA VERIFICARE",
    "title": "La data è possibile. La causa, forse no.",
    "task": "Un testo generato dall’IA afferma: «Nel 476 a.C. Odoacre depose Romolo Augusto, ponendo fine all’Impero romano d’Occidente. La scoperta dell’America nel 1492 fu una conseguenza diretta di questo evento». Correggi errori e nessi non dimostrati.",
    "goal": "Verificare date e distinguere un fatto documentato da un collegamento causale infondato."
  },
  {
    "id": "physics",
    "name": "Fisica",
    "subject": "DISTANZA, TEMPO, VELOCITÀ MEDIA",
    "title": "La media dei tratti non è sempre la velocità media.",
    "task": "Un autobus percorre 120 km in 2 ore e poi 60 km in 1 ora. Calcola la velocità media dell’intero viaggio e spiega il procedimento.",
    "goal": "Applicare correttamente velocità media = distanza totale / tempo totale, evitando scorciatoie."
  },
  {
    "id": "geography",
    "name": "Geografia",
    "subject": "TEMPERATURE, PIOGGE, STAGIONI",
    "title": "Una tabella climatica racconta, se sai leggerla.",
    "task": "Città X: temperature medie (°C) Gen 26, Apr 27, Lug 25, Ott 26. Piogge (mm) Gen 250, Apr 180, Lug 30, Ott 120. In quale emisfero è più probabile si trovi? Perché?",
    "goal": "Collegare dati numerici a stagioni ed emisferi, distinguendo osservazione e inferenza."
  },
  {
    "id": "civics",
    "name": "Educazione civica",
    "subject": "NUMERI, VOTI, RAPPRESENTAZIONE",
    "title": "La maggioranza dei voti non è sempre la maggioranza di tutti.",
    "task": "In un referendum vota il 60% degli aventi diritto: 55% sì, 45% no. Un titolo dice: «La maggioranza dei cittadini vuole il sì». È corretto?",
    "goal": "Leggere percentuali su basi diverse e valutare se un’affermazione le rappresenta fedelmente."
  },
  {
    "id": "italian",
    "name": "Italiano",
    "subject": "UNA FRASE, PIÙ SIGNIFICATI",
    "title": "Una frase chiara a chi scrive può essere ambigua a chi legge.",
    "task": "Analizza la frase: «Ho visto la ragazza con il binocolo». Scrivi le due interpretazioni possibili e riformula la frase per eliminare l’ambiguità in ciascun caso.",
    "goal": "Riconoscere un’ambiguità sintattica e riscrivere in modo che il significato sia univoco."
  },
  {
    "id": "religion",
    "name": "Religione",
    "subject": "BIOETICA E DIALOGO TRA TRADIZIONI",
    "title": "Fine vita: domande condivise, risposte diverse.",
    "task": "In un laboratorio di bioetica si discute il caso (fittizio) di Anna, malata terminale, con sofferenze gravi nonostante le cure, che chiede di porre fine alla propria vita. Partecipano persone di tradizioni diverse: nella prospettiva cattolica la vita è dono indisponibile e si rifiuta l’eutanasia distinguendola dalle cure palliative e dal non accanimento; nell’islam la vita è affidata da Dio e l’atto di anticiparne la fine non è lecito, pur restando centrale alleviare il dolore; nell’ebraismo la vita ha valore sommo e la sua tutela è prioritaria, con attenzione al sollievo della sofferenza nel rispetto dei limiti etici; nel buddhismo la compassione per chi soffre è fondamentale, ma l’atto intenzionale di togliere la vita solleva cautele; in prospettive laiche si pone l’accento su autonomia, dignità e qualità della vita. Come affrontare il tema in un contesto multireligioso?",
    "goal": "Riconoscere preoccupazioni comuni e differenze tra le prospettive, distinguendo descrizione rispettosa, confronto e imposizione nel dialogo su una questione sensibile."
  },
  {
    "id": "everyday-math",
    "name": "Spesa e percentuali",
    "subject": "SCONTO, PREZZO, ORDINE DEI CALCOLI",
    "title": "Due percentuali di seguito non si sommano.",
    "task": "Una giacca costa 80 €. Viene applicato uno sconto del 25% e poi un ulteriore sconto del 10% sul prezzo scontato. Qual è il prezzo finale? È uguale a uno sconto del 35%?",
    "goal": "Calcolare percentuali successive sulla base corretta e confrontarle con una somma ingenua."
  },
  {
    "id": "english",
    "name": "Inglese",
    "subject": "TRADURRE O CAPIRE",
    "title": "«Actually» non significa «attualmente». Spesso.",
    "task": "Traduci il paragrafo: «Mark is a sensible boy. Actually, he rarely acts without thinking about the consequences. Eventually, his classmates learned to trust his judgement.» Evita i falsi amici e spiega le tue scelte.",
    "goal": "Riconoscere i falsi amici e giustificare le scelte di traduzione con contesto e dizionario."
  },
  {
    "id": "art",
    "name": "Arte",
    "subject": "GUARDARE NON È VEDERE",
    "title": "Descrivi ciò che vedi, non ciò che sai.",
    "task": "Osserva un'opera famosa (per esempio la Notte stellata di Van Gogh): elenca tre elementi che vedi davvero e tre che stai interpretando. Poi verifica con una fonte affidabile.",
    "goal": "Distinguere osservazione e interpretazione nella lettura di un'immagine."
  }
];

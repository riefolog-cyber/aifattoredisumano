/**
 * In stampa i <details> chiusi (revisione quiz, matrice di confronto,
 * approfondimenti) devono risultare completi. Il CSS prova a rivelarne il
 * contenuto, ma i browser più recenti nascondono il contenuto con lo pseudo
 * `::details-content`: apriamo quindi davvero i dettagli poco prima della
 * stampa e richudiamo quelli che erano chiusi dopo l'anteprima.
 */
export function installPrintDetails(): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};

  const onBeforePrint = () => {
    document.querySelectorAll<HTMLDetailsElement>("details:not([open])").forEach((detail) => {
      detail.dataset.printOpened = "1";
      detail.open = true;
    });
  };

  const onAfterPrint = () => {
    document
      .querySelectorAll<HTMLDetailsElement>("details[data-print-opened='1']")
      .forEach((detail) => {
        detail.open = false;
        delete detail.dataset.printOpened;
      });
  };

  window.addEventListener("beforeprint", onBeforePrint);
  window.addEventListener("afterprint", onAfterPrint);

  return () => {
    window.removeEventListener("beforeprint", onBeforePrint);
    window.removeEventListener("afterprint", onAfterPrint);
  };
}

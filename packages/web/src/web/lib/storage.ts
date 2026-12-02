// localStorage può lanciare SecurityError anche solo in lettura (navigazione privata,
// cookie di terze parti bloccati, quote esaurite): ogni accesso passa da qui.
export function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Restituisce false quando il salvataggio non è possibile. */
export function writeRaw(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

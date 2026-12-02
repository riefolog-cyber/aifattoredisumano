import { useEffect, useState } from "react";
import { readRaw, writeRaw } from "./storage";

type Initial<T> = T | (() => T);

/**
 * Stato React sincronizzato con localStorage: valore iniziale letto una volta,
 * poi ogni modifica viene salvata (e l'errore è esposto al chiamante).
 */
export function useStored<T>(key: string, initial: Initial<T>) {
  const [value, setValue] = useState<T>(() => {
    const raw = readRaw(key);
    if (raw !== null) {
      try {
        return JSON.parse(raw) as T;
      } catch {
        // valore corrotto: si riparte dal default
      }
    }
    return typeof initial === "function" ? (initial as () => T)() : initial;
  });
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const serialized = JSON.stringify(value);
    // Riscrivere lo stesso contenuto non serve: si evitano scritture e eventi inutili.
    if (readRaw(key) === serialized) {
      setStorageError(false);
      return;
    }
    setStorageError(!writeRaw(key, serialized));
  }, [key, value]);

  return [value, setValue, storageError] as const;
}

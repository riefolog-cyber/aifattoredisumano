import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Router } from "wouter";
// Font self-hosted (niente richieste a Google Fonts, disponibili anche offline).
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "./site.css";
import App from "./app";
import { installPrintDetails } from "./lib/print";

installPrintDetails();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Router base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <App />
    </Router>
  </StrictMode>,
);

// PWA: la registrazione avviene solo in produzione, così il dev server
// (e l'HMR di Vite) non viene mai intercettato dal service worker.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      // offline non disponibile: il sito funziona comunque online
    });
  });
}

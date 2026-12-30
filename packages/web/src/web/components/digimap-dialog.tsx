import { useEffect, useRef } from "react";
import { ExternalLink, X } from "lucide-react";

export const DIGIMAP_URL = `${import.meta.env.BASE_URL}digimap-fattore-umano.html`;

type DigiMapDialogProps = {
  onClose: () => void;
};

export function DigiMapDialog({ onClose }: DigiMapDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
      opener?.focus();
    };
  }, []);

  return (
    <dialog
      className="digimap-overlay"
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-label="Mappa concettuale estesa DigiMap AI"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="digimap-modal">
        <header className="digimap-top">
          <div>
            <span className="eyebrow">MAPPA CONCETTUALE ESTESA · DIGIMAP AI</span>
          </div>
          <div className="digimap-actions">
            <a
              className="digimap-open-tab"
              href={DIGIMAP_URL}
              target="_blank"
              rel="noreferrer noopener"
            >
              Apri in nuova scheda <ExternalLink size={14} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="digimap-close"
              onClick={onClose}
              aria-label="Chiudi mappa DigiMap"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>
        <iframe
          className="digimap-frame"
          src={DIGIMAP_URL}
          title="Mappa concettuale estesa DigiMap AI"
        />
      </div>
    </dialog>
  );
}

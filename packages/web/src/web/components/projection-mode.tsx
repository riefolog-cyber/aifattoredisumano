import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type ProjectionSlide = {
  kicker: string;
  title: string;
  body: string;
  note?: string;
};

type ProjectionModeProps = {
  deckTitle: string;
  slides: ProjectionSlide[];
  initialIndex?: number;
  onClose: () => void;
};

export function ProjectionMode({
  deckTitle,
  slides,
  initialIndex = 0,
  onClose,
}: ProjectionModeProps) {
  const safeInitial = Math.min(Math.max(initialIndex, 0), Math.max(slides.length - 1, 0));
  const [index, setIndex] = useState(safeInitial);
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

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        setIndex((current) => Math.min(current + 1, slides.length - 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((current) => Math.max(current - 1, 0));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides.length]);

  const slide = slides[index] ?? { kicker: "", title: deckTitle, body: "" };

  return (
    <dialog
      className="projection-overlay"
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-label={`Proiezione LIM: ${deckTitle}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="projection-dialog">
        <header className="projection-top">
          <span className="eyebrow">{deckTitle}</span>
          <div className="projection-top-right">
            <span className="projection-counter">
              {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              className="projection-close"
              onClick={onClose}
              aria-label="Chiudi proiezione"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
        </header>

        <section className="projection-stage" aria-live="polite">
          <span className="label projection-kicker">{slide.kicker}</span>
          <h2>{slide.title}</h2>
          <p>{slide.body}</p>
          {slide.note && <blockquote>{slide.note}</blockquote>}
        </section>

        <footer className="projection-nav">
          <button
            type="button"
            disabled={index <= 0}
            onClick={() => setIndex((current) => Math.max(current - 1, 0))}
          >
            <ChevronLeft size={18} aria-hidden="true" /> Precedente
          </button>
          <span className="projection-hint">Usa le frecce ← / → o Esc per uscire</span>
          <button
            type="button"
            className="projection-next"
            disabled={index >= slides.length - 1}
            onClick={() => setIndex((current) => Math.min(current + 1, slides.length - 1))}
          >
            Successiva <ChevronRight size={18} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </dialog>
  );
}

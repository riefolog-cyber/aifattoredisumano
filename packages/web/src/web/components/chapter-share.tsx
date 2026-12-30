import { useState } from "react";
import { Download, Quote } from "lucide-react";
import type { PathChapter } from "../data/path";
import { downloadBlob } from "../lib/download";

type ChapterShareProps = {
  chapter: PathChapter;
};

const WIDTH = 1200;
const HEIGHT = 630;

function wrapLines(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function ChapterShare({ chapter }: ChapterShareProps) {
  const [status, setStatus] = useState("");

  const downloadCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext("2d");
    if (!context) return;

    const gradient = context.createLinearGradient(0, 0, WIDTH, HEIGHT);
    gradient.addColorStop(0, "#0c1216");
    gradient.addColorStop(0.58, "#121d21");
    gradient.addColorStop(1, "#1a281f");
    context.fillStyle = gradient;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    const glow = context.createRadialGradient(WIDTH * 0.86, HEIGHT * 0.14, 20, WIDTH * 0.86, HEIGHT * 0.14, 420);
    glow.addColorStop(0, "rgba(212, 249, 106, 0.18)");
    glow.addColorStop(1, "rgba(212, 249, 106, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, WIDTH, HEIGHT);

    context.strokeStyle = "rgba(212, 249, 106, 0.08)";
    context.lineWidth = 1;
    for (let x = 48; x < WIDTH; x += 56) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, HEIGHT);
      context.stroke();
    }
    for (let y = 48; y < HEIGHT; y += 56) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(WIDTH, y);
      context.stroke();
    }

    context.strokeStyle = "rgba(212, 249, 106, 0.25)";
    context.lineWidth = 2;
    context.strokeRect(32, 32, WIDTH - 64, HEIGHT - 64);

    context.fillStyle = "#d4f96a";
    context.font = "600 18px Poppins, sans-serif";
    context.letterSpacing = "3px";
    context.fillText("IL FATTORE UMANO", 76, 92);
    context.fillStyle = "#a9b6b4";
    context.font = "500 14px monospace";
    context.letterSpacing = "2px";
    context.fillText(
      `TAPPA ${String(chapter.order).padStart(2, "0")} · ${chapter.tag}`,
      76,
      124,
    );

    context.fillStyle = "#f2f1e8";
    context.font = 'italic 48px "Instrument Serif", Georgia, serif';
    context.letterSpacing = "0px";
    const lines = wrapLines(context, `“${chapter.quote}”`, 1020).slice(0, 5);
    lines.forEach((line, index) => context.fillText(line, 76, 232 + index * 64));

    context.fillStyle = "#d4f96a";
    context.fillRect(76, 536, 72, 3);
    context.fillStyle = "#f2f1e8";
    context.font = "500 18px Poppins, sans-serif";
    context.fillText(chapter.quoteSource, 166, 542);
    context.fillStyle = "#a9b6b4";
    context.font = "400 14px monospace";
    context.fillText("riefolog-cyber.github.io/aifattoredisumano", 76, 576);

    canvas.toBlob((blob) => {
      if (!blob) return;
      downloadBlob(
        `il-fattore-umano-tappa-${String(chapter.order).padStart(2, "0")}.png`,
        blob,
      );
      setStatus("Card scaricata.");
    }, "image/png");
  };

  const copyQuote = async () => {
    const text = `“${chapter.quote}” — ${chapter.quoteSource}\nIl Fattore Umano · Tappa ${chapter.order}`;
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Citazione copiata.");
    } catch {
      setStatus("Copia non disponibile: seleziona la citazione a mano.");
    }
  };

  return (
    <aside className="share-card" aria-label={`Condividi la tappa ${chapter.order}`}>
      <div className="share-quote">
        <Quote size={20} aria-hidden="true" />
        <blockquote>“{chapter.quote}”</blockquote>
        <span>{chapter.quoteSource}</span>
      </div>
      <div className="share-actions">
        <button className="text-button" onClick={downloadCard}>
          <Download size={15} /> Scarica card
        </button>
        <button className="text-button" onClick={copyQuote}>
          Copia citazione
        </button>
        {status && <span role="status">{status}</span>}
      </div>
    </aside>
  );
}

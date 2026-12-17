import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, MessageSquareQuote, X } from "lucide-react";
import type { Work } from "../types";
import { extractQuoteCandidates } from "../utils/literary";

type PaperFinish = "linen" | "clay" | "ink";

const FINISHES: Record<
  PaperFinish,
  { label: string; bg: string; border: string; fg: string; muted: string; accent: string }
> = {
  linen: {
    label: "Warm Linen",
    bg: "#FAF7F2",
    border: "#DDD2C2",
    fg: "#231B15",
    muted: "#726458",
    accent: "#8B5A3C",
  },
  clay: {
    label: "Terracotta Clay",
    bg: "#F1E5DA",
    border: "#C9AD97",
    fg: "#231B15",
    muted: "#6B5242",
    accent: "#70452C",
  },
  ink: {
    label: "Evening Ink",
    bg: "#1E1814",
    border: "#5E4738",
    fg: "#FAF7F2",
    muted: "#C4B6A8",
    accent: "#D9A787",
  },
};

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 6);
}

async function copyTextSafe(text: string) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fallback below
    }
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
}

export function QuoteCardModal({
  open,
  onClose,
  work,
  onQuoteInMargin,
  onNotify,
}: {
  open: boolean;
  onClose: () => void;
  work: Work;
  onQuoteInMargin?: (quote: string) => void;
  onNotify?: (msg: string) => void;
}) {
  const candidates = extractQuoteCandidates(work.content || work.excerpt);
  const [quote, setQuote] = useState(candidates[0] || work.excerpt);
  const [finish, setFinish] = useState<PaperFinish>("linen");
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuote(extractQuoteCandidates(work.content || work.excerpt)[0] || work.excerpt);
  }, [open, work.id, work.content, work.excerpt]);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    let active = true;

    const drawCard = () => {
      if (!active || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const palette = FINISHES[finish];
      const W = 900;
      const H = 600;
      canvas.width = W;
      canvas.height = H;

      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 32, W - 64, H - 64);

      ctx.fillStyle = palette.accent;
      ctx.font = "600 14px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(`ARTHIVE SALON  ·  ${work.genre.toUpperCase()}`, 72, 92);

      ctx.fillStyle = palette.fg;
      ctx.font = "italic 36px 'Cormorant Garamond', Georgia, serif";
      const lines = wrapCanvasText(ctx, `“${quote}”`, W - 144);
      let y = 185;
      for (const line of lines) {
        ctx.fillText(line, 72, y);
        y += 48;
      }

      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(72, H - 125);
      ctx.lineTo(W - 72, H - 125);
      ctx.stroke();

      ctx.fillStyle = palette.fg;
      ctx.font = "500 22px 'Cormorant Garamond', Georgia, serif";
      ctx.fillText(`${work.title} — ${work.authorName}`, 72, H - 82);

      ctx.fillStyle = palette.muted;
      ctx.font = "400 14px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText("arthive salon edition", W - 210, H - 82);
    };

    drawCard();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(drawCard).catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [open, quote, finish, work.title, work.authorName, work.genre]);

  if (!open) return null;

  function handleDownload() {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/png");
    a.download = `${work.slug}-quote.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onNotify?.("Quote card PNG downloaded");
  }

  async function handleCopy() {
    await copyTextSafe(`“${quote}” — ${work.authorName}, ${work.title}`);
    setCopied(true);
    onNotify?.("Quote copied to clipboard");
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231B15]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Painterly Quote Card"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E7DFD3] bg-[#FAF7F2] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quote card studio"
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#8C7D70] hover:bg-[#F3EDE4] hover:text-[#231B15]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8B5A3C]">
          Excerpt Keepsake
        </p>
        <h3 className="font-display mt-1 text-2xl font-medium text-[#231B15]">
          Painterly Quote Card
        </h3>

        <div className="mt-4 overflow-hidden rounded-xl border border-[#E7DFD3] bg-white shadow-xs">
          <canvas ref={canvasRef} className="block h-auto w-full" />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#5E5046]">Paper Finish</label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(FINISHES) as PaperFinish[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFinish(key)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                    finish === key
                      ? "border-[#8B5A3C] bg-[#8B5A3C] text-[#FAF7F2]"
                      : "border-[#E7DFD3] bg-white text-[#5E5046] hover:border-[#8B5A3C]"
                  }`}
                >
                  {FINISHES[key].label}
                </button>
              ))}
            </div>
          </div>

          {candidates.length > 1 && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#5E5046]">Pick Passage</label>
              <select
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                className="w-full rounded-xl border border-[#E7DFD3] bg-white px-3 py-2 text-xs text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
              >
                {candidates.map((line, i) => (
                  <option key={i} value={line}>
                    {line.slice(0, 62)}…
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-3">
          <label className="mb-1 block text-xs font-medium text-[#5E5046]">Edit Lines</label>
          <textarea
            rows={2}
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className="w-full rounded-xl border border-[#E7DFD3] bg-white px-3 py-2 text-sm text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
          />
        </div>

        <div className="mt-4 flex flex-wrap justify-end gap-2.5">
          {onQuoteInMargin && (
            <button
              type="button"
              onClick={() => {
                onQuoteInMargin(quote);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-medium text-[#231B15] hover:border-[#8B5A3C]"
            >
              <MessageSquareQuote className="h-3.5 w-3.5 text-[#8B5A3C]" />
              Quote in Margin
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-medium text-[#231B15] hover:border-[#8B5A3C]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied Quote" : "Copy Quote"}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5A3C] px-5 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#70452C]"
          >
            <Download className="h-3.5 w-3.5" />
            Download PNG
          </button>
        </div>
      </div>
    </div>
  );
}

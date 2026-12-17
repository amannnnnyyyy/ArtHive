import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { api } from "../api/client";
import type { Genre, MuseResponse } from "../types";

export function EditorialMuseDrawer({
  title,
  genre,
  content,
  onSelectTitle,
}: {
  title: string;
  genre: Genre;
  content: string;
  onSelectTitle: (nextTitle: string) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<MuseResponse | null>(null);

  async function runMuse(mode: "critique" | "titles" | "polish" | "custom") {
    setError("");
    setBusy(true);
    try {
      const res = await api.askEditorialMuse({ title, genre, content, mode, prompt });
      setFeedback(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach Editorial Muse");
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="rounded-2xl border border-[#E7DFD3] bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8B5A3C]">
            Editorial Desk
          </p>
          <h3 className="font-display text-2xl font-medium text-[#231B15]">
            Editorial Muse
          </h3>
        </div>
        <Sparkles className="h-4 w-4 text-[#8B5A3C]" />
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-[#5E5046]">
        Craft notes grounded directly in your current draft—never rewrites your voice.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => runMuse("critique")}
          className="rounded-full border border-[#E7DFD3] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#231B15] transition hover:border-[#8B5A3C] hover:bg-[#F1E5DA]"
        >
          Critique Rhythm
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => runMuse("titles")}
          className="rounded-full border border-[#E7DFD3] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#231B15] transition hover:border-[#8B5A3C] hover:bg-[#F1E5DA]"
        >
          Suggest Titles
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => runMuse("polish")}
          className="rounded-full border border-[#E7DFD3] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#231B15] transition hover:border-[#8B5A3C] hover:bg-[#F1E5DA]"
        >
          Tighten Opening
        </button>
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ask about meter, dialogue, or pacing…"
          className="min-w-0 flex-1 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-3 py-2 text-xs text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
        />
        <button
          type="button"
          disabled={busy || !prompt.trim()}
          onClick={() => runMuse("custom")}
          className="rounded-xl bg-[#8B5A3C] px-3.5 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#70452C] disabled:opacity-50"
        >
          Ask
        </button>
      </div>

      {busy && (
        <div className="mt-4 flex items-center gap-2 text-xs text-[#5E5046]">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#8B5A3C]" />
          Reading your draft carefully…
        </div>
      )}

      {error && (
        <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
      )}

      {feedback && !busy && (
        <div className="mt-4 space-y-3 border-t border-[#E7DFD3] pt-4 text-xs">
          <p className="leading-relaxed text-[#231B15]">{feedback.summary}</p>

          {feedback.strengths.length > 0 && (
            <div>
              <p className="font-semibold uppercase tracking-wider text-[10px] text-[#8B5A3C]">
                What Resonates
              </p>
              <ul className="mt-1 space-y-1 text-[#5E5046]">
                {feedback.strengths.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          )}

          {feedback.suggestions.length > 0 && (
            <div>
              <p className="font-semibold uppercase tracking-wider text-[10px] text-[#8B5A3C]">
                Craft Suggestions
              </p>
              <ul className="mt-1 space-y-1 text-[#5E5046]">
                {feedback.suggestions.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          )}

          {feedback.titleIdeas.length > 0 && (
            <div>
              <p className="font-semibold uppercase tracking-wider text-[10px] text-[#8B5A3C]">
                Title Candidates (click to apply)
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {feedback.titleIdeas.map((t, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => onSelectTitle(t)}
                    className="rounded-full border border-[#8B5A3C]/30 bg-[#F1E5DA]/60 px-2.5 py-1 text-[11px] font-medium text-[#70452C] hover:bg-[#8B5A3C] hover:text-[#FAF7F2]"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}

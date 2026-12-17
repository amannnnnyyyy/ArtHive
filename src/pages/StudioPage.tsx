import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Eye, Feather, ImagePlus, PenLine, Save, Send, Sparkles } from "lucide-react";
import { api } from "../api/client";
import { EditorialMuseDrawer } from "../components/EditorialMuseDrawer";
import { LiteraryRenderer } from "../components/LiteraryRenderer";
import { useAuth } from "../context/AuthContext";
import { CURATED_COVERS, GENRES, type Genre } from "../types";
import { estimateReadingMinutes } from "../utils/literary";

async function compressCoverFile(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxW = 1100;
  const scale = Math.min(1, maxW / bitmap.width);
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unsupported");
  ctx.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.82);
}

const FORMAT_HINTS: Record<Genre, string> = {
  Poetry: "Separate stanzas with a blank line. Prefix numbered movements with Roman numerals (e.g. I. Dawn).",
  Play: "Write stage cues in [square brackets] and character dialogue as SPEAKER: Dialogue text.",
  "Short Fiction": "Separate paragraphs cleanly with a blank line. Use > at the start of a line for epigraphs.",
  Essay: "Write paragraphs separated by blank lines. Start a line with > to highlight a pull-quote.",
  "Visual Art": "Pair studio notes or exhibition commentary with your chosen artwork or uploaded painting.",
};

export function StudioPage() {
  const { id } = useParams<{ id: string }>();
  const { user, demoLogin, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [genre, setGenre] = useState<Genre>("Poetry");
  const [medium, setMedium] = useState("");
  const [tagsInput, setTagsInput] = useState("poetry, studio");
  const [coverUrl, setCoverUrl] = useState<string>(CURATED_COVERS[0].url);
  const [content, setContent] = useState("");
  const [mode, setMode] = useState<"write" | "preview">("write");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    if (!id) return;
    api
      .getWork(id)
      .then((res) => {
        const w = res.work;
        setTitle(w.title);
        setSubtitle(w.subtitle);
        setGenre(w.genre);
        setMedium(w.medium);
        setTagsInput(w.tags.join(", "));
        setCoverUrl(w.coverUrl);
        setContent(w.content || "");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load work"));
  }, [id]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressCoverFile(file);
      setCoverUrl(dataUrl);
    } catch {
      setError("Could not process image file.");
    }
  }

  async function handleSave(targetStatus: "published" | "draft") {
    if (!user) {
      openAuthModal("login");
      return;
    }
    setError("");
    setStatusMessage("");
    setSaving(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      const payload = {
        title,
        subtitle,
        genre,
        medium: medium || `${genre} Edition`,
        content,
        coverUrl,
        tags,
        status: targetStatus,
      };
      const res = id ? await api.updateWork(id, payload) : await api.createWork(payload);
      if (targetStatus === "published") {
        navigate(`/works/${res.work.slug}`);
      } else {
        setStatusMessage("Draft saved to your Shelf.");
        if (!id) navigate(`/studio/${res.work.id}`, { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save piece");
    } finally {
      setSaving(false);
    }
  }

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const readMins = estimateReadingMinutes(content);

  return (
    <div className="mx-auto max-w-[1220px] px-5 py-10 sm:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E7DFD3] pb-5 md:flex-row md:items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
            Writing Desk
          </p>
          <h1 className="font-display mt-1 text-4xl font-medium text-[#231B15]">
            {id ? "Revise Manuscript" : "ArtHive Writing Studio"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-full border border-[#E7DFD3] bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode("write")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition ${
                mode === "write" ? "bg-[#231B15] text-[#FAF7F2]" : "text-[#5E5046]"
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Compose
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-medium transition ${
                mode === "preview" ? "bg-[#231B15] text-[#FAF7F2]" : "text-[#5E5046]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Live Preview
            </button>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("draft")}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-medium text-[#231B15] hover:border-[#8B5A3C] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("published")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5A3C] px-5 py-2 text-xs font-medium text-[#FAF7F2] shadow-xs hover:bg-[#70452C] disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {saving ? "Publishing…" : "Publish to Salon"}
          </button>
        </div>
      </div>

      {!user && (
        <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#8B5A3C]/30 bg-[#F1E5DA]/65 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs text-[#231B15]">
            Sign in to save drafts and publish to the salon—you can draft right away or test with one click.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => demoLogin()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5A3C] px-4 py-1.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#70452C]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Demo Author
            </button>
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="rounded-full border border-[#8B5A3C]/40 bg-white px-4 py-1.5 text-xs font-medium text-[#231B15]"
            >
              Sign In
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}
      {statusMessage && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800">
          {statusMessage}
        </div>
      )}

      <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* Manuscript Paper */}
        <div className="rounded-3xl border border-[#E7DFD3] bg-white p-6 shadow-xs sm:p-9">
          {mode === "write" ? (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenre(g)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      genre === g
                        ? "bg-[#8B5A3C] text-[#FAF7F2]"
                        : "border border-[#E7DFD3] bg-[#FAF7F2] text-[#5E5046] hover:border-[#8B5A3C]"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <p className="text-[11px] text-[#8C7D70]">{FORMAT_HINTS[genre]}</p>

              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Piece Title…"
                className="font-display w-full border-b border-[#E7DFD3] pb-2 text-3xl font-medium text-[#231B15] placeholder:text-[#B9AA9A] focus:border-[#8B5A3C] focus:outline-none sm:text-4xl"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Subtitle or dedication (optional)"
                  className="rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
                />
                <input
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Tags comma-separated (e.g. coast, lyric)"
                  className="rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
                />
              </div>

              <textarea
                rows={16}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  genre === "Play"
                    ? "[Setting: Morning light across an oak table.]\n\nMARA: You left the letter open.\n\nJONAS: Only the first page."
                    : "Begin writing here…"
                }
                className="font-literary w-full resize-y rounded-2xl border border-[#E7DFD3] bg-[#FAF7F2]/60 p-5 text-[17px] leading-[1.85] text-[#231B15] placeholder:text-[#B0A191] focus:border-[#8B5A3C] focus:bg-white focus:outline-none"
              />

              <div className="flex items-center justify-between text-xs text-[#8C7D70]">
                <span>{wordCount} words</span>
                <span>~{readMins} min read</span>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-[65ch] py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
                {genre} · {readMins} min read
              </p>
              <h2 className="font-display mt-2 text-4xl font-medium text-[#231B15]">
                {title || "Untitled Piece"}
              </h2>
              {subtitle && (
                <p className="font-literary mt-2 text-lg italic text-[#5E5046]">{subtitle}</p>
              )}
              <div className="my-6 overflow-hidden rounded-2xl border border-[#E7DFD3]">
                <img src={coverUrl} alt="Cover preview" className="aspect-[16/9] w-full object-cover" />
              </div>
              <LiteraryRenderer
                genre={genre}
                content={content || "Begin writing in Compose view to preview formatting here."}
              />
            </div>
          )}
        </div>

        {/* Studio Sidebar: Cover Art + Workers AI Editorial Muse */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#E7DFD3] bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8B5A3C]">
                  Plate
                </p>
                <h3 className="font-display text-2xl font-medium text-[#231B15]">Cover Art</h3>
              </div>
              <Feather className="h-4 w-4 text-[#8B5A3C]" />
            </div>

            <div className="mt-3 overflow-hidden rounded-xl border border-[#E7DFD3]">
              <img src={coverUrl} alt="Selected cover" className="aspect-[4/3] w-full object-cover" />
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2">
              {CURATED_COVERS.map((c) => (
                <button
                  key={c.url}
                  type="button"
                  title={c.label}
                  onClick={() => setCoverUrl(c.url)}
                  className={`overflow-hidden rounded-lg border-2 transition ${
                    coverUrl === c.url ? "border-[#8B5A3C]" : "border-transparent opacity-80 hover:opacity-100"
                  }`}
                >
                  <img src={c.url} alt={c.label} className="aspect-[4/3] w-full object-cover" />
                </button>
              ))}
            </div>

            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#D8CBB9] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#5E5046] hover:border-[#8B5A3C] hover:text-[#231B15]">
              <ImagePlus className="h-3.5 w-3.5 text-[#8B5A3C]" />
              Upload Custom Painting / Photo
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <EditorialMuseDrawer
            title={title}
            genre={genre}
            content={content}
            onSelectTitle={(nextTitle) => setTitle(nextTitle)}
          />
        </div>
      </div>
    </div>
  );
}

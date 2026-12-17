import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  Feather,
  Heart,
  Pause,
  Quote,
  Trash2,
  Volume2,
} from "lucide-react";
import { api } from "../api/client";
import {
  LiteraryRenderer,
  type ReaderFont,
  type ReaderTheme,
} from "../components/LiteraryRenderer";
import { QuoteCardModal } from "../components/QuoteCardModal";
import { WorkCard } from "../components/WorkCard";
import { useAuth } from "../context/AuthContext";
import type { CommentItem, Work } from "../types";
import { extractQuoteCandidates, formatDisplayDate } from "../utils/literary";

const THEME_STYLES: Record<ReaderTheme, string> = {
  linen: "bg-[#FAF7F2] text-[#231B15]",
  sepia: "bg-[#F2E7D3] text-[#2B2016]",
  ink: "bg-[#1A1613] text-[#EFE7DC]",
};

export function WorkDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const [work, setWork] = useState<Work | null>(null);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [related, setRelated] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [theme, setTheme] = useState<ReaderTheme>("linen");
  const [font, setFont] = useState<ReaderFont>("serif");
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">("md");
  const [speaking, setSpeaking] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);

  const [commentBody, setCommentBody] = useState("");
  const [selectedExcerpt, setSelectedExcerpt] = useState("");
  const [postingComment, setPostingComment] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!slug) return;
    setLoading(true);
    setError("");
    api
      .getWork(slug)
      .then((res) => {
        setWork(res.work);
        setComments(res.comments);
        setRelated(res.relatedWorks);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Work not found"))
      .finally(() => setLoading(false));

    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [slug, user?.id]);

  function toggleAudioReading() {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !work) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(`${work.title}. By ${work.authorName}. ${work.content || ""}`);
    utter.rate = 0.94;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }

  async function handleApplaud() {
    if (!work) return;
    try {
      const res = await api.applaudWork(work.id, 1);
      setWork((prev) => (prev ? { ...prev, applauseCount: res.applauseCount } : prev));
    } catch {
      // ignore
    }
  }

  async function handleBookmark() {
    if (!work) return;
    if (!user) {
      openAuthModal("login");
      return;
    }
    try {
      const res = await api.toggleBookmark(work.id);
      setWork((prev) => (prev ? { ...prev, bookmarked: res.bookmarked } : prev));
    } catch {
      // ignore
    }
  }

  async function handleFollow() {
    if (!work) return;
    if (!user) {
      openAuthModal("login");
      return;
    }
    try {
      const res = await api.toggleFollow(work.authorId);
      setWork((prev) => (prev ? { ...prev, followingAuthor: res.following } : prev));
    } catch {
      // ignore
    }
  }

  async function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!work) return;
    if (!user) {
      openAuthModal("login");
      return;
    }
    if (!commentBody.trim()) return;
    setPostingComment(true);
    try {
      const res = await api.addComment(work.id, commentBody.trim(), selectedExcerpt);
      setComments((prev) => [res.comment, ...prev]);
      setCommentBody("");
      setSelectedExcerpt("");
    } finally {
      setPostingComment(false);
    }
  }

  async function handleDeleteComment(id: string) {
    await api.deleteComment(id);
    setComments((prev) => prev.filter((c) => c.id !== id));
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <div className="h-8 w-40 animate-pulse rounded bg-[#E7DFD3]" />
        <div className="mt-6 h-80 animate-pulse rounded-2xl bg-[#E7DFD3]/60" />
      </div>
    );
  }

  if (error || !work) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display text-4xl text-[#231B15]">Piece Not Found</h1>
        <p className="mt-2 text-sm text-[#5E5046]">{error || "This page may have been removed."}</p>
        <Link
          to="/gallery"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#8B5A3C] px-5 py-2.5 text-xs font-medium text-[#FAF7F2]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Gallery
        </Link>
      </div>
    );
  }

  const quoteChoices = extractQuoteCandidates(work.content || "");
  const isOwner = user?.id === work.authorId;
  const mutedInk = theme === "ink" ? "text-[#B8ACA0]" : "text-[#5E5046]";
  const hairline = theme === "ink" ? "border-[#382F28]" : "border-[#E7DFD3]";

  return (
    <div className={`min-h-screen transition-colors duration-300 ${THEME_STYLES[theme]}`}>
      <div className="mx-auto max-w-[920px] px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/gallery"
            className={`inline-flex items-center gap-1.5 text-xs font-medium hover:text-[#8B5A3C] ${mutedInk}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Gallery
          </Link>

          {isOwner && (
            <button
              type="button"
              onClick={() => navigate(`/studio/${work.id}`)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8B5A3C]/40 bg-[#F1E5DA] px-4 py-1.5 text-xs font-medium text-[#70452C] hover:bg-[#8B5A3C] hover:text-[#FAF7F2]"
            >
              <Feather className="h-3.5 w-3.5" />
              Edit in Studio
            </button>
          )}
        </div>

        {/* Piece Header */}
        <header className="mt-7 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8B5A3C]">
            {work.genre} · {work.readMinutes} min read
          </p>
          <h1 className="font-display mt-3 text-4xl font-medium leading-[1.08] sm:text-6xl">
            {work.title}
          </h1>
          {work.subtitle && (
            <p className={`font-literary mt-3 text-lg italic ${mutedInk}`}>{work.subtitle}</p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs">
            <Link to={`/authors/${work.authorHandle}`} className="flex items-center gap-2.5 font-medium hover:underline">
              <img
                src={work.authorAvatar}
                alt={work.authorName}
                className="h-9 w-9 rounded-full border border-[#E7DFD3] object-cover"
              />
              <span>{work.authorName}</span>
            </Link>
            <span className={mutedInk}>· {formatDisplayDate(work.createdAt)}</span>
            {!isOwner && (
              <button
                type="button"
                onClick={handleFollow}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  work.followingAuthor
                    ? "bg-[#8B5A3C] text-[#FAF7F2]"
                    : "border border-[#D8CBB9] hover:border-[#8B5A3C]"
                }`}
              >
                {work.followingAuthor ? "Following" : "Follow"}
              </button>
            )}
          </div>
        </header>

        {/* Cover Plate */}
        <div className={`mt-8 overflow-hidden rounded-2xl border ${hairline}`}>
          <img
            src={work.coverUrl}
            alt={work.title}
            className="aspect-[16/10] w-full object-cover"
          />
        </div>

        {/* Quiet Reader Toolbar */}
        <div
          className={`sticky top-[66px] z-20 mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border ${hairline} ${
            theme === "ink" ? "bg-[#241E1A]/95" : "bg-white/92"
          } px-4 py-2.5 shadow-xs backdrop-blur-md`}
        >
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(["linen", "sepia", "ink"] as ReaderTheme[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTheme(t)}
                className={`rounded-full px-3 py-1 capitalize transition ${
                  theme === t
                    ? "bg-[#8B5A3C] text-[#FAF7F2]"
                    : "text-[#6D5E53] hover:bg-[#F3EDE4]/70"
                }`}
              >
                {t}
              </button>
            ))}
            <span className="mx-1 h-4 w-px bg-[#E7DFD3]" />
            <button
              type="button"
              onClick={() => setFont((f) => (f === "serif" ? "sans" : "serif"))}
              className="rounded-full px-2.5 py-1 text-[#6D5E53] hover:bg-[#F3EDE4]/70"
            >
              {font === "serif" ? "Serif" : "Sans"}
            </button>
            <button
              type="button"
              onClick={() =>
                setFontSize((s) => (s === "sm" ? "md" : s === "md" ? "lg" : "sm"))
              }
              className="rounded-full px-2.5 py-1 text-[#6D5E53] hover:bg-[#F3EDE4]/70"
            >
              Size: {fontSize.toUpperCase()}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={toggleAudioReading}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium transition ${
                speaking
                  ? "border-[#8B5A3C] bg-[#8B5A3C] text-[#FAF7F2]"
                  : `${hairline} hover:border-[#8B5A3C]`
              }`}
            >
              {speaking ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#8B5A3C]" />}
              {speaking ? "Pause Audio" : "Listen"}
            </button>

            <button
              type="button"
              onClick={() => setQuoteModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-full border ${hairline} px-3 py-1.5 font-medium hover:border-[#8B5A3C]`}
            >
              <Quote className="h-3.5 w-3.5 text-[#8B5A3C]" />
              Quote Card
            </button>

            <button
              type="button"
              onClick={handleBookmark}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium transition ${
                work.bookmarked
                  ? "border-[#8B5A3C] bg-[#F1E5DA] text-[#70452C]"
                  : `${hairline} hover:border-[#8B5A3C]`
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={work.bookmarked ? "currentColor" : "none"} />
              {work.bookmarked ? "Saved" : "Save"}
            </button>

            <button
              type="button"
              onClick={handleApplaud}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5A3C] px-3.5 py-1.5 font-medium text-[#FAF7F2] transition hover:bg-[#70452C]"
            >
              <Heart className="h-3.5 w-3.5" />
              {work.applauseCount}
            </button>
          </div>
        </div>

        {/* Literary Body */}
        <article className="mx-auto mt-12 max-w-[65ch]">
          <LiteraryRenderer
            genre={work.genre}
            content={work.content || ""}
            theme={theme}
            font={font}
            fontSize={fontSize}
          />

          {work.tags.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-2">
              {work.tags.map((t) => (
                <Link
                  key={t}
                  to={`/gallery?tag=${encodeURIComponent(t)}`}
                  className={`rounded-full border ${hairline} px-3 py-1 text-xs ${mutedInk} hover:border-[#8B5A3C]`}
                >
                  #{t}
                </Link>
              ))}
            </div>
          )}
        </article>

        {/* Marginalia / Reflections */}
        <section className={`mx-auto mt-16 max-w-[65ch] border-t ${hairline} pt-10`}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
            Marginalia
          </p>
          <h2 className="font-display mt-1 text-3xl font-medium">
            Reader Reflections ({comments.length})
          </h2>

          <form
            onSubmit={handleCommentSubmit}
            className={`mt-5 rounded-2xl border ${hairline} ${
              theme === "ink" ? "bg-[#241E1A]" : "bg-white"
            } p-4`}
          >
            {quoteChoices.length > 0 && (
              <div className="mb-3">
                <select
                  value={selectedExcerpt}
                  onChange={(e) => setSelectedExcerpt(e.target.value)}
                  className={`w-full rounded-xl border ${hairline} bg-transparent px-3 py-2 text-xs ${mutedInk} focus:outline-none`}
                >
                  <option value="">Optional: anchor reflection to a line…</option>
                  {quoteChoices.map((qLine, i) => (
                    <option key={i} value={qLine}>
                      “{qLine.slice(0, 72)}…”
                    </option>
                  ))}
                </select>
              </div>
            )}
            <textarea
              rows={3}
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder={
                user
                  ? "Share a note in the margin…"
                  : "Sign in (or click to open sign-in) to leave a thoughtful reflection…"
              }
              onFocus={() => {
                if (!user) openAuthModal("login");
              }}
              className={`w-full resize-none rounded-xl border ${hairline} bg-transparent px-3.5 py-2.5 text-sm focus:border-[#8B5A3C] focus:outline-none`}
            />
            <div className="mt-3 flex items-center justify-end">
              <button
                type="submit"
                disabled={postingComment || (Boolean(user) && commentBody.trim().length < 3)}
                className="rounded-full bg-[#8B5A3C] px-5 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#70452C] disabled:opacity-50"
              >
                {user ? (postingComment ? "Posting…" : "Post Reflection") : "Sign In to Post"}
              </button>
            </div>
          </form>

          <div className="mt-6 space-y-4">
            {comments.map((c) => (
              <div
                key={c.id}
                className={`rounded-2xl border ${hairline} ${
                  theme === "ink" ? "bg-[#241E1A]" : "bg-white"
                } p-4`}
              >
                <div className="flex items-center justify-between gap-2">
                  <Link to={`/authors/${c.authorHandle}`} className="flex items-center gap-2.5 text-xs font-medium">
                    <img
                      src={c.authorAvatar}
                      alt={c.authorName}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                    <span>{c.authorName}</span>
                    <span className={mutedInk}>· {formatDisplayDate(c.createdAt)}</span>
                  </Link>
                  {user?.id === c.userId && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(c.id)}
                      aria-label="Delete reflection"
                      className="rounded-full p-1 text-[#8C7D70] hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                {c.quoteExcerpt && (
                  <p className="mt-3 border-l-2 border-[#8B5A3C]/50 pl-3 font-display text-lg italic text-[#8B5A3C]">
                    “{c.quoteExcerpt}”
                  </p>
                )}
                <p className="font-literary mt-2.5 text-[15px] leading-relaxed">{c.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Works */}
        {related.length > 0 && (
          <section className={`mt-16 border-t ${hairline} pt-12`}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
              Continue Reading
            </p>
            <h2 className="font-display mt-1 text-3xl font-medium">More From the Salon</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-3">
              {related.map((rw) => (
                <WorkCard key={rw.id} work={rw} />
              ))}
            </div>
          </section>
        )}
      </div>

      <QuoteCardModal open={quoteModalOpen} onClose={() => setQuoteModalOpen(false)} work={work} />
    </div>
  );
}

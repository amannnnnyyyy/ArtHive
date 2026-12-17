import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin } from "lucide-react";
import { api } from "../api/client";
import { WorkCard } from "../components/WorkCard";
import { useAuth } from "../context/AuthContext";
import type { AuthorSummary, Work } from "../types";

export function AuthorsPage() {
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const [authors, setAuthors] = useState<AuthorSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    api
      .listAuthors()
      .then((res) => {
        if (!cancelled) setAuthors(res.authors);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.id]);

  async function toggleFollow(author: AuthorSummary) {
    if (!user) {
      openAuthModal("login");
      return;
    }
    const prevFollowing = Boolean(author.following);
    setAuthors((prev) =>
      prev.map((a) =>
        a.id === author.id
          ? {
              ...a,
              following: !prevFollowing,
              followersCount: Math.max(0, (a.followersCount || 0) + (prevFollowing ? -1 : 1)),
            }
          : a
      )
    );
    try {
      const res = await api.toggleFollow(author.id);
      setAuthors((prev) =>
        prev.map((a) =>
          a.id === author.id
            ? { ...a, following: res.following, followersCount: res.followersCount }
            : a
        )
      );
    } catch {
      setAuthors((prev) =>
        prev.map((a) => (a.id === author.id ? { ...a, following: prevFollowing } : a))
      );
    }
  }

  return (
    <div className="mx-auto max-w-[1220px] px-5 py-12 sm:px-8">
      <div className="border-b border-[#E7DFD3] pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
          Directory
        </p>
        <h1 className="font-display mt-1 text-4xl font-medium text-[#231B15] sm:text-5xl">
          Authors &amp; Studio Voices
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[#5E5046]">
          Poets, dramatists, novelists, and visual essayists publishing directly from their writing desks.
        </p>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-52 animate-pulse rounded-2xl border border-[#E7DFD3] bg-white/70" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {authors.map((a) => (
            <div
              key={a.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E7DFD3] bg-white p-6 sm:flex-row sm:items-center sm:gap-6"
            >
              <div className="flex items-start gap-4">
                <Link to={`/authors/${a.handle}`} className="shrink-0">
                  <img
                    src={a.avatarUrl}
                    alt={a.name}
                    className="h-20 w-20 rounded-2xl border border-[#E7DFD3] object-cover"
                  />
                </Link>
                <div>
                  <Link
                    to={`/authors/${a.handle}`}
                    className="font-display text-2xl font-medium text-[#231B15] hover:text-[#8B5A3C]"
                  >
                    {a.name}
                  </Link>
                  <p className="text-xs font-medium text-[#8B5A3C]">{a.discipline}</p>
                  {a.location && (
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#8C7D70]">
                      <MapPin className="h-3 w-3" />
                      {a.location}
                    </p>
                  )}
                  <p className="mt-2.5 text-xs leading-relaxed text-[#5E5046]">{a.bio}</p>
                </div>
              </div>

              <div className="mt-4 flex shrink-0 items-center justify-between gap-3 border-t border-[#E7DFD3] pt-3 sm:mt-0 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <span className="text-xs text-[#8C7D70]">
                  {a.worksCount} {a.worksCount === 1 ? "work" : "works"} · {a.followersCount || 0}{" "}
                  {(a.followersCount || 0) === 1 ? "follower" : "followers"}
                </span>
                <div className="flex items-center gap-2">
                  {user?.id !== a.id && (
                    <button
                      type="button"
                      onClick={() => toggleFollow(a)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                        a.following
                          ? "bg-[#231B15] text-[#FAF7F2]"
                          : "border border-[#E7DFD3] bg-[#FAF7F2] text-[#231B15] hover:border-[#8B5A3C]"
                      }`}
                    >
                      {a.following ? "Following" : "Follow"}
                    </button>
                  )}
                  <Link
                    to={`/authors/${a.handle}`}
                    className="rounded-full bg-[#F1E5DA] px-4 py-1.5 text-xs font-medium text-[#70452C] hover:bg-[#8B5A3C] hover:text-[#FAF7F2]"
                  >
                    Atelier
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AuthorProfilePage() {
  const { handle } = useParams<{ handle: string }>();
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const [author, setAuthor] = useState<AuthorSummary | null>(null);
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!handle || authLoading) return;
    let cancelled = false;
    setLoading(true);
    api
      .getAuthor(handle)
      .then((res) => {
        if (cancelled) return;
        setAuthor(res.author);
        setWorks(res.works);
      })
      .catch(() => {
        if (!cancelled) setAuthor(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [handle, authLoading, user?.id]);

  async function toggleFollow() {
    if (!author) return;
    if (!user) {
      openAuthModal("login");
      return;
    }
    const prevFollowing = Boolean(author.following);
    setAuthor((prev) =>
      prev
        ? {
            ...prev,
            following: !prevFollowing,
            followersCount: Math.max(0, (prev.followersCount || 0) + (prevFollowing ? -1 : 1)),
          }
        : prev
    );
    try {
      const res = await api.toggleFollow(author.id);
      setAuthor((prev) =>
        prev ? { ...prev, following: res.following, followersCount: res.followersCount } : prev
      );
    } catch {
      setAuthor((prev) => (prev ? { ...prev, following: prevFollowing } : prev));
    }
  }

  if (loading) {
    return <div className="mx-auto max-w-[1220px] px-5 py-16 text-sm text-[#5E5046]">Loading atelier…</div>;
  }

  if (!author) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-4xl text-[#231B15]">Author Not Found</h1>
        <Link
          to="/authors"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#8B5A3C] px-5 py-2 text-xs font-medium text-[#FAF7F2]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Authors
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1220px] px-5 py-12 sm:px-8">
      <Link to="/authors" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5046] hover:text-[#8B5A3C]">
        <ArrowLeft className="h-3.5 w-3.5" />
        All Authors
      </Link>

      <div className="mt-6 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#E7DFD3] bg-white p-7 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <img
            src={author.avatarUrl}
            alt={author.name}
            className="h-24 w-24 rounded-2xl border border-[#E7DFD3] object-cover"
          />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8B5A3C]">
              {author.discipline}
            </p>
            <h1 className="font-display mt-1 text-4xl font-medium text-[#231B15]">
              {author.name}
            </h1>
            {author.location && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#8C7D70]">
                <MapPin className="h-3.5 w-3.5" />
                {author.location}
              </p>
            )}
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#5E5046]">
              {author.bio}
            </p>
            {author.signatureNote && (
              <p className="font-script mt-2 text-2xl text-[#8B5A3C]">{author.signatureNote}</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <span className="text-xs text-[#8C7D70]">
            {works.length} published · {author.followersCount || 0} followers
          </span>
          {user?.id !== author.id ? (
            <button
              type="button"
              onClick={toggleFollow}
              className={`rounded-full px-5 py-2 text-xs font-medium transition ${
                author.following
                  ? "bg-[#231B15] text-[#FAF7F2]"
                  : "bg-[#8B5A3C] text-[#FAF7F2] hover:bg-[#70452C]"
              }`}
            >
              {author.following ? "Following" : "Follow Author"}
            </button>
          ) : (
            <Link
              to="/studio"
              className="rounded-full bg-[#8B5A3C] px-5 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#70452C]"
            >
              Write New Piece
            </Link>
          )}
        </div>
      </div>

      <h2 className="font-display mt-12 text-3xl font-medium text-[#231B15]">
        Published Bibliography
      </h2>
      {works.length === 0 ? (
        <p className="mt-4 text-sm text-[#5E5046]">No published works yet.</p>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((w) => (
            <WorkCard key={w.id} work={w} />
          ))}
        </div>
      )}
    </div>
  );
}

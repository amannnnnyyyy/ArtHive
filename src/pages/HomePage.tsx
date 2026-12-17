import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Feather, Search } from "lucide-react";
import { api } from "../api/client";
import { WorkCard } from "../components/WorkCard";
import { useAuth } from "../context/AuthContext";
import { GENRES, type AuthorSummary, type CollectionItem, type Work } from "../types";

export function HomePage() {
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const [featuredWorks, setFeaturedWorks] = useState<Work[]>([]);
  const [works, setWorks] = useState<Work[]>([]);
  const [authors, setAuthors] = useState<AuthorSummary[]>([]);
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [activeGenre, setActiveGenre] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingWorks, setLoadingWorks] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    Promise.all([
      api.listWorks({ featured: true }),
      api.listAuthors(),
      api.listCollections(),
    ])
      .then(([feat, authRes, colRes]) => {
        if (cancelled) return;
        setFeaturedWorks(feat.works.slice(0, 3));
        setAuthors(authRes.authors);
        setCollections(colRes.collections.slice(0, 3));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.id]);

  useEffect(() => {
    let cancelled = false;
    setLoadingWorks(true);
    const timer = setTimeout(() => {
      api
        .listWorks({
          genre: activeGenre,
          q: searchQuery,
          sort: activeGenre === "All" && !searchQuery ? "recent" : "curated",
        })
        .then((res) => {
          if (!cancelled) {
            const list =
              activeGenre === "All" && !searchQuery ? res.works.slice(0, 6) : res.works;
            setWorks(list);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setLoadingWorks(false);
        });
    }, 140);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeGenre, searchQuery]);

  async function handleFollowToggle(author: AuthorSummary) {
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
    <div>
      {/* Atmospheric Hero Banner inspired by sunlit studio linen composition */}
      <section className="relative overflow-hidden border-b border-[#E7DFD3] bg-[#FAF7F2]">
        <div className="mx-auto max-w-[1220px] px-5 py-8 sm:px-8 sm:py-12">
          <div className="relative overflow-hidden rounded-3xl border border-[#E7DFD3] bg-[#F5EFE6] shadow-sm">
            <img
              src="/art/hero-salon.jpg"
              alt="Sunlit writer and artist studio desk with open notebook and canvases"
              className="absolute inset-0 h-full w-full object-cover object-right"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(250,247,242,0.97) 0%, rgba(250,247,242,0.92) 44%, rgba(250,247,242,0.52) 68%, rgba(250,247,242,0.06) 100%)",
              }}
            />
            <div className="absolute inset-0 bg-[#FAF7F2]/60 sm:hidden" />
            <div className="relative z-10 flex min-h-[420px] flex-col justify-center px-7 py-14 sm:min-h-[490px] sm:px-14">
              <div className="max-w-lg">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#70452C]">
                  Poems, Plays &amp; Visual Essays
                </p>
                <h1 className="font-display mt-3 text-[44px] font-medium leading-[1.03] tracking-tight text-[#231B15] sm:text-[62px]">
                  Stories That Live Between Ink and Light
                </h1>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#5E5046]">
                  An inviting gallery and writing desk for original verse, intimate drama, short fiction, and painted reflections.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/gallery"
                    className="inline-flex items-center gap-2 rounded-full bg-[#8B5A3C] px-6 py-3 text-[13.5px] font-medium text-[#FAF7F2] shadow-sm transition hover:bg-[#70452C]"
                  >
                    Explore Works
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/studio"
                    className="inline-flex items-center gap-2 rounded-full border border-[#D8CBB9] bg-[#FAF7F2]/90 px-5.5 py-3 text-[13.5px] font-medium text-[#231B15] backdrop-blur-xs transition hover:border-[#8B5A3C] hover:bg-white"
                  >
                    <Feather className="h-4 w-4 text-[#8B5A3C]" />
                    Open Studio
                  </Link>
                </div>
              </div>

              <span className="font-script pointer-events-none absolute right-10 top-10 hidden -rotate-6 text-3xl text-[#5E5046]/70 lg:block">
                Words connect us
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Works Exhibition */}
      <section className="mx-auto max-w-[1220px] px-5 py-14 sm:px-8">
        <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-[#E7DFD3] pb-3.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8C7D70]">
              Featured Works
            </p>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5046] transition hover:text-[#8B5A3C]"
          >
            View Gallery
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {featuredWorks.map((work) => (
            <WorkCard key={work.id} work={work} variant="featured" />
          ))}
        </div>
      </section>

      {/* Explore the Salon */}
      <section className="border-t border-[#E7DFD3] bg-[#F3EDE4]/45">
        <div className="mx-auto max-w-[1220px] px-5 py-14 sm:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
                The Collection
              </p>
              <h2 className="font-display mt-1 text-4xl font-medium text-[#231B15]">
                Explore the Salon
              </h2>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7D70]" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, author, motif…"
                className="w-full rounded-full border border-[#E7DFD3] bg-white py-2 pl-10 pr-4 text-xs text-[#231B15] placeholder:text-[#8C7D70] focus:border-[#8B5A3C] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {["All", ...GENRES].map((genre) => {
              const active = activeGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setActiveGenre(genre)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#231B15] text-[#FAF7F2]"
                      : "border border-[#E7DFD3] bg-white text-[#5E5046] hover:border-[#8B5A3C] hover:text-[#231B15]"
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>

          {loadingWorks ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-[#E7DFD3] bg-white/60"
                />
              ))}
            </div>
          ) : works.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-[#E7DFD3] bg-white p-10 text-center">
              <p className="font-display text-2xl text-[#231B15]">No matching works found</p>
              <p className="mt-1 text-xs text-[#5E5046]">
                Try clearing your filter or publish the first piece in this genre.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {works.map((work) => (
                <WorkCard key={work.id} work={work} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Resident Voices */}
      <section className="mx-auto max-w-[1220px] px-5 py-14 sm:px-8">
        <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-[#E7DFD3] pb-3.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
              Voices of ArtHive
            </p>
            <h2 className="font-display mt-1 text-3xl font-medium text-[#231B15]">
              Resident Writers &amp; Artists
            </h2>
          </div>
          <Link
            to="/authors"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5046] hover:text-[#8B5A3C]"
          >
            All Authors
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {authors.slice(0, 4).map((author) => (
            <div
              key={author.id}
              className="flex flex-col rounded-2xl border border-[#E7DFD3] bg-white p-5 transition hover:border-[#8B5A3C]/50"
            >
              <Link to={`/authors/${author.handle}`} className="flex items-center gap-3.5">
                <img
                  src={author.avatarUrl}
                  alt={author.name}
                  className="h-14 w-14 rounded-full border border-[#E7DFD3] object-cover"
                />
                <div className="min-w-0">
                  <h3 className="font-display truncate text-xl font-medium text-[#231B15]">
                    {author.name}
                  </h3>
                  <p className="truncate text-[11px] font-medium text-[#8B5A3C]">
                    {author.discipline}
                  </p>
                </div>
              </Link>

              <p className="mt-3.5 line-clamp-3 text-xs leading-relaxed text-[#5E5046]">
                {author.bio}
              </p>

              <div className="mt-auto flex items-center justify-between pt-4 text-xs">
                <span className="text-[#8C7D70]">
                  {author.worksCount} {author.worksCount === 1 ? "work" : "works"}
                </span>
                {user?.id !== author.id && (
                  <button
                    type="button"
                    onClick={() => handleFollowToggle(author)}
                    className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                      author.following
                        ? "bg-[#231B15] text-[#FAF7F2]"
                        : "border border-[#E7DFD3] bg-[#FAF7F2] text-[#231B15] hover:border-[#8B5A3C]"
                    }`}
                  >
                    {author.following ? "Following" : "Follow"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Anthologies */}
      <section className="border-t border-[#E7DFD3] bg-[#FAF7F2]">
        <div className="mx-auto max-w-[1220px] px-5 py-14 sm:px-8">
          <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-[#E7DFD3] pb-3.5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
                Curated Reading
              </p>
              <h2 className="font-display mt-1 text-3xl font-medium text-[#231B15]">
                Anthologies
              </h2>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5046] hover:text-[#8B5A3C]"
            >
              Browse Anthologies
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {collections.map((col) => (
              <Link
                key={col.id}
                to={`/collections/${col.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#E7DFD3] bg-white transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#231B15]/5"
              >
                <div className="relative h-44 overflow-hidden bg-[#F3EDE4]">
                  <img
                    src={col.coverUrl}
                    alt={col.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#231B15]/60 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2]/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#231B15]">
                    <BookOpen className="h-3 w-3 text-[#8B5A3C]" />
                    {col.worksCount || 0} pieces
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-2xl font-medium text-[#231B15] group-hover:text-[#8B5A3C]">
                    {col.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5E5046]">
                    {col.subtitle}
                  </p>
                  <p className="mt-3 text-[11px] font-medium text-[#8C7D70]">
                    Curated by {col.curatorName}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

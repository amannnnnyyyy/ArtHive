import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { api } from "../api/client";
import { WorkCard } from "../components/WorkCard";
import { GENRES, type Work } from "../types";

export function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [genre, setGenre] = useState(searchParams.get("genre") || "All");
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [tag, setTag] = useState(searchParams.get("tag") || "");
  const [sort, setSort] = useState(searchParams.get("sort") || "curated");
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const nextParams = new URLSearchParams();
    if (genre !== "All") nextParams.set("genre", genre);
    if (q) nextParams.set("q", q);
    if (tag) nextParams.set("tag", tag);
    if (sort !== "curated") nextParams.set("sort", sort);
    setSearchParams(nextParams, { replace: true });
  }, [genre, q, tag, sort, setSearchParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(() => {
      api
        .listWorks({ genre, q, tag, sort })
        .then((res) => {
          if (!cancelled) setWorks(res.works);
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [genre, q, tag, sort]);

  return (
    <div className="mx-auto max-w-[1220px] px-5 py-12 sm:px-8">
      <div className="border-b border-[#E7DFD3] pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
          Archive &amp; Reading Room
        </p>
        <h1 className="font-display mt-1 text-4xl font-medium text-[#231B15] sm:text-5xl">
          The ArtHive Gallery
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[#5E5046]">
          Browse original verse, stage scripts, epistolary fiction, and visual essays contributed by resident writers.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {["All", ...GENRES].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenre(g)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                genre === g
                  ? "bg-[#8B5A3C] text-[#FAF7F2]"
                  : "border border-[#E7DFD3] bg-white text-[#5E5046] hover:border-[#8B5A3C]"
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7D70]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter by keyword…"
              className="w-full rounded-full border border-[#E7DFD3] bg-white py-2 pl-10 pr-4 text-xs text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort works"
            className="rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-medium text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
          >
            <option value="curated">Curated Order</option>
            <option value="recent">Newest First</option>
            <option value="loved">Most Applauded</option>
          </select>
        </div>
      </div>

      {tag && (
        <div className="mt-4 flex items-center gap-2 text-xs text-[#5E5046]">
          <span>Filtered by tag:</span>
          <button
            type="button"
            onClick={() => setTag("")}
            className="inline-flex items-center gap-1 rounded-full bg-[#F1E5DA] px-3 py-1 font-medium text-[#70452C]"
          >
            #{tag}
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl border border-[#E7DFD3] bg-white/70" />
          ))}
        </div>
      ) : works.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E7DFD3] bg-white p-12 text-center">
          <p className="font-display text-2xl text-[#231B15]">No pieces match these filters</p>
          <button
            type="button"
            onClick={() => {
              setGenre("All");
              setQ("");
              setTag("");
            }}
            className="mt-4 rounded-full bg-[#8B5A3C] px-5 py-2 text-xs font-medium text-[#FAF7F2]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((work) => (
            <WorkCard key={work.id} work={work} />
          ))}
        </div>
      )}
    </div>
  );
}

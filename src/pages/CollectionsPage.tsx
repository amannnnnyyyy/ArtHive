import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Plus, X } from "lucide-react";
import { api } from "../api/client";
import { WorkCard } from "../components/WorkCard";
import { useAuth } from "../context/AuthContext";
import { CURATED_COVERS, type CollectionItem, type Work } from "../types";

export function CollectionsPage() {
  const { user, openAuthModal } = useAuth();
  const navigate = useNavigate();
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [coverUrl, setCoverUrl] = useState<string>(CURATED_COVERS[0].url);
  const [availableWorks, setAvailableWorks] = useState<Work[]>([]);
  const [selectedWorkIds, setSelectedWorkIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api
      .listCollections()
      .then((res) => setCollections(res.collections))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function openCreateModal() {
    if (!user) {
      openAuthModal("login");
      return;
    }
    api.listWorks({}).then((r) => setAvailableWorks(r.works)).catch(() => {});
    setModalOpen(true);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.createCollection({
        title,
        subtitle,
        coverUrl,
        workIds: selectedWorkIds,
      });
      setCollections((prev) => [res.collection, ...prev]);
      setModalOpen(false);
      setTitle("");
      setSubtitle("");
      setSelectedWorkIds([]);
      navigate(`/collections/${res.collection.slug}`);
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1220px] px-5 py-12 sm:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E7DFD3] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
            Curated Editions
          </p>
          <h1 className="font-display mt-1 text-4xl font-medium text-[#231B15] sm:text-5xl">
            Anthologies
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#5E5046]">
            Thematic folios gathering poems, scripts, letters, and essays under one unifying light.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#8B5A3C] px-5 py-2.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#70452C]"
        >
          <Plus className="h-3.5 w-3.5" />
          Curate Anthology
        </button>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl border border-[#E7DFD3] bg-white/70" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {collections.map((col) => (
            <Link
              key={col.id}
              to={`/collections/${col.slug}`}
              className="group overflow-hidden rounded-2xl border border-[#E7DFD3] bg-white transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative h-48 overflow-hidden bg-[#F3EDE4]">
                <img
                  src={col.coverUrl}
                  alt={col.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2]/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#231B15]">
                  <BookOpen className="h-3 w-3 text-[#8B5A3C]" />
                  {col.worksCount || 0} works
                </span>
              </div>
              <div className="p-5">
                <h2 className="font-display text-2xl font-medium text-[#231B15] group-hover:text-[#8B5A3C]">
                  {col.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5E5046]">{col.subtitle}</p>
                <p className="mt-3 text-[11px] font-medium text-[#8C7D70]">
                  Curated by {col.curatorName}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#231B15]/45 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E7DFD3] bg-[#FAF7F2] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1 text-[#8C7D70] hover:bg-[#F3EDE4]"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="font-display text-3xl font-medium text-[#231B15]">New Anthology</h2>
            <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5E5046]">Title</label>
                <input
                  required
                  minLength={3}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Letters Before Winter"
                  className="w-full rounded-xl border border-[#E7DFD3] bg-white px-3.5 py-2 text-sm text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5E5046]">Subtitle</label>
                <input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="A quiet pairing of prose and twilight verse."
                  className="w-full rounded-xl border border-[#E7DFD3] bg-white px-3.5 py-2 text-sm text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#5E5046]">Cover Artwork</label>
                <div className="grid grid-cols-4 gap-2">
                  {CURATED_COVERS.map((c) => (
                    <button
                      key={c.url}
                      type="button"
                      onClick={() => setCoverUrl(c.url)}
                      className={`overflow-hidden rounded-lg border-2 ${
                        coverUrl === c.url ? "border-[#8B5A3C]" : "border-transparent"
                      }`}
                    >
                      <img src={c.url} alt={c.label} className="aspect-[4/3] w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#5E5046]">
                  Include Pieces
                </label>
                <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-xl border border-[#E7DFD3] bg-white p-2.5">
                  {availableWorks.map((w) => {
                    const checked = selectedWorkIds.includes(w.id);
                    return (
                      <label key={w.id} className="flex cursor-pointer items-center gap-2 text-xs text-[#231B15]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedWorkIds((prev) =>
                              checked ? prev.filter((id) => id !== w.id) : [...prev, w.id]
                            )
                          }
                        />
                        <span className="truncate font-medium">{w.title}</span>
                        <span className="text-[#8C7D70]">({w.genre})</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <button
                type="submit"
                disabled={creating}
                className="w-full rounded-full bg-[#8B5A3C] py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#70452C]"
              >
                {creating ? "Publishing Anthology…" : "Publish Anthology"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function CollectionDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [collection, setCollection] = useState<CollectionItem | null>(null);
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getCollection(slug)
      .then((res) => {
        setCollection(res.collection);
        setWorks(res.works);
      })
      .catch(() => setCollection(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="mx-auto max-w-[1220px] px-5 py-16 text-sm text-[#5E5046]">Loading anthology…</div>;
  }

  if (!collection) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-4xl text-[#231B15]">Anthology Not Found</h1>
        <Link
          to="/collections"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#8B5A3C] px-5 py-2 text-xs font-medium text-[#FAF7F2]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Anthologies
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1220px] px-5 py-12 sm:px-8">
      <Link to="/collections" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5046] hover:text-[#8B5A3C]">
        <ArrowLeft className="h-3.5 w-3.5" />
        All Anthologies
      </Link>

      <div className="mt-6 overflow-hidden rounded-3xl border border-[#E7DFD3] bg-white sm:grid sm:grid-cols-[1.1fr_1fr]">
        <img
          src={collection.coverUrl}
          alt={collection.title}
          className="h-64 w-full object-cover sm:h-full"
        />
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
            Curated Folio · {works.length} {works.length === 1 ? "piece" : "pieces"}
          </p>
          <h1 className="font-display mt-2 text-4xl font-medium text-[#231B15]">
            {collection.title}
          </h1>
          <p className="font-literary mt-3 text-base leading-relaxed text-[#5E5046]">
            {collection.subtitle}
          </p>
          <Link
            to={`/authors/${collection.curatorHandle}`}
            className="mt-5 inline-flex items-center gap-2.5 text-xs font-medium text-[#231B15] hover:text-[#8B5A3C]"
          >
            {collection.curatorAvatar && (
              <img
                src={collection.curatorAvatar}
                alt={collection.curatorName}
                className="h-7 w-7 rounded-full object-cover"
              />
            )}
            <span>Curated by {collection.curatorName}</span>
          </Link>
        </div>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {works.map((w) => (
          <WorkCard key={w.id} work={w} />
        ))}
      </div>
    </div>
  );
}

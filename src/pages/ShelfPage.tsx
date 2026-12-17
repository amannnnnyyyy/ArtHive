import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Edit3, Feather, Sparkles, Trash2 } from "lucide-react";
import { api } from "../api/client";
import { WorkCard } from "../components/WorkCard";
import { useAuth } from "../context/AuthContext";
import type { ShelfData } from "../types";

export function ShelfPage() {
  const { user, demoLogin, openAuthModal, setUser } = useAuth();
  const [shelf, setShelf] = useState<ShelfData | null>(null);
  const [tab, setTab] = useState<"saved" | "desk" | "following" | "profile">("saved");
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [discipline, setDiscipline] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [signatureNote, setSignatureNote] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (!user) {
      setShelf(null);
      return;
    }
    setLoading(true);
    api
      .getShelf()
      .then((res) => {
        setShelf(res);
        setName(res.user.name);
        setDiscipline(res.user.discipline);
        setLocation(res.user.location);
        setBio(res.user.bio);
        setSignatureNote(res.user.signatureNote);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?.id]);

  async function handleDeleteWork(id: string) {
    await api.deleteWork(id);
    setShelf((prev) =>
      prev ? { ...prev, myWorks: prev.myWorks.filter((w) => w.id !== id) } : prev
    );
  }

  async function handlePublishDraft(id: string) {
    const res = await api.updateWork(id, { status: "published" });
    setShelf((prev) =>
      prev
        ? {
            ...prev,
            myWorks: prev.myWorks.map((w) => (w.id === id ? res.work : w)),
          }
        : prev
    );
  }

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg("");
    const res = await api.updateProfile({
      name,
      discipline,
      location,
      bio,
      signatureNote,
    });
    setUser(res.user);
    setSavedMsg("Atelier profile updated.");
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
          Private Library
        </p>
        <h1 className="font-display mt-2 text-4xl font-medium text-[#231B15]">
          Your Reading Shelf &amp; Writing Desk
        </h1>
        <p className="mt-3 text-sm text-[#5E5046]">
          Sign in to collect favourite poems and essays, manage drafts, and customize your author atelier.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => demoLogin()}
            className="inline-flex items-center gap-2 rounded-full bg-[#8B5A3C] px-6 py-2.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#70452C]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Try Demo Author (Clara Vance)
          </button>
          <button
            type="button"
            onClick={() => openAuthModal("login")}
            className="rounded-full border border-[#E7DFD3] bg-white px-6 py-2.5 text-xs font-medium text-[#231B15]"
          >
            Sign In / Join
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1220px] px-5 py-12 sm:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E7DFD3] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8B5A3C]">
            Personal Shelf
          </p>
          <h1 className="font-display mt-1 text-4xl font-medium text-[#231B15]">
            {user.name}’s Library
          </h1>
        </div>
        <Link
          to="/studio"
          className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#8B5A3C] px-5 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#70452C]"
        >
          <Feather className="h-3.5 w-3.5" />
          New Manuscript
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { key: "saved", label: `Saved Works (${shelf?.bookmarks.length ?? 0})` },
          { key: "desk", label: `My Desk (${shelf?.myWorks.length ?? 0})` },
          { key: "following", label: `Following (${shelf?.following.length ?? 0})` },
          { key: "profile", label: "Atelier Settings" },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key as typeof tab)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              tab === item.key
                ? "bg-[#231B15] text-[#FAF7F2]"
                : "border border-[#E7DFD3] bg-white text-[#5E5046] hover:border-[#8B5A3C]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading || !shelf ? (
        <div className="mt-8 h-60 animate-pulse rounded-2xl border border-[#E7DFD3] bg-white/70" />
      ) : (
        <div className="mt-8">
          {tab === "saved" &&
            (shelf.bookmarks.length === 0 ? (
              <div className="rounded-2xl border border-[#E7DFD3] bg-white p-10 text-center">
                <Bookmark className="mx-auto h-6 w-6 text-[#8B5A3C]" />
                <p className="font-display mt-2 text-2xl text-[#231B15]">No saved works yet</p>
                <Link
                  to="/gallery"
                  className="mt-4 inline-block rounded-full bg-[#8B5A3C] px-5 py-2 text-xs font-medium text-[#FAF7F2]"
                >
                  Explore Gallery
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {shelf.bookmarks.map((w) => (
                  <WorkCard key={w.id} work={w} />
                ))}
              </div>
            ))}

          {tab === "desk" && (
            <div className="space-y-3">
              {shelf.myWorks.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E7DFD3] bg-white p-5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={w.coverUrl}
                      alt={w.title}
                      className="h-16 w-22 rounded-xl object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            w.status === "published"
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-[#F1E5DA] text-[#70452C]"
                          }`}
                        >
                          {w.status}
                        </span>
                        <span className="text-xs text-[#8C7D70]">{w.genre}</span>
                      </div>
                      <Link
                        to={w.status === "published" ? `/works/${w.slug}` : `/studio/${w.id}`}
                        className="font-display mt-1 block text-2xl font-medium text-[#231B15] hover:text-[#8B5A3C]"
                      >
                        {w.title}
                      </Link>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {w.status === "draft" && (
                      <button
                        type="button"
                        onClick={() => handlePublishDraft(w.id)}
                        className="rounded-full bg-[#8B5A3C] px-4 py-1.5 text-xs font-medium text-[#FAF7F2]"
                      >
                        Publish
                      </button>
                    )}
                    <Link
                      to={`/studio/${w.id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E7DFD3] bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-medium text-[#231B15] hover:border-[#8B5A3C]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteWork(w.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "following" &&
            (shelf.following.length === 0 ? (
              <p className="text-sm text-[#5E5046]">You are not following any authors yet.</p>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {shelf.following.map((a) => (
                  <Link
                    key={a.id}
                    to={`/authors/${a.handle}`}
                    className="flex items-center gap-4 rounded-2xl border border-[#E7DFD3] bg-white p-5 hover:border-[#8B5A3C]"
                  >
                    <img
                      src={a.avatarUrl}
                      alt={a.name}
                      className="h-14 w-14 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="font-display text-2xl font-medium text-[#231B15]">{a.name}</h3>
                      <p className="text-xs text-[#8B5A3C]">{a.discipline}</p>
                    </div>
                  </Link>
                ))}
              </div>
            ))}

          {tab === "profile" && (
            <form
              onSubmit={handleProfileSave}
              className="max-w-xl space-y-4 rounded-2xl border border-[#E7DFD3] bg-white p-6"
            >
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5E5046]">Display Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#231B15]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E5046]">Discipline</label>
                  <input
                    value={discipline}
                    onChange={(e) => setDiscipline(e.target.value)}
                    className="w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#231B15]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E5046]">City</label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#231B15]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5E5046]">Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#231B15]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5E5046]">
                  Studio Margin Note
                </label>
                <input
                  value={signatureNote}
                  onChange={(e) => setSignatureNote(e.target.value)}
                  className="w-full rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] px-3.5 py-2 text-sm text-[#231B15]"
                />
              </div>
              {savedMsg && <p className="text-xs font-medium text-emerald-700">{savedMsg}</p>}
              <button
                type="submit"
                className="rounded-full bg-[#8B5A3C] px-6 py-2.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#70452C]"
              >
                Save Atelier Profile
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

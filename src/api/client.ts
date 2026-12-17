import type {
  AuthorSummary,
  CollectionItem,
  CommentItem,
  Genre,
  MuseResponse,
  ShelfData,
  User,
  Work,
} from "../types";

const TOKEN_KEY = "arthive_token_v2";
const ACTOR_KEY = "arthive_actor_id_v2";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_KEY);
  }
}

function getActorId(): string {
  if (typeof window === "undefined") return "ssr-reader";
  let actor = window.localStorage.getItem(ACTOR_KEY);
  if (!actor) {
    actor = `reader-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(ACTOR_KEY, actor);
  }
  return actor;
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "X-Actor-Id": getActorId(),
    ...(init.headers as Record<string, string> | undefined),
  };
  if (init.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...init,
    credentials: "include",
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getMe: () => apiFetch<{ user: User | null }>("/api/v1/auth/me"),

  demoLogin: async () => {
    const res = await apiFetch<{ user: User; token: string }>("/api/v1/auth/demo", {
      method: "POST",
      body: JSON.stringify({}),
    });
    setStoredToken(res.token);
    return res.user;
  },

  login: async (email: string, password: string) => {
    const res = await apiFetch<{ user: User; token: string }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(res.token);
    return res.user;
  },

  signup: async (payload: { name: string; email: string; password: string; discipline?: string; location?: string }) => {
    const res = await apiFetch<{ user: User; token: string }>("/api/v1/auth/signup", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setStoredToken(res.token);
    return res.user;
  },

  logout: async () => {
    await apiFetch<{ ok: boolean }>("/api/v1/auth/logout", { method: "POST", body: JSON.stringify({}) }).catch(() => {});
    setStoredToken(null);
  },

  updateProfile: (payload: Partial<Pick<User, "name" | "discipline" | "location" | "bio" | "signatureNote" | "avatarUrl">>) =>
    apiFetch<{ user: User }>("/api/v1/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  listWorks: (params?: { genre?: string; q?: string; author?: string; tag?: string; featured?: boolean; sort?: string }) => {
    const sp = new URLSearchParams();
    if (params?.genre && params.genre !== "All") sp.set("genre", params.genre);
    if (params?.q) sp.set("q", params.q);
    if (params?.author) sp.set("author", params.author);
    if (params?.tag) sp.set("tag", params.tag);
    if (params?.featured) sp.set("featured", "1");
    if (params?.sort) sp.set("sort", params.sort);
    const qs = sp.toString();
    return apiFetch<{ works: Work[] }>(`/api/v1/works${qs ? `?${qs}` : ""}`);
  },

  getWork: (slugOrId: string) =>
    apiFetch<{ work: Work; comments: CommentItem[]; relatedWorks: Work[] }>(
      `/api/v1/works/${encodeURIComponent(slugOrId)}`
    ),

  createWork: (payload: {
    title: string;
    subtitle?: string;
    genre: Genre;
    medium?: string;
    excerpt?: string;
    content: string;
    coverUrl: string;
    tags: string[];
    status: "published" | "draft";
  }) =>
    apiFetch<{ work: Work }>("/api/v1/works", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateWork: (
    id: string,
    payload: Partial<{
      title: string;
      subtitle: string;
      genre: Genre;
      medium: string;
      excerpt: string;
      content: string;
      coverUrl: string;
      tags: string[];
      status: "published" | "draft";
    }>
  ) =>
    apiFetch<{ work: Work }>(`/api/v1/works/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteWork: (id: string) =>
    apiFetch<{ deleted: boolean }>(`/api/v1/works/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  applaudWork: (id: string, delta = 1) =>
    apiFetch<{ applauseCount: number; actorClaps: number }>(`/api/v1/works/${encodeURIComponent(id)}/applause`, {
      method: "POST",
      body: JSON.stringify({ delta }),
    }),

  toggleBookmark: (id: string) =>
    apiFetch<{ bookmarked: boolean }>(`/api/v1/works/${encodeURIComponent(id)}/bookmark`, {
      method: "POST",
      body: JSON.stringify({}),
    }),

  addComment: (workId: string, body: string, quoteExcerpt = "") =>
    apiFetch<{ comment: CommentItem }>(`/api/v1/works/${encodeURIComponent(workId)}/comments`, {
      method: "POST",
      body: JSON.stringify({ body, quoteExcerpt }),
    }),

  deleteComment: (commentId: string) =>
    apiFetch<{ deleted: boolean }>(`/api/v1/comments/${encodeURIComponent(commentId)}`, {
      method: "DELETE",
    }),

  listAuthors: () => apiFetch<{ authors: AuthorSummary[] }>("/api/v1/authors"),

  getAuthor: (handle: string) =>
    apiFetch<{ author: AuthorSummary; works: Work[] }>(`/api/v1/authors/${encodeURIComponent(handle)}`),

  toggleFollow: (authorId: string) =>
    apiFetch<{ following: boolean; followersCount: number }>(`/api/v1/authors/${encodeURIComponent(authorId)}/follow`, {
      method: "POST",
      body: JSON.stringify({}),
    }),

  listCollections: () => apiFetch<{ collections: CollectionItem[] }>("/api/v1/collections"),

  getCollection: (slug: string) =>
    apiFetch<{ collection: CollectionItem; works: Work[] }>(`/api/v1/collections/${encodeURIComponent(slug)}`),

  createCollection: (payload: { title: string; subtitle: string; coverUrl: string; workIds: string[] }) =>
    apiFetch<{ collection: CollectionItem }>("/api/v1/collections", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  addWorkToCollection: (collectionId: string, workId: string) =>
    apiFetch<{ added: boolean }>(`/api/v1/collections/${encodeURIComponent(collectionId)}/works`, {
      method: "POST",
      body: JSON.stringify({ workId }),
    }),

  getShelf: () => apiFetch<ShelfData>("/api/v1/me/shelf"),

  askEditorialMuse: (payload: { title: string; genre: Genre; content: string; mode: string; prompt?: string }) =>
    apiFetch<MuseResponse>("/api/v1/ai/muse", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

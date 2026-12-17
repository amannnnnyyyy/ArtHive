import { describe, expect, it } from "vitest";
import {
  estimateReadingMinutes,
  parsePlayScript,
  parsePoetryStanzas,
  parseProseBlocks,
} from "../utils/literary";
import worker from "../../worker/worker.js";

function createMockD1() {
  const state = {
    users: [
      {
        id: "usr-clara",
        handle: "clara-vance",
        name: "Clara Vance",
        email: "demo@arthive.art",
        password_hash: "82e3951cba709828165bb60d4a185b923eb69eb0847d815ac4f767229dc2e6f9",
        salt: "29e99f74160064600a7a6fa580da3aa8",
        discipline: "Poet & Visual Diarist",
        location: "Marseille",
        bio: "Writing salt-worn lyric poetry.",
        avatar_url: "/art/author-clara.jpg",
        signature_note: "Words connect us",
        created_at: "2026-10-12T09:00:00.000Z",
      },
      {
        id: "usr-mateo",
        handle: "mateo-solis",
        name: "Mateo Solis",
        email: "mateo@arthive.art",
        password_hash: "cf56713b42724754390edd4c7006b6b0c5d9ba196f39f6ca141a25e7780e89bc",
        salt: "e21b867a0441959f58f0f743e12fe8c6",
        discipline: "Playwright",
        location: "Lisbon",
        bio: "Chamber dramatist.",
        avatar_url: "/art/author-mateo.svg",
        signature_note: "Listen to the pause",
        created_at: "2026-10-15T11:30:00.000Z",
      },
    ],
    sessions: [] as Array<{ token: string; user_id: string; expires_at: string; created_at: string }>,
    works: [
      {
        id: "wrk-coastal",
        slug: "coastal-memory",
        author_id: "usr-clara",
        title: "Coastal Memory",
        subtitle: "Lyric sequence",
        genre: "Poetry",
        medium: "Verse",
        excerpt: "White chalk holds the heat of noon.",
        content: "White chalk holds the heat of noon\nlong after boats return.\n\nPress your palm to cliff stone.",
        cover_url: "/art/cover-coastal-memory.jpg",
        tags_json: '["poetry","coast"]',
        read_minutes: 2,
        status: "published",
        featured: 1,
        applause_count: 10,
        views_count: 50,
        created_at: "2026-11-04T09:15:00.000Z",
        updated_at: "2026-11-04T09:15:00.000Z",
      },
    ],
    applause: [] as Array<{ work_id: string; actor_key: string; count: number; updated_at: string }>,
    bookmarks: [] as Array<{ user_id: string; work_id: string; created_at: string }>,
    follows: [] as Array<{ follower_id: string; author_id: string; created_at: string }>,
    comments: [] as Array<{ id: string; work_id: string; user_id: string; quote_excerpt: string; body: string; created_at: string }>,
    collections: [] as Array<{ id: string; slug: string; title: string; subtitle: string; curator_id: string; cover_url: string; created_at: string }>,
    collection_works: [] as Array<{ collection_id: string; work_id: string; position: number }>,
  };

  function runSql(sql: string, args: unknown[]) {
    const q = sql.replace(/\s+/g, " ").trim();

    if (q.startsWith("SELECT COUNT(*) AS count FROM works")) {
      return { results: [{ count: state.works.filter((w) => w.status === "published").length }] };
    }
    if (q.startsWith("SELECT COUNT(*) AS count FROM users")) {
      return { results: [{ count: state.users.length }] };
    }
    if (q.startsWith("SELECT u.* FROM sessions s JOIN users u")) {
      const [token, nowIso] = args as [string, string];
      const sess = state.sessions.find((s) => s.token === token && s.expires_at > nowIso);
      const user = sess ? state.users.find((u) => u.id === sess.user_id) : null;
      return { results: user ? [user] : [] };
    }
    if (q.startsWith("INSERT INTO sessions")) {
      const [token, user_id, expires_at, created_at] = args as [string, string, string, string];
      state.sessions.push({ token, user_id, expires_at, created_at });
      return { results: [] };
    }
    if (q.startsWith("SELECT * FROM users WHERE email = 'demo@arthive.art'")) {
      const u = state.users.find((x) => x.email === "demo@arthive.art");
      return { results: u ? [u] : [] };
    }
    if (q.startsWith("SELECT * FROM users WHERE email = ?")) {
      const u = state.users.find((x) => x.email === args[0]);
      return { results: u ? [u] : [] };
    }
    if (q.startsWith("SELECT id FROM users WHERE email = ?")) {
      const u = state.users.find((x) => x.email === args[0]);
      return { results: u ? [{ id: u.id }] : [] };
    }
    if (q.startsWith("SELECT id FROM users WHERE handle = ?")) {
      const u = state.users.find((x) => x.handle === args[0]);
      return { results: u ? [{ id: u.id }] : [] };
    }
    if (q.startsWith("SELECT id FROM users WHERE id = ? OR handle = ?")) {
      const u = state.users.find((x) => x.id === args[0] || x.handle === args[1]);
      return { results: u ? [{ id: u.id }] : [] };
    }
    if (q.startsWith("INSERT INTO users")) {
      const [id, handle, name, email, password_hash, salt, discipline, location, bio, avatar_url, signature_note, created_at] =
        args as string[];
      state.users.push({ id, handle, name, email, password_hash, salt, discipline, location, bio, avatar_url, signature_note, created_at });
      return { results: [] };
    }
    if (q.startsWith("SELECT * FROM users WHERE id = ?")) {
      const u = state.users.find((x) => x.id === args[0]);
      return { results: u ? [u] : [] };
    }
    if (q.startsWith("SELECT id FROM works WHERE slug = ?")) {
      const w = state.works.find((x) => x.slug === args[0]);
      return { results: w ? [{ id: w.id }] : [] };
    }
    if (q.startsWith("SELECT w.*, u.name AS author_name")) {
      if (q.includes("WHERE w.id = ? LIMIT 1")) {
        const w = state.works.find((x) => x.id === args[0]);
        if (!w) return { results: [] };
        const u = state.users.find((usr) => usr.id === w.author_id)!;
        return {
          results: [{ ...w, author_name: u.name, author_handle: u.handle, author_avatar: u.avatar_url, author_discipline: u.discipline, comments_count: 0 }],
        };
      }
      if (q.includes("WHERE w.slug = ? OR w.id = ?")) {
        const w = state.works.find((x) => x.slug === args[0] || x.id === args[1]);
        if (!w) return { results: [] };
        const u = state.users.find((usr) => usr.id === w.author_id)!;
        return {
          results: [{ ...w, author_name: u.name, author_handle: u.handle, author_avatar: u.avatar_url, author_discipline: u.discipline, author_bio: u.bio, author_location: u.location, comments_count: 0 }],
        };
      }
      const list = state.works
        .filter((w) => w.status === "published")
        .map((w) => {
          const u = state.users.find((usr) => usr.id === w.author_id)!;
          return {
            ...w,
            author_name: u.name,
            author_handle: u.handle,
            author_avatar: u.avatar_url,
            author_discipline: u.discipline,
            comments_count: state.comments.filter((c) => c.work_id === w.id).length,
          };
        });
      return { results: list };
    }
    if (q.startsWith("INSERT INTO works")) {
      const [id, slug, author_id, title, subtitle, genre, medium, excerpt, content, cover_url, tags_json, read_minutes, status, created_at, updated_at] = args as [
        string, string, string, string, string, string, string, string, string, string, string, number, string, string, string
      ];
      state.works.push({
        id, slug, author_id, title, subtitle, genre, medium, excerpt, content, cover_url, tags_json, read_minutes, status,
        featured: 0, applause_count: 0, views_count: 1, created_at, updated_at,
      });
      return { results: [] };
    }
    if (q.startsWith("SELECT * FROM works WHERE id = ? OR slug = ?")) {
      const w = state.works.find((x) => x.id === args[0] || x.slug === args[1]);
      return { results: w ? [w] : [] };
    }
    if (q.startsWith("UPDATE works SET title = ?")) {
      const [title, subtitle, genre, medium, excerpt, content, cover_url, tags_json, read_minutes, status, updated_at, id] = args as [
        string, string, string, string, string, string, string, string, number, string, string, string
      ];
      const w = state.works.find((x) => x.id === id);
      if (w) Object.assign(w, { title, subtitle, genre, medium, excerpt, content, cover_url, tags_json, read_minutes, status, updated_at });
      return { results: [] };
    }
    if (q.startsWith("DELETE FROM works WHERE id = ?")) {
      state.works = state.works.filter((x) => x.id !== args[0]);
      return { results: [] };
    }
    if (q.startsWith("SELECT work_id FROM applause WHERE actor_key = ?")) {
      return { results: state.applause.filter((x) => x.actor_key === args[0]).map((x) => ({ work_id: x.work_id })) };
    }
    if (q.startsWith("SELECT 1 FROM applause WHERE work_id = ? AND actor_key = ?")) {
      const a = state.applause.find((x) => x.work_id === args[0] && x.actor_key === args[1]);
      return { results: a ? [{ 1: 1 }] : [] };
    }
    if (q.startsWith("SELECT count FROM applause WHERE work_id = ?")) {
      const a = state.applause.find((x) => x.work_id === args[0] && x.actor_key === args[1]);
      return { results: a ? [{ count: a.count }] : [] };
    }
    if (q.startsWith("DELETE FROM applause WHERE work_id = ? AND actor_key = ?")) {
      state.applause = state.applause.filter((x) => !(x.work_id === args[0] && x.actor_key === args[1]));
      return { results: [] };
    }
    if (q.startsWith("INSERT INTO applause")) {
      const [work_id, actor_key, updated_at] = args as [string, string, string];
      const existing = state.applause.find((x) => x.work_id === work_id && x.actor_key === actor_key);
      if (existing) {
        existing.count = 1;
        existing.updated_at = updated_at;
      } else {
        state.applause.push({ work_id, actor_key, count: 1, updated_at });
      }
      return { results: [] };
    }
    if (q.startsWith("UPDATE works SET applause_count = applause_count + 1 WHERE id = ?")) {
      const w = state.works.find((x) => x.id === args[0]);
      if (w) w.applause_count += 1;
      return { results: [] };
    }
    if (q.startsWith("UPDATE works SET applause_count = MAX(0, applause_count - 1) WHERE id = ?")) {
      const w = state.works.find((x) => x.id === args[0]);
      if (w) w.applause_count = Math.max(0, w.applause_count - 1);
      return { results: [] };
    }
    if (q.startsWith("SELECT applause_count FROM works WHERE id = ?")) {
      const w = state.works.find((x) => x.id === args[0]);
      return { results: w ? [{ applause_count: w.applause_count }] : [] };
    }
    if (q.startsWith("SELECT work_id FROM bookmarks WHERE user_id = ?")) {
      return { results: state.bookmarks.filter((x) => x.user_id === args[0]).map((x) => ({ work_id: x.work_id })) };
    }
    if (q.startsWith("SELECT 1 FROM bookmarks WHERE user_id = ? AND work_id = ?")) {
      const bm = state.bookmarks.find((x) => x.user_id === args[0] && x.work_id === args[1]);
      return { results: bm ? [{ 1: 1 }] : [] };
    }
    if (q.startsWith("INSERT INTO bookmarks")) {
      state.bookmarks.push({ user_id: String(args[0]), work_id: String(args[1]), created_at: String(args[2]) });
      return { results: [] };
    }
    if (q.startsWith("DELETE FROM bookmarks")) {
      state.bookmarks = state.bookmarks.filter((x) => !(x.user_id === args[0] && x.work_id === args[1]));
      return { results: [] };
    }
    if (q.startsWith("SELECT 1 FROM follows WHERE follower_id = ? AND author_id = ?")) {
      const f = state.follows.find((x) => x.follower_id === args[0] && x.author_id === args[1]);
      return { results: f ? [{ 1: 1 }] : [] };
    }
    if (q.startsWith("INSERT INTO follows")) {
      state.follows.push({ follower_id: String(args[0]), author_id: String(args[1]), created_at: String(args[2]) });
      return { results: [] };
    }
    if (q.startsWith("DELETE FROM follows")) {
      state.follows = state.follows.filter((x) => !(x.follower_id === args[0] && x.author_id === args[1]));
      return { results: [] };
    }
    if (q.startsWith("SELECT COUNT(*) AS count FROM follows")) {
      return { results: [{ count: state.follows.filter((x) => x.author_id === args[0]).length }] };
    }
    if (q.startsWith("INSERT INTO comments")) {
      const [id, work_id, user_id, quote_excerpt, body, created_at] = args as string[];
      state.comments.push({ id, work_id, user_id, quote_excerpt, body, created_at });
      return { results: [] };
    }
    if (q.startsWith("SELECT * FROM comments WHERE id = ?")) {
      const c = state.comments.find((x) => x.id === args[0]);
      return { results: c ? [c] : [] };
    }
    if (q.startsWith("DELETE FROM comments WHERE id = ?")) {
      state.comments = state.comments.filter((x) => x.id !== args[0]);
      return { results: [] };
    }
    return { results: [] };
  }

  return {
    prepare(sql: string) {
      let bound: unknown[] = [];
      return {
        bind(...args: unknown[]) {
          bound = args;
          return this;
        },
        async first() {
          return runSql(sql, bound).results[0] ?? null;
        },
        async all() {
          return runSql(sql, bound);
        },
        async run() {
          runSql(sql, bound);
          return { success: true, meta: {} };
        },
      };
    },
  };
}

describe("literary utilities", () => {
  it("parses poetry stanzas with Roman numeral headings", () => {
    const stanzas = parsePoetryStanzas("I. Morning\nLine one\nLine two\n\nSecond stanza line");
    expect(stanzas).toHaveLength(2);
    expect(stanzas[0].heading).toBe("I. Morning");
    expect(stanzas[0].lines).toEqual(["Line one", "Line two"]);
    expect(stanzas[1].lines).toEqual(["Second stanza line"]);
  });

  it("parses play script dialogue cues and stage directions", () => {
    const blocks = parsePlayScript("[A quiet room.]\n\nTOMAS: [softly] Did you stay for notes?\n\nELENA: Every word.");
    expect(blocks).toEqual([
      { kind: "direction", text: "A quiet room." },
      { kind: "dialogue", speaker: "TOMAS", direction: "softly", speech: "Did you stay for notes?" },
      { kind: "dialogue", speaker: "ELENA", direction: undefined, speech: "Every word." },
    ]);
  });

  it("parses prose blockquotes and estimates reading time", () => {
    const blocks = parseProseBlocks('Opening paragraph.\n\n> "Stillness carries the scene."');
    expect(blocks).toEqual([
      { kind: "paragraph", text: "Opening paragraph." },
      { kind: "quote", text: "Stillness carries the scene." },
    ]);
    expect(estimateReadingMinutes("word ".repeat(360))).toBe(2);
  });
});

describe("ArtHive worker API", () => {
  it("serves health, works list, demo auth, CRUD works, applause cap, and Editorial Muse", async () => {
    const env = {
      DB: createMockD1(),
      AI: {
        async run() {
          return {
            response: JSON.stringify({
              summary: "Strong coastal imagery with steady pacing.",
              strengths: ["Concrete sensory nouns in stanza one"],
              suggestions: ["Tighten the transition before the closing line"],
              titleIdeas: ["Salt & Stone", "Chalk Harbor"],
            }),
          };
        },
      },
    };

    const health = await worker.fetch(new Request("https://arthive.test/api/v1/health"), env);
    expect(health.status).toBe(200);
    const healthJson = await health.json();
    expect(healthJson).toEqual({ ok: true, service: "arthive", worksCount: 1, authorsCount: 2 });

    // Demo login
    const demoRes = await worker.fetch(
      new Request("https://arthive.test/api/v1/auth/demo", { method: "POST", body: "{}" }),
      env
    );
    expect(demoRes.status).toBe(200);
    const { token, user } = await demoRes.json();
    expect(user.handle).toBe("clara-vance");

    // Create new work
    const createRes = await worker.fetch(
      new Request("https://arthive.test/api/v1/works", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Harbor Rain",
          genre: "Poetry",
          content: "Rain settles along the pier in small silver circles until dawn arrives.",
          coverUrl: "/art/cover-rain-letters.jpg",
          tags: ["rain", "harbor"],
          status: "published",
        }),
      }),
      env
    );
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.work.slug).toBe("harbor-rain");

    // Unauthorized edit by another user check -> unauth fails 401
    const unauthPatch = await worker.fetch(
      new Request(`https://arthive.test/api/v1/works/${created.work.id}`, {
        method: "PATCH",
        body: JSON.stringify({ title: "Hijacked" }),
      }),
      env
    );
    expect(unauthPatch.status).toBe(401);

    // Like toggle ON -> GET liked: true -> Like toggle OFF
    const likeOnRes = await worker.fetch(
      new Request(`https://arthive.test/api/v1/works/${created.work.id}/applause`, {
        method: "POST",
        headers: { "X-Actor-Id": "reader-123", "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
      env
    );
    expect(await likeOnRes.json()).toEqual({ liked: true, applauseCount: 1 });

    const getLiked = await worker.fetch(
      new Request(`https://arthive.test/api/v1/works/${created.work.slug}`, {
        headers: { "X-Actor-Id": "reader-123" },
      }),
      env
    );
    expect((await getLiked.json()).work.liked).toBe(true);

    const likeOffRes = await worker.fetch(
      new Request(`https://arthive.test/api/v1/works/${created.work.id}/applause`, {
        method: "POST",
        headers: { "X-Actor-Id": "reader-123", "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }),
      env
    );
    expect(await likeOffRes.json()).toEqual({ liked: false, applauseCount: 0 });

    // Bookmark toggle ON -> OFF
    const bmOn = await worker.fetch(
      new Request(`https://arthive.test/api/v1/works/${created.work.id}/bookmark`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }),
      env
    );
    expect(await bmOn.json()).toEqual({ bookmarked: true });
    const bmOff = await worker.fetch(
      new Request(`https://arthive.test/api/v1/works/${created.work.id}/bookmark`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }),
      env
    );
    expect(await bmOff.json()).toEqual({ bookmarked: false });

    // Comment post + delete
    const cmtRes = await worker.fetch(
      new Request(`https://arthive.test/api/v1/works/${created.work.id}/comments`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ body: "Quiet cadence here.", quoteExcerpt: "Rain settles along the pier" }),
      }),
      env
    );
    expect(cmtRes.status).toBe(201);
    const cmtId = (await cmtRes.json()).comment.id;
    const cmtDelRes = await worker.fetch(
      new Request(`https://arthive.test/api/v1/comments/${cmtId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }),
      env
    );
    expect(cmtDelRes.status).toBe(200);

    // Follow toggle ON -> OFF
    const followOn = await worker.fetch(
      new Request("https://arthive.test/api/v1/authors/usr-mateo/follow", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }),
      env
    );
    expect(await followOn.json()).toEqual({ following: true, followersCount: 1 });
    const followOff = await worker.fetch(
      new Request("https://arthive.test/api/v1/authors/usr-mateo/follow", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }),
      env
    );
    expect(await followOff.json()).toEqual({ following: false, followersCount: 0 });

    // Editorial Muse via env.AI
    const museRes = await worker.fetch(
      new Request("https://arthive.test/api/v1/ai/muse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Harbor Rain",
          genre: "Poetry",
          mode: "titles",
          content: "Rain settles along the pier in small silver circles until dawn arrives.",
        }),
      }),
      env
    );
    expect(museRes.status).toBe(200);
    const museJson = await museRes.json();
    expect(museJson.titleIdeas).toContain("Salt & Stone");
    expect(museJson.model).toBe("@cf/meta/llama-3.3-70b-instruct-fp8-fast");

    // Delete created work cleanly
    const delRes = await worker.fetch(
      new Request(`https://arthive.test/api/v1/works/${created.work.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }),
      env
    );
    expect(delRes.status).toBe(200);
  });
});

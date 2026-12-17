const ALLOWED_GENRES = ["Poetry", "Short Fiction", "Play", "Essay", "Visual Art"];
const DEFAULT_COVERS = [
  "/art/cover-coastal-memory.jpg",
  "/art/cover-quiet-presence.jpg",
  "/art/cover-shifting-light.jpg",
  "/art/cover-amber-stage.jpg",
  "/art/cover-rain-letters.jpg",
  "/art/cover-ceramic-dusk.jpg",
  "/art/cover-midnight-tram.jpg",
  "/art/cover-botanical-study.jpg",
];
const MAX_COVER_DATA_BYTES = 600 * 1024;
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14;
const AI_MODELS = [
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
];

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization,X-Actor-Id",
    "Access-Control-Allow-Credentials": "true",
    Vary: "Origin",
  };
}

function json(data, status = 200, request = null, extraHeaders = {}) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    ...(request ? corsHeaders(request) : {}),
    ...extraHeaders,
  };
  return new Response(JSON.stringify(data), { status, headers });
}

function errJson(message, status = 400, request = null) {
  return json({ error: message }, status, request);
}

async function readJsonBody(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}

function randomId(prefix) {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${prefix}-${hex}`;
}

function randomHex(byteLen = 16) {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function pbkdf2Hash(password, saltHex) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(saltHex), iterations: 100000, hash: "SHA-256" },
    key,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeHexEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function sanitizeCoverUrl(url) {
  const raw = String(url || "").trim();
  if (!raw) return DEFAULT_COVERS[0];
  if (raw.startsWith("/art/") && !raw.includes("..")) return raw;
  if (raw.startsWith("data:image/") && raw.length <= MAX_COVER_DATA_BYTES) return raw;
  if (raw.startsWith("https://") && raw.length <= 512) return raw;
  return DEFAULT_COVERS[0];
}

function computeReadMinutes(content) {
  const words = String(content || "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

function deriveExcerpt(content, provided) {
  const cleanProvided = String(provided || "").trim();
  if (cleanProvided) return cleanProvided.slice(0, 260);
  const lines = String(content || "")
    .split(/\n+/)
    .map((l) => l.replace(/^>\s*/, "").trim())
    .filter((l) => l && !/^[IVXLCDM]+\./.test(l) && !/^\[.*\]$/.test(l));
  const joined = lines.slice(0, 2).join(" ");
  return joined.slice(0, 200) || "A new piece from the ArtHive salon.";
}

function normalizeTags(tags) {
  const arr = Array.isArray(tags)
    ? tags
    : String(tags || "")
        .split(",")
        .map((t) => t.trim());
  const clean = [];
  for (const t of arr) {
    const slug = slugify(t);
    if (slug && !clean.includes(slug)) clean.push(slug);
    if (clean.length >= 6) break;
  }
  return clean;
}

function parseSessionToken(request) {
  const auth = request.headers.get("Authorization") || "";
  if (auth.startsWith("Bearer ")) {
    const token = auth.slice(7).trim();
    if (token) return token;
  }
  const cookieHeader = request.headers.get("Cookie") || "";
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === "arthive_session") {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
}

function sessionCookieHeader(token, maxAgeSeconds) {
  return `arthive_session=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=${maxAgeSeconds}`;
}

function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    handle: u.handle,
    name: u.name,
    email: u.email,
    discipline: u.discipline,
    location: u.location,
    bio: u.bio,
    avatarUrl: u.avatar_url,
    signatureNote: u.signature_note,
    createdAt: u.created_at,
  };
}

function serializeWork(row, includeContent = false) {
  let tags = [];
  try {
    tags = JSON.parse(row.tags_json || "[]");
  } catch {
    tags = [];
  }
  const out = {
    id: row.id,
    slug: row.slug,
    authorId: row.author_id,
    authorName: row.author_name || "Salon Writer",
    authorHandle: row.author_handle || "",
    authorAvatar: row.author_avatar || "/art/author-clara.jpg",
    authorDiscipline: row.author_discipline || "",
    title: row.title,
    subtitle: row.subtitle,
    genre: row.genre,
    medium: row.medium,
    excerpt: row.excerpt,
    coverUrl: row.cover_url,
    tags,
    readMinutes: Number(row.read_minutes || 2),
    status: row.status,
    featured: Boolean(row.featured),
    applauseCount: Number(row.applause_count || 0),
    viewsCount: Number(row.views_count || 0),
    commentsCount: Number(row.comments_count || 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (includeContent) {
    out.content = row.content;
  }
  return out;
}

function actorKeyFromRequest(request, session) {
  if (session) return session.user.id;
  const guestActor = String(request.headers.get("X-Actor-Id") || "guest-reader").slice(0, 64);
  return `anon:${guestActor}`;
}

async function getSessionUser(request, env) {
  const token = parseSessionToken(request);
  if (!token) return null;
  const nowIso = new Date().toISOString();
  const row = await env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ? LIMIT 1`
  )
    .bind(token, nowIso)
    .first();
  return row ? { user: row, token } : null;
}

async function issueSession(env, userId) {
  const token = randomHex(24);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL_MS);
  await env.DB.prepare(`INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)`)
    .bind(token, userId, expires.toISOString(), now.toISOString())
    .run();
  return token;
}

async function uniqueWorkSlug(env, title) {
  const base = slugify(title) || `piece-${Date.now().toString(36)}`;
  const existing = await env.DB.prepare(`SELECT id FROM works WHERE slug = ? LIMIT 1`).bind(base).first();
  if (!existing) return base;
  return `${base}-${randomHex(2)}`;
}

async function uniqueHandle(env, name) {
  const base = slugify(name) || `writer-${randomHex(2)}`;
  const existing = await env.DB.prepare(`SELECT id FROM users WHERE handle = ? LIMIT 1`).bind(base).first();
  if (!existing) return base;
  return `${base}-${randomHex(2)}`;
}

function parseAiJson(rawText) {
  if (!rawText || typeof rawText !== "string") return null;
  const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : rawText;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    return null;
  }
}

function deterministicMuseFallback({ title, genre, content, mode }) {
  const words = String(content || "").trim().split(/\s+/).filter(Boolean);
  const lines = String(content || "").split("\n").filter((l) => l.trim());
  const firstLine = (lines[0] || "").slice(0, 72);
  if (mode === "titles") {
    return {
      summary: `Grounded review of "${title || "Untitled"}" (${genre}, ${words.length} words).`,
      strengths: [
        firstLine ? `Opening line sets immediate tonal footing: "${firstLine}"` : "Clear voice across the opening lines.",
      ],
      suggestions: [
        "Consider a concrete image from your middle stanza or scene as the title anchor.",
        "Test shorter rhythmic two- or three-word pairings against a longer lyrical phrase.",
      ],
      titleIdeas: [
        `${title || "Notes"} Before Dusk`,
        `Between Ink and Light`,
        `What the Room Remembered`,
      ],
      model: "deterministic-craft-fallback",
    };
  }
  return {
    summary: `Craft read of your ${genre.toLowerCase()} draft (${words.length} words across ${lines.length} lines).`,
    strengths: [
      firstLine
        ? `Strong sensory anchor in the opening beat: "${firstLine}${lines[0].length > 72 ? "…" : ""}"`
        : "Consistent register and focused pacing.",
    ],
    suggestions: [
      genre === "Play"
        ? "Let stage directions imply physical subtext rather than restating what the dialogue already reveals."
        : "Read the final two lines aloud and trim any redundant qualifier before the concluding image.",
      "Preserve white space around your tonal turning point so the reader hears the pause.",
    ],
    titleIdeas: [],
    model: "deterministic-craft-fallback",
  };
}

async function handleAiMuse(request, env) {
  const body = await readJsonBody(request);
  if (!body) return errJson("Invalid JSON payload", 400, request);
  const title = String(body.title || "").trim().slice(0, 140);
  const genre = ALLOWED_GENRES.includes(body.genre) ? body.genre : "Poetry";
  const content = String(body.content || "").trim().slice(0, 6500);
  const mode = ["critique", "titles", "polish", "custom"].includes(body.mode) ? body.mode : "critique";
  const customPrompt = String(body.prompt || "").trim().slice(0, 300);

  if (content.length < 18) {
    return errJson("Write at least a few lines in the studio before asking the Editorial Muse.", 400, request);
  }

  const modeDirectives = {
    critique: "Give thoughtful editorial craft critique focusing on rhythm, sensory imagery, emotional restraint, and pacing.",
    titles: "Propose 4 resonant literary title alternatives grounded directly in the imagery of this piece, plus brief craft feedback.",
    polish: "Identify places to tighten prose or line breaks without erasing the author's voice.",
    custom: customPrompt || "Provide concise, actionable literary editorial guidance on this draft.",
  };

  const systemPrompt = `You are a warm, discerning literary editor at ArtHive, a salon for poetry, plays, short fiction, and visual essays.
Never flatter blindly, never rewrite the whole piece into generic AI prose, and ground every observation in the author's exact words below.
Respond strictly as valid JSON with this exact shape:
{"summary":"1-2 sentences","strengths":["point 1","point 2"],"suggestions":["specific actionable edit 1","specific actionable edit 2"],"titleIdeas":["optional title 1","optional title 2"]}`;

  const userPrompt = `Genre: ${genre}
Title: ${title || "(Untitled draft)"}
Task: ${modeDirectives[mode]}
${customPrompt && mode !== "custom" ? `Author note: ${customPrompt}\n` : ""}
Draft:
"""
${content}
"""`;

  if (env.AI && typeof env.AI.run === "function") {
    for (const model of AI_MODELS) {
      try {
        const aiRes = await env.AI.run(model, {
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          max_tokens: 550,
          temperature: 0.45,
        });
        const text =
          aiRes?.response ||
          aiRes?.choices?.[0]?.message?.content ||
          (typeof aiRes === "string" ? aiRes : "");
        const parsed = parseAiJson(text);
        if (parsed && typeof parsed.summary === "string") {
          return json(
            {
              summary: parsed.summary,
              strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 4) : [],
              suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 4) : [],
              titleIdeas: Array.isArray(parsed.titleIdeas) ? parsed.titleIdeas.slice(0, 5) : [],
              model,
            },
            200,
            request
          );
        }
      } catch {
        // Try secondary model
      }
    }
  }

  return json(deterministicMuseFallback({ title, genre, content, mode }), 200, request);
}

async function handleApi(request, env, url) {
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }

  if (path === "/api/v1/health" && method === "GET") {
    const worksRow = await env.DB.prepare(`SELECT COUNT(*) AS count FROM works WHERE status = 'published'`).first();
    const authorsRow = await env.DB.prepare(`SELECT COUNT(*) AS count FROM users`).first();
    return json(
      {
        ok: true,
        service: "arthive",
        worksCount: Number(worksRow?.count || 0),
        authorsCount: Number(authorsRow?.count || 0),
      },
      200,
      request
    );
  }

  // Auth routes
  if (path === "/api/v1/auth/signup" && method === "POST") {
    const body = await readJsonBody(request);
    if (!body) return errJson("Invalid JSON body", 400, request);
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const discipline = String(body.discipline || "Writer & Poet").trim().slice(0, 60);
    const location = String(body.location || "").trim().slice(0, 60);
    const bio = String(body.bio || "").trim().slice(0, 320);

    if (name.length < 2) return errJson("Name must be at least 2 characters.", 400, request);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return errJson("Enter a valid email address.", 400, request);
    if (password.length < 6) return errJson("Password must be at least 6 characters.", 400, request);

    const existing = await env.DB.prepare(`SELECT id FROM users WHERE email = ? LIMIT 1`).bind(email).first();
    if (existing) return errJson("An account with this email already exists.", 409, request);

    const userId = randomId("usr");
    const handle = await uniqueHandle(env, name);
    const salt = randomHex(16);
    const passwordHash = await pbkdf2Hash(password, salt);
    const createdAt = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO users (id, handle, name, email, password_hash, salt, discipline, location, bio, avatar_url, signature_note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        userId,
        handle,
        name,
        email,
        passwordHash,
        salt,
        discipline || "Writer & Poet",
        location,
        bio || "Writing new pieces in the ArtHive salon.",
        "/art/author-mateo.svg",
        "Words connect us",
        createdAt
      )
      .run();

    const token = await issueSession(env, userId);
    const userRow = await env.DB.prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`).bind(userId).first();
    return json(
      { user: publicUser(userRow), token },
      201,
      request,
      { "Set-Cookie": sessionCookieHeader(token, Math.floor(SESSION_TTL_MS / 1000)) }
    );
  }

  if (path === "/api/v1/auth/login" && method === "POST") {
    const body = await readJsonBody(request);
    if (!body) return errJson("Invalid JSON body", 400, request);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const userRow = await env.DB.prepare(`SELECT * FROM users WHERE email = ? LIMIT 1`).bind(email).first();
    if (!userRow) return errJson("Invalid email or password.", 401, request);
    const derived = await pbkdf2Hash(password, userRow.salt);
    if (!timingSafeHexEqual(derived, userRow.password_hash)) {
      return errJson("Invalid email or password.", 401, request);
    }
    const token = await issueSession(env, userRow.id);
    return json(
      { user: publicUser(userRow), token },
      200,
      request,
      { "Set-Cookie": sessionCookieHeader(token, Math.floor(SESSION_TTL_MS / 1000)) }
    );
  }

  if (path === "/api/v1/auth/demo" && method === "POST") {
    const userRow = await env.DB.prepare(`SELECT * FROM users WHERE email = 'demo@arthive.art' LIMIT 1`).first();
    if (!userRow) return errJson("Demo author unavailable.", 404, request);
    const token = await issueSession(env, userRow.id);
    return json(
      { user: publicUser(userRow), token },
      200,
      request,
      { "Set-Cookie": sessionCookieHeader(token, Math.floor(SESSION_TTL_MS / 1000)) }
    );
  }

  if (path === "/api/v1/auth/logout" && method === "POST") {
    const token = parseSessionToken(request);
    if (token) {
      await env.DB.prepare(`DELETE FROM sessions WHERE token = ?`).bind(token).run();
    }
    return json({ ok: true }, 200, request, { "Set-Cookie": sessionCookieHeader("", 0) });
  }

  if (path === "/api/v1/auth/me" && method === "GET") {
    const session = await getSessionUser(request, env);
    if (!session) return json({ user: null }, 200, request);
    return json({ user: publicUser(session.user) }, 200, request);
  }

  if (path === "/api/v1/auth/profile" && method === "PATCH") {
    const session = await getSessionUser(request, env);
    if (!session) return errJson("Sign in required.", 401, request);
    const body = await readJsonBody(request);
    if (!body) return errJson("Invalid JSON body", 400, request);
    const name = String(body.name ?? session.user.name).trim().slice(0, 80);
    const discipline = String(body.discipline ?? session.user.discipline).trim().slice(0, 80);
    const location = String(body.location ?? session.user.location).trim().slice(0, 80);
    const bio = String(body.bio ?? session.user.bio).trim().slice(0, 500);
    const signatureNote = String(body.signatureNote ?? session.user.signature_note).trim().slice(0, 60);
    const avatarUrl = body.avatarUrl ? sanitizeCoverUrl(body.avatarUrl) : session.user.avatar_url;

    if (name.length < 2) return errJson("Name cannot be shorter than 2 characters.", 400, request);

    await env.DB.prepare(
      `UPDATE users SET name = ?, discipline = ?, location = ?, bio = ?, signature_note = ?, avatar_url = ? WHERE id = ?`
    )
      .bind(name, discipline, location, bio, signatureNote, avatarUrl, session.user.id)
      .run();

    const updated = await env.DB.prepare(`SELECT * FROM users WHERE id = ? LIMIT 1`).bind(session.user.id).first();
    return json({ user: publicUser(updated) }, 200, request);
  }

  // Works list & create
  if (path === "/api/v1/works" && method === "GET") {
    const session = await getSessionUser(request, env);
    const actorKey = actorKeyFromRequest(request, session);
    const genre = url.searchParams.get("genre") || "";
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const author = (url.searchParams.get("author") || "").trim();
    const tag = (url.searchParams.get("tag") || "").trim().toLowerCase();
    const featuredParam = url.searchParams.get("featured");
    const sort = url.searchParams.get("sort") || "curated";

    const conditions = ["w.status = 'published'"];
    const params = [];

    if (genre && genre !== "All" && ALLOWED_GENRES.includes(genre)) {
      conditions.push("w.genre = ?");
      params.push(genre);
    }
    if (featuredParam === "1" || featuredParam === "true") {
      conditions.push("w.featured = 1");
    }
    if (author) {
      conditions.push("(u.handle = ? OR w.author_id = ?)");
      params.push(author, author);
    }
    if (q) {
      conditions.push("(LOWER(w.title) LIKE ? OR LOWER(w.subtitle) LIKE ? OR LOWER(w.excerpt) LIKE ? OR LOWER(u.name) LIKE ? OR LOWER(w.tags_json) LIKE ?)");
      const like = `%${q}%`;
      params.push(like, like, like, like, like);
    }
    if (tag) {
      conditions.push("LOWER(w.tags_json) LIKE ?");
      params.push(`%"${tag}"%`);
    }

    const orderSql =
      sort === "loved"
        ? "w.applause_count DESC, w.created_at DESC"
        : sort === "recent"
          ? "w.created_at DESC"
          : "w.featured DESC, w.applause_count DESC, w.created_at DESC";

    const sql = `
      SELECT w.*, u.name AS author_name, u.handle AS author_handle, u.avatar_url AS author_avatar, u.discipline AS author_discipline,
             (SELECT COUNT(*) FROM comments c WHERE c.work_id = w.id) AS comments_count
      FROM works w
      JOIN users u ON u.id = w.author_id
      WHERE ${conditions.join(" AND ")}
      ORDER BY ${orderSql}
    `;

    const res = await env.DB.prepare(sql).bind(...params).all();
    const likedRes = await env.DB.prepare(`SELECT work_id FROM applause WHERE actor_key = ?`).bind(actorKey).all();
    const likedSet = new Set((likedRes.results || []).map((r) => r.work_id));
    let bookmarkSet = new Set();
    if (session) {
      const bmRes = await env.DB.prepare(`SELECT work_id FROM bookmarks WHERE user_id = ?`).bind(session.user.id).all();
      bookmarkSet = new Set((bmRes.results || []).map((r) => r.work_id));
    }
    return json(
      {
        works: (res.results || []).map((r) => ({
          ...serializeWork(r, false),
          liked: likedSet.has(r.id),
          bookmarked: bookmarkSet.has(r.id),
        })),
      },
      200,
      request
    );
  }

  if (path === "/api/v1/works" && method === "POST") {
    const session = await getSessionUser(request, env);
    if (!session) return errJson("Sign in to publish or save a draft.", 401, request);
    const body = await readJsonBody(request);
    if (!body) return errJson("Invalid JSON payload", 400, request);

    const title = String(body.title || "").trim().slice(0, 140);
    const subtitle = String(body.subtitle || "").trim().slice(0, 180);
    const genre = ALLOWED_GENRES.includes(body.genre) ? body.genre : "Poetry";
    const medium = String(body.medium || `${genre} Edition`).trim().slice(0, 60);
    const content = String(body.content || "").trim();
    const status = body.status === "draft" ? "draft" : "published";
    const coverUrl = sanitizeCoverUrl(body.coverUrl);
    const tags = normalizeTags(body.tags);

    if (title.length < 2) return errJson("Title must be at least 2 characters.", 400, request);
    if (content.length < 20) return errJson("Write at least 20 characters before saving.", 400, request);

    const id = randomId("wrk");
    const slug = await uniqueWorkSlug(env, title);
    const excerpt = deriveExcerpt(content, body.excerpt);
    const readMinutes = computeReadMinutes(content);
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO works (id, slug, author_id, title, subtitle, genre, medium, excerpt, content, cover_url, tags_json, read_minutes, status, featured, applause_count, views_count, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1, ?, ?)`
    )
      .bind(id, slug, session.user.id, title, subtitle, genre, medium, excerpt, content, coverUrl, JSON.stringify(tags), readMinutes, status, now, now)
      .run();

    const row = await env.DB.prepare(
      `SELECT w.*, u.name AS author_name, u.handle AS author_handle, u.avatar_url AS author_avatar, u.discipline AS author_discipline, 0 AS comments_count
       FROM works w JOIN users u ON u.id = w.author_id WHERE w.id = ? LIMIT 1`
    )
      .bind(id)
      .first();

    return json({ work: serializeWork(row, true) }, 201, request);
  }

  // Match /api/v1/works/:id/applause, bookmark, comments
  const workSubMatch = path.match(/^\/api\/v1\/works\/([^/]+)\/(applause|bookmark|comments)$/);
  if (workSubMatch) {
    const workIdOrSlug = decodeURIComponent(workSubMatch[1]);
    const action = workSubMatch[2];
    const work = await env.DB.prepare(`SELECT * FROM works WHERE id = ? OR slug = ? LIMIT 1`)
      .bind(workIdOrSlug, workIdOrSlug)
      .first();
    if (!work) return errJson("Work not found.", 404, request);

    if (action === "applause" && method === "POST") {
      const session = await getSessionUser(request, env);
      const actorKey = actorKeyFromRequest(request, session);
      const now = new Date().toISOString();

      const existing = await env.DB.prepare(`SELECT count FROM applause WHERE work_id = ? AND actor_key = ? LIMIT 1`)
        .bind(work.id, actorKey)
        .first();

      let liked = false;
      if (existing) {
        await env.DB.prepare(`DELETE FROM applause WHERE work_id = ? AND actor_key = ?`)
          .bind(work.id, actorKey)
          .run();
        await env.DB.prepare(`UPDATE works SET applause_count = MAX(0, applause_count - 1) WHERE id = ?`)
          .bind(work.id)
          .run();
      } else {
        await env.DB.prepare(
          `INSERT INTO applause (work_id, actor_key, count, updated_at) VALUES (?, ?, 1, ?)
           ON CONFLICT(work_id, actor_key) DO UPDATE SET count = 1, updated_at = excluded.updated_at`
        )
          .bind(work.id, actorKey, now)
          .run();
        await env.DB.prepare(`UPDATE works SET applause_count = applause_count + 1 WHERE id = ?`)
          .bind(work.id)
          .run();
        liked = true;
      }

      const fresh = await env.DB.prepare(`SELECT applause_count FROM works WHERE id = ? LIMIT 1`).bind(work.id).first();
      return json(
        { liked, applauseCount: Number(fresh?.applause_count ?? work.applause_count) },
        200,
        request
      );
    }

    if (action === "bookmark" && method === "POST") {
      const session = await getSessionUser(request, env);
      if (!session) return errJson("Sign in to save works to your reading shelf.", 401, request);
      const existing = await env.DB.prepare(`SELECT 1 FROM bookmarks WHERE user_id = ? AND work_id = ? LIMIT 1`)
        .bind(session.user.id, work.id)
        .first();
      let bookmarked = false;
      if (existing) {
        await env.DB.prepare(`DELETE FROM bookmarks WHERE user_id = ? AND work_id = ?`)
          .bind(session.user.id, work.id)
          .run();
      } else {
        await env.DB.prepare(`INSERT INTO bookmarks (user_id, work_id, created_at) VALUES (?, ?, ?)`)
          .bind(session.user.id, work.id, new Date().toISOString())
          .run();
        bookmarked = true;
      }
      return json({ bookmarked }, 200, request);
    }

    if (action === "comments" && method === "POST") {
      const session = await getSessionUser(request, env);
      if (!session) return errJson("Sign in to leave a reflection in the margin.", 401, request);
      const body = await readJsonBody(request);
      if (!body) return errJson("Invalid JSON body", 400, request);
      const text = String(body.body || "").trim().slice(0, 800);
      const quoteExcerpt = String(body.quoteExcerpt || "").trim().slice(0, 260);
      if (text.length < 3) return errJson("Reflection must be at least 3 characters.", 400, request);

      const id = randomId("cmt");
      const createdAt = new Date().toISOString();
      await env.DB.prepare(`INSERT INTO comments (id, work_id, user_id, quote_excerpt, body, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
        .bind(id, work.id, session.user.id, quoteExcerpt, text, createdAt)
        .run();

      return json(
        {
          comment: {
            id,
            workId: work.id,
            userId: session.user.id,
            authorName: session.user.name,
            authorHandle: session.user.handle,
            authorAvatar: session.user.avatar_url,
            quoteExcerpt,
            body: text,
            createdAt,
          },
        },
        201,
        request
      );
    }
  }

  // Single work get / patch / delete
  const singleWorkMatch = path.match(/^\/api\/v1\/works\/([^/]+)$/);
  if (singleWorkMatch) {
    const key = decodeURIComponent(singleWorkMatch[1]);
    const session = await getSessionUser(request, env);

    if (method === "GET") {
      const row = await env.DB.prepare(
        `SELECT w.*, u.name AS author_name, u.handle AS author_handle, u.avatar_url AS author_avatar,
                u.discipline AS author_discipline, u.bio AS author_bio, u.location AS author_location,
                (SELECT COUNT(*) FROM comments c WHERE c.work_id = w.id) AS comments_count
         FROM works w JOIN users u ON u.id = w.author_id
         WHERE w.slug = ? OR w.id = ? LIMIT 1`
      )
        .bind(key, key)
        .first();

      if (!row) return errJson("Work not found.", 404, request);
      if (row.status !== "published" && (!session || session.user.id !== row.author_id)) {
        return errJson("This piece is currently a private draft.", 403, request);
      }

      if (row.status === "published") {
        await env.DB.prepare(`UPDATE works SET views_count = views_count + 1 WHERE id = ?`).bind(row.id).run();
      }

      const commentsRes = await env.DB.prepare(
        `SELECT c.*, u.name AS author_name, u.handle AS author_handle, u.avatar_url AS author_avatar
         FROM comments c JOIN users u ON u.id = c.user_id
         WHERE c.work_id = ? ORDER BY c.created_at DESC`
      )
        .bind(row.id)
        .all();

      const comments = (commentsRes.results || []).map((c) => ({
        id: c.id,
        workId: c.work_id,
        userId: c.user_id,
        authorName: c.author_name,
        authorHandle: c.author_handle,
        authorAvatar: c.author_avatar,
        quoteExcerpt: c.quote_excerpt,
        body: c.body,
        createdAt: c.created_at,
      }));

      const actorKey = actorKeyFromRequest(request, session);
      const likeRow = await env.DB.prepare(`SELECT 1 FROM applause WHERE work_id = ? AND actor_key = ? LIMIT 1`)
        .bind(row.id, actorKey)
        .first();
      const liked = Boolean(likeRow);

      let bookmarked = false;
      let followingAuthor = false;
      if (session) {
        const bm = await env.DB.prepare(`SELECT 1 FROM bookmarks WHERE user_id = ? AND work_id = ? LIMIT 1`)
          .bind(session.user.id, row.id)
          .first();
        const fl = await env.DB.prepare(`SELECT 1 FROM follows WHERE follower_id = ? AND author_id = ? LIMIT 1`)
          .bind(session.user.id, row.author_id)
          .first();
        bookmarked = Boolean(bm);
        followingAuthor = Boolean(fl);
      }

      const relatedRes = await env.DB.prepare(
        `SELECT w.*, u.name AS author_name, u.handle AS author_handle, u.avatar_url AS author_avatar, u.discipline AS author_discipline,
                (SELECT COUNT(*) FROM comments c WHERE c.work_id = w.id) AS comments_count
         FROM works w JOIN users u ON u.id = w.author_id
         WHERE w.status = 'published' AND w.id != ?
         ORDER BY CASE WHEN w.genre = ? THEN 0 ELSE 1 END, w.applause_count DESC
         LIMIT 3`
      )
        .bind(row.id, row.genre)
        .all();

      return json(
        {
          work: {
            ...serializeWork(row, true),
            viewsCount: Number(row.views_count || 0) + (row.status === "published" ? 1 : 0),
            authorBio: row.author_bio,
            authorLocation: row.author_location,
            liked,
            bookmarked,
            followingAuthor,
          },
          comments,
          relatedWorks: (relatedRes.results || []).map((r) => serializeWork(r, false)),
        },
        200,
        request
      );
    }

    if (method === "PATCH") {
      if (!session) return errJson("Sign in required.", 401, request);
      const existing = await env.DB.prepare(`SELECT * FROM works WHERE id = ? OR slug = ? LIMIT 1`).bind(key, key).first();
      if (!existing) return errJson("Work not found.", 404, request);
      if (existing.author_id !== session.user.id) return errJson("Only the author can edit this work.", 403, request);

      const body = await readJsonBody(request);
      if (!body) return errJson("Invalid JSON body", 400, request);

      const title = String(body.title ?? existing.title).trim().slice(0, 140);
      const subtitle = String(body.subtitle ?? existing.subtitle).trim().slice(0, 180);
      const genre = ALLOWED_GENRES.includes(body.genre) ? body.genre : existing.genre;
      const medium = String(body.medium ?? existing.medium).trim().slice(0, 60);
      const content = String(body.content ?? existing.content).trim();
      const status = body.status === "draft" || body.status === "published" ? body.status : existing.status;
      const coverUrl = body.coverUrl !== undefined ? sanitizeCoverUrl(body.coverUrl) : existing.cover_url;
      const tagsJson = body.tags !== undefined ? JSON.stringify(normalizeTags(body.tags)) : existing.tags_json;
      const excerpt = deriveExcerpt(content, body.excerpt !== undefined ? body.excerpt : existing.excerpt);
      const readMinutes = computeReadMinutes(content);
      const now = new Date().toISOString();

      if (title.length < 2) return errJson("Title must be at least 2 characters.", 400, request);
      if (content.length < 20) return errJson("Content must be at least 20 characters.", 400, request);

      await env.DB.prepare(
        `UPDATE works SET title = ?, subtitle = ?, genre = ?, medium = ?, excerpt = ?, content = ?, cover_url = ?, tags_json = ?, read_minutes = ?, status = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(title, subtitle, genre, medium, excerpt, content, coverUrl, tagsJson, readMinutes, status, now, existing.id)
        .run();

      const updated = await env.DB.prepare(
        `SELECT w.*, u.name AS author_name, u.handle AS author_handle, u.avatar_url AS author_avatar, u.discipline AS author_discipline,
                (SELECT COUNT(*) FROM comments c WHERE c.work_id = w.id) AS comments_count
         FROM works w JOIN users u ON u.id = w.author_id WHERE w.id = ? LIMIT 1`
      )
        .bind(existing.id)
        .first();

      return json({ work: serializeWork(updated, true) }, 200, request);
    }

    if (method === "DELETE") {
      if (!session) return errJson("Sign in required.", 401, request);
      const existing = await env.DB.prepare(`SELECT * FROM works WHERE id = ? OR slug = ? LIMIT 1`).bind(key, key).first();
      if (!existing) return errJson("Work not found.", 404, request);
      if (existing.author_id !== session.user.id) return errJson("Only the author can delete this work.", 403, request);
      await env.DB.prepare(`DELETE FROM works WHERE id = ?`).bind(existing.id).run();
      return json({ deleted: true, id: existing.id }, 200, request);
    }
  }

  // Delete comment
  const commentDeleteMatch = path.match(/^\/api\/v1\/comments\/([^/]+)$/);
  if (commentDeleteMatch && method === "DELETE") {
    const session = await getSessionUser(request, env);
    if (!session) return errJson("Sign in required.", 401, request);
    const id = decodeURIComponent(commentDeleteMatch[1]);
    const cmt = await env.DB.prepare(`SELECT * FROM comments WHERE id = ? LIMIT 1`).bind(id).first();
    if (!cmt) return errJson("Comment not found.", 404, request);
    if (cmt.user_id !== session.user.id) return errJson("You can only remove your own reflection.", 403, request);
    await env.DB.prepare(`DELETE FROM comments WHERE id = ?`).bind(id).run();
    return json({ deleted: true }, 200, request);
  }

  // Authors directory, profile & follow
  if (path === "/api/v1/authors" && method === "GET") {
    const session = await getSessionUser(request, env);
    const res = await env.DB.prepare(
      `SELECT u.id, u.handle, u.name, u.discipline, u.location, u.bio, u.avatar_url, u.signature_note, u.created_at,
              (SELECT COUNT(*) FROM works w WHERE w.author_id = u.id AND w.status = 'published') AS works_count,
              (SELECT COUNT(*) FROM follows f WHERE f.author_id = u.id) AS followers_count,
              (SELECT COALESCE(SUM(w.applause_count), 0) FROM works w WHERE w.author_id = u.id AND w.status = 'published') AS total_applause
       FROM users u ORDER BY works_count DESC, followers_count DESC, u.created_at ASC`
    ).all();

    let followedSet = new Set();
    if (session) {
      const fRes = await env.DB.prepare(`SELECT author_id FROM follows WHERE follower_id = ?`).bind(session.user.id).all();
      followedSet = new Set((fRes.results || []).map((r) => r.author_id));
    }

    const authors = (res.results || []).map((a) => ({
      id: a.id,
      handle: a.handle,
      name: a.name,
      discipline: a.discipline,
      location: a.location,
      bio: a.bio,
      avatarUrl: a.avatar_url,
      signatureNote: a.signature_note,
      worksCount: Number(a.works_count || 0),
      followersCount: Number(a.followers_count || 0),
      totalApplause: Number(a.total_applause || 0),
      following: followedSet.has(a.id),
      createdAt: a.created_at,
    }));

    return json({ authors }, 200, request);
  }

  const followMatch = path.match(/^\/api\/v1\/authors\/([^/]+)\/follow$/);
  if (followMatch && method === "POST") {
    const session = await getSessionUser(request, env);
    if (!session) return errJson("Sign in to follow authors.", 401, request);
    const key = decodeURIComponent(followMatch[1]);
    const author = await env.DB.prepare(`SELECT id FROM users WHERE id = ? OR handle = ? LIMIT 1`).bind(key, key).first();
    if (!author) return errJson("Author not found.", 404, request);
    if (author.id === session.user.id) return errJson("You cannot follow yourself.", 400, request);

    const existing = await env.DB.prepare(`SELECT 1 FROM follows WHERE follower_id = ? AND author_id = ? LIMIT 1`)
      .bind(session.user.id, author.id)
      .first();

    let following = false;
    if (existing) {
      await env.DB.prepare(`DELETE FROM follows WHERE follower_id = ? AND author_id = ?`)
        .bind(session.user.id, author.id)
        .run();
    } else {
      await env.DB.prepare(`INSERT INTO follows (follower_id, author_id, created_at) VALUES (?, ?, ?)`)
        .bind(session.user.id, author.id, new Date().toISOString())
        .run();
      following = true;
    }

    const countRow = await env.DB.prepare(`SELECT COUNT(*) AS count FROM follows WHERE author_id = ?`).bind(author.id).first();
    return json({ following, followersCount: Number(countRow?.count || 0) }, 200, request);
  }

  const authorProfileMatch = path.match(/^\/api\/v1\/authors\/([^/]+)$/);
  if (authorProfileMatch && method === "GET") {
    const key = decodeURIComponent(authorProfileMatch[1]);
    const session = await getSessionUser(request, env);
    const author = await env.DB.prepare(
      `SELECT u.id, u.handle, u.name, u.discipline, u.location, u.bio, u.avatar_url, u.signature_note, u.created_at,
              (SELECT COUNT(*) FROM follows f WHERE f.author_id = u.id) AS followers_count
       FROM users u WHERE u.handle = ? OR u.id = ? LIMIT 1`
    )
      .bind(key, key)
      .first();
    if (!author) return errJson("Author not found.", 404, request);

    const worksRes = await env.DB.prepare(
      `SELECT w.*, u.name AS author_name, u.handle AS author_handle, u.avatar_url AS author_avatar, u.discipline AS author_discipline,
              (SELECT COUNT(*) FROM comments c WHERE c.work_id = w.id) AS comments_count
       FROM works w JOIN users u ON u.id = w.author_id
       WHERE w.author_id = ? AND w.status = 'published'
       ORDER BY w.created_at DESC`
    )
      .bind(author.id)
      .all();

    let following = false;
    if (session) {
      const fl = await env.DB.prepare(`SELECT 1 FROM follows WHERE follower_id = ? AND author_id = ? LIMIT 1`)
        .bind(session.user.id, author.id)
        .first();
      following = Boolean(fl);
    }

    return json(
      {
        author: {
          id: author.id,
          handle: author.handle,
          name: author.name,
          discipline: author.discipline,
          location: author.location,
          bio: author.bio,
          avatarUrl: author.avatar_url,
          signatureNote: author.signature_note,
          followersCount: Number(author.followers_count || 0),
          following,
          createdAt: author.created_at,
        },
        works: (worksRes.results || []).map((w) => serializeWork(w, false)),
      },
      200,
      request
    );
  }

  // Collections / Anthologies
  if (path === "/api/v1/collections" && method === "GET") {
    const res = await env.DB.prepare(
      `SELECT c.*, u.name AS curator_name, u.handle AS curator_handle,
              (SELECT COUNT(*) FROM collection_works cw WHERE cw.collection_id = c.id) AS works_count
       FROM collections c JOIN users u ON u.id = c.curator_id
       ORDER BY c.created_at DESC`
    ).all();

    const collections = (res.results || []).map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      subtitle: c.subtitle,
      coverUrl: c.cover_url,
      curatorId: c.curator_id,
      curatorName: c.curator_name,
      curatorHandle: c.curator_handle,
      worksCount: Number(c.works_count || 0),
      createdAt: c.created_at,
    }));
    return json({ collections }, 200, request);
  }

  if (path === "/api/v1/collections" && method === "POST") {
    const session = await getSessionUser(request, env);
    if (!session) return errJson("Sign in to curate an anthology.", 401, request);
    const body = await readJsonBody(request);
    if (!body) return errJson("Invalid JSON body", 400, request);
    const title = String(body.title || "").trim().slice(0, 120);
    const subtitle = String(body.subtitle || "").trim().slice(0, 220);
    const coverUrl = sanitizeCoverUrl(body.coverUrl);
    if (title.length < 3) return errJson("Anthology title must be at least 3 characters.", 400, request);

    const id = randomId("col");
    const baseSlug = slugify(title) || `anthology-${randomHex(2)}`;
    const dup = await env.DB.prepare(`SELECT id FROM collections WHERE slug = ? LIMIT 1`).bind(baseSlug).first();
    const slug = dup ? `${baseSlug}-${randomHex(2)}` : baseSlug;
    const now = new Date().toISOString();

    await env.DB.prepare(
      `INSERT INTO collections (id, slug, title, subtitle, curator_id, cover_url, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(id, slug, title, subtitle, session.user.id, coverUrl, now)
      .run();

    if (Array.isArray(body.workIds)) {
      for (let i = 0; i < body.workIds.length; i += 1) {
        await env.DB.prepare(`INSERT OR IGNORE INTO collection_works (collection_id, work_id, position) VALUES (?, ?, ?)`)
          .bind(id, String(body.workIds[i]), i + 1)
          .run();
      }
    }

    return json(
      {
        collection: {
          id,
          slug,
          title,
          subtitle,
          coverUrl,
          curatorId: session.user.id,
          curatorName: session.user.name,
          curatorHandle: session.user.handle,
          worksCount: Array.isArray(body.workIds) ? body.workIds.length : 0,
          createdAt: now,
        },
      },
      201,
      request
    );
  }

  const colAddWorkMatch = path.match(/^\/api\/v1\/collections\/([^/]+)\/works$/);
  if (colAddWorkMatch && method === "POST") {
    const session = await getSessionUser(request, env);
    if (!session) return errJson("Sign in required.", 401, request);
    const key = decodeURIComponent(colAddWorkMatch[1]);
    const col = await env.DB.prepare(`SELECT * FROM collections WHERE id = ? OR slug = ? LIMIT 1`).bind(key, key).first();
    if (!col) return errJson("Anthology not found.", 404, request);
    if (col.curator_id !== session.user.id) return errJson("Only the curator can update this anthology.", 403, request);
    const body = await readJsonBody(request);
    const workId = String(body?.workId || "").trim();
    const work = await env.DB.prepare(`SELECT id FROM works WHERE id = ? AND status = 'published' LIMIT 1`).bind(workId).first();
    if (!work) return errJson("Published work not found.", 404, request);

    const posRow = await env.DB.prepare(`SELECT COALESCE(MAX(position), 0) + 1 AS next_pos FROM collection_works WHERE collection_id = ?`)
      .bind(col.id)
      .first();
    await env.DB.prepare(`INSERT OR IGNORE INTO collection_works (collection_id, work_id, position) VALUES (?, ?, ?)`)
      .bind(col.id, work.id, Number(posRow?.next_pos || 1))
      .run();
    return json({ added: true }, 200, request);
  }

  const colDetailMatch = path.match(/^\/api\/v1\/collections\/([^/]+)$/);
  if (colDetailMatch && method === "GET") {
    const key = decodeURIComponent(colDetailMatch[1]);
    const col = await env.DB.prepare(
      `SELECT c.*, u.name AS curator_name, u.handle AS curator_handle, u.avatar_url AS curator_avatar
       FROM collections c JOIN users u ON u.id = c.curator_id
       WHERE c.slug = ? OR c.id = ? LIMIT 1`
    )
      .bind(key, key)
      .first();
    if (!col) return errJson("Anthology not found.", 404, request);

    const worksRes = await env.DB.prepare(
      `SELECT w.*, u.name AS author_name, u.handle AS author_handle, u.avatar_url AS author_avatar, u.discipline AS author_discipline,
              (SELECT COUNT(*) FROM comments c WHERE c.work_id = w.id) AS comments_count
       FROM collection_works cw
       JOIN works w ON w.id = cw.work_id
       JOIN users u ON u.id = w.author_id
       WHERE cw.collection_id = ? AND w.status = 'published'
       ORDER BY cw.position ASC`
    )
      .bind(col.id)
      .all();

    return json(
      {
        collection: {
          id: col.id,
          slug: col.slug,
          title: col.title,
          subtitle: col.subtitle,
          coverUrl: col.cover_url,
          curatorId: col.curator_id,
          curatorName: col.curator_name,
          curatorHandle: col.curator_handle,
          curatorAvatar: col.curator_avatar,
          createdAt: col.created_at,
        },
        works: (worksRes.results || []).map((w) => serializeWork(w, false)),
      },
      200,
      request
    );
  }

  // Personal Shelf (bookmarks, my works & drafts, following)
  if (path === "/api/v1/me/shelf" && method === "GET") {
    const session = await getSessionUser(request, env);
    if (!session) return errJson("Sign in to inspect your personal shelf.", 401, request);

    const bookmarksRes = await env.DB.prepare(
      `SELECT w.*, u.name AS author_name, u.handle AS author_handle, u.avatar_url AS author_avatar, u.discipline AS author_discipline,
              (SELECT COUNT(*) FROM comments c WHERE c.work_id = w.id) AS comments_count
       FROM bookmarks b JOIN works w ON w.id = b.work_id JOIN users u ON u.id = w.author_id
       WHERE b.user_id = ? AND w.status = 'published'
       ORDER BY b.created_at DESC`
    )
      .bind(session.user.id)
      .all();

    const myWorksRes = await env.DB.prepare(
      `SELECT w.*, u.name AS author_name, u.handle AS author_handle, u.avatar_url AS author_avatar, u.discipline AS author_discipline,
              (SELECT COUNT(*) FROM comments c WHERE c.work_id = w.id) AS comments_count
       FROM works w JOIN users u ON u.id = w.author_id
       WHERE w.author_id = ?
       ORDER BY w.updated_at DESC`
    )
      .bind(session.user.id)
      .all();

    const followingRes = await env.DB.prepare(
      `SELECT u.id, u.handle, u.name, u.discipline, u.location, u.bio, u.avatar_url, u.signature_note,
              (SELECT COUNT(*) FROM works w WHERE w.author_id = u.id AND w.status = 'published') AS works_count
       FROM follows f JOIN users u ON u.id = f.author_id
       WHERE f.follower_id = ?
       ORDER BY f.created_at DESC`
    )
      .bind(session.user.id)
      .all();

    return json(
      {
        user: publicUser(session.user),
        bookmarks: (bookmarksRes.results || []).map((w) => serializeWork(w, false)),
        myWorks: (myWorksRes.results || []).map((w) => serializeWork(w, true)),
        following: (followingRes.results || []).map((a) => ({
          id: a.id,
          handle: a.handle,
          name: a.name,
          discipline: a.discipline,
          location: a.location,
          bio: a.bio,
          avatarUrl: a.avatar_url,
          signatureNote: a.signature_note,
          worksCount: Number(a.works_count || 0),
          following: true,
        })),
      },
      200,
      request
    );
  }

  // Workers AI Editorial Muse
  if (path === "/api/v1/ai/muse" && method === "POST") {
    return handleAiMuse(request, env);
  }

  return errJson(`Endpoint not found: ${method} ${path}`, 404, request);
}

export async function handleRequest(request, env) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) {
    try {
      return await handleApi(request, env, url);
    } catch (err) {
      return errJson(err instanceof Error ? err.message : "Internal server error", 500, request);
    }
  }
  if (env.ASSETS && typeof env.ASSETS.fetch === "function") {
    return env.ASSETS.fetch(request);
  }
  return new Response("ArtHive API worker running", { status: 200 });
}

export default {
  fetch: handleRequest,
};

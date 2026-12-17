export interface PoetryStanza {
  heading?: string;
  lines: string[];
}

export type PlayBlock =
  | { kind: "direction"; text: string }
  | { kind: "dialogue"; speaker: string; direction?: string; speech: string }
  | { kind: "heading"; text: string };

export type ProseBlock =
  | { kind: "heading"; text: string }
  | { kind: "quote"; text: string }
  | { kind: "paragraph"; text: string };

export function parsePoetryStanzas(content: string): PoetryStanza[] {
  const chunks = String(content || "")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((c) => c.trim())
    .filter(Boolean);

  const stanzas: PoetryStanza[] = [];
  for (const chunk of chunks) {
    const lines = chunk.split("\n").map((l) => l.trimEnd());
    if (lines.length === 1 && /^[IVXLCDM]+\.\s+.+/.test(lines[0])) {
      stanzas.push({ heading: lines[0], lines: [] });
      continue;
    }
    if (lines.length > 1 && /^[IVXLCDM]+\.\s+.+/.test(lines[0])) {
      stanzas.push({ heading: lines[0], lines: lines.slice(1) });
      continue;
    }
    stanzas.push({ lines });
  }
  return stanzas;
}

export function parsePlayScript(content: string): PlayBlock[] {
  const blocks = String(content || "")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const parsed: PlayBlock[] = [];
  for (const block of blocks) {
    if (block.startsWith("[") && block.endsWith("]")) {
      parsed.push({ kind: "direction", text: block.slice(1, -1).trim() });
      continue;
    }
    if (/^(ACT|SCENE)\b/i.test(block)) {
      parsed.push({ kind: "heading", text: block });
      continue;
    }
    const cueMatch = block.match(/^([A-Z][A-Z0-9 .'-]{1,28}):\s*(?:\[([^\]]+)\]\s*)?([\s\S]+)$/);
    if (cueMatch) {
      parsed.push({
        kind: "dialogue",
        speaker: cueMatch[1].trim(),
        direction: cueMatch[2]?.trim(),
        speech: cueMatch[3].trim(),
      });
      continue;
    }
    parsed.push({ kind: "direction", text: block });
  }
  return parsed;
}

export function parseProseBlocks(content: string): ProseBlock[] {
  const chunks = String(content || "")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((c) => c.trim())
    .filter(Boolean);

  return chunks.map((chunk) => {
    if (chunk.startsWith(">")) {
      const cleaned = chunk
        .split("\n")
        .map((line) => line.replace(/^>\s?/, "").trim())
        .join(" ")
        .replace(/^"|"$/g, "");
      return { kind: "quote", text: cleaned };
    }
    if (chunk.length < 72 && /^[A-Z][A-Za-z0-9 '&,-]+\s—\s.+$/.test(chunk)) {
      return { kind: "heading", text: chunk };
    }
    return { kind: "paragraph", text: chunk };
  });
}

export function estimateReadingMinutes(content: string): number {
  const words = String(content || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function formatDisplayDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function extractQuoteCandidates(content: string): string[] {
  const rawLines = String(content || "")
    .split(/\n+/)
    .map((l) => l.replace(/^>\s*/, "").replace(/^\[|\]$/g, "").trim())
    .filter((l) => l.length >= 24 && l.length <= 220 && !/^[IVXLCDM]+\./.test(l));
  return rawLines.slice(0, 6);
}

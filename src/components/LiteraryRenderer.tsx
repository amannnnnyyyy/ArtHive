import type { Genre } from "../types";
import { parsePlayScript, parsePoetryStanzas, parseProseBlocks } from "../utils/literary";

export type ReaderTheme = "linen" | "sepia" | "ink";
export type ReaderFont = "serif" | "sans";

const SIZE_CLASSES = {
  sm: "text-[16.5px] leading-[1.82]",
  md: "text-[18.5px] leading-[1.88]",
  lg: "text-[21px] leading-[1.92]",
};

export function LiteraryRenderer({
  genre,
  content,
  theme = "linen",
  font = "serif",
  fontSize = "md",
}: {
  genre: Genre;
  content: string;
  theme?: ReaderTheme;
  font?: ReaderFont;
  fontSize?: "sm" | "md" | "lg";
}) {
  const fontClass = font === "serif" ? "font-literary" : "font-sans";
  const textColor = theme === "ink" ? "text-[#EFE7DC]" : "text-[#231B15]";
  const mutedColor = theme === "ink" ? "text-[#B5A99B]" : "text-[#6D5E53]";
  const accentColor = theme === "ink" ? "text-[#D9A787]" : "text-[#8B5A3C]";
  const quoteBorder = theme === "ink" ? "border-[#D9A787]/60" : "border-[#8B5A3C]/55";

  if (genre === "Poetry") {
    const stanzas = parsePoetryStanzas(content);
    return (
      <div className={`${fontClass} ${SIZE_CLASSES[fontSize]} ${textColor} space-y-7`}>
        {stanzas.map((stanza, idx) => (
          <div key={idx} className="space-y-1.5">
            {stanza.heading && (
              <h3 className={`font-display pb-1 text-xl font-medium italic ${accentColor}`}>
                {stanza.heading}
              </h3>
            )}
            {stanza.lines.map((line, lineIdx) => (
              <p key={lineIdx} className="whitespace-pre-wrap">
                {line}
              </p>
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (genre === "Play") {
    const blocks = parsePlayScript(content);
    return (
      <div className={`${fontClass} ${SIZE_CLASSES[fontSize]} ${textColor} space-y-6`}>
        {blocks.map((block, idx) => {
          if (block.kind === "heading") {
            return (
              <h3
                key={idx}
                className={`border-b pb-2 pt-2 text-xs font-semibold uppercase tracking-[0.22em] ${accentColor}`}
              >
                {block.text}
              </h3>
            );
          }
          if (block.kind === "direction") {
            return (
              <p key={idx} className={`italic leading-relaxed ${mutedColor}`}>
                [{block.text}]
              </p>
            );
          }
          return (
            <div key={idx} className="grid grid-cols-1 gap-1.5 sm:grid-cols-[135px_1fr] sm:gap-5">
              <div className={`pt-1 font-sans text-xs font-semibold uppercase tracking-[0.18em] ${accentColor}`}>
                {block.speaker}
              </div>
              <div>
                {block.direction && (
                  <span className={`mr-2 italic ${mutedColor}`}>({block.direction})</span>
                )}
                <span>{block.speech}</span>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const blocks = parseProseBlocks(content);
  let seenFirstParagraph = false;

  return (
    <div className={`${fontClass} ${SIZE_CLASSES[fontSize]} ${textColor} space-y-6`}>
      {blocks.map((block, idx) => {
        if (block.kind === "heading") {
          return (
            <h3 key={idx} className={`font-display pt-3 text-2xl font-medium ${accentColor}`}>
              {block.text}
            </h3>
          );
        }
        if (block.kind === "quote") {
          return (
            <blockquote
              key={idx}
              className={`border-l-2 ${quoteBorder} py-1 pl-5 font-display text-2xl italic leading-relaxed ${
                theme === "ink" ? "text-[#EFE7DC]" : "text-[#403229]"
              }`}
            >
              “{block.text}”
            </blockquote>
          );
        }
        const applyDropCap = !seenFirstParagraph;
        seenFirstParagraph = true;
        return (
          <p key={idx} className={applyDropCap ? "drop-cap" : undefined}>
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

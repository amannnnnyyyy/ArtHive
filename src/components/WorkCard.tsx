import { Link } from "react-router-dom";
import { ArrowRight, Heart, MessageCircle } from "lucide-react";
import type { Work } from "../types";

export function WorkCard({
  work,
  variant = "gallery",
}: {
  work: Work;
  variant?: "featured" | "gallery";
}) {
  if (variant === "featured") {
    return (
      <Link to={`/works/${work.slug}`} className="group block">
        <div className="overflow-hidden border border-[#E7DFD3] bg-[#F3EDE4] shadow-xs">
          <img
            src={work.coverUrl}
            alt={work.title}
            className="aspect-[4/3] w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
            loading="lazy"
          />
        </div>
        <div className="mt-3.5 flex items-baseline justify-between gap-4">
          <div>
            <h3 className="font-display text-[23px] font-medium leading-snug text-[#231B15] transition-colors group-hover:text-[#8B5A3C]">
              {work.title}
            </h3>
            <p className="mt-0.5 text-xs text-[#8C7D70]">
              {work.medium || work.genre} · {work.authorName}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#8C7D70] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#8B5A3C]" />
        </div>
      </Link>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E7DFD3] bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#231B15]/5">
      <Link to={`/works/${work.slug}`} className="relative overflow-hidden bg-[#F3EDE4]">
        <img
          src={work.coverUrl}
          alt={work.title}
          className="aspect-[4/3] w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
          loading="lazy"
        />
        <span className="absolute left-3.5 top-3.5 rounded-full bg-[#FAF7F2]/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#70452C] backdrop-blur-xs">
          {work.genre}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to={`/works/${work.slug}`} className="block">
          <h3 className="font-display text-[24px] font-medium leading-tight text-[#231B15] transition-colors group-hover:text-[#8B5A3C]">
            {work.title}
          </h3>
          {work.subtitle && (
            <p className="mt-1 text-xs font-medium text-[#8C7D70]">{work.subtitle}</p>
          )}
        </Link>

        <p className="font-literary mt-3 line-clamp-2 text-[15px] leading-relaxed text-[#5E5046]">
          {work.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-[#E7DFD3]/70 pt-4 text-xs text-[#8C7D70]">
          <Link
            to={`/authors/${work.authorHandle}`}
            className="flex items-center gap-2 font-medium text-[#231B15] hover:text-[#8B5A3C]"
          >
            <img
              src={work.authorAvatar}
              alt={work.authorName}
              className="h-6 w-6 rounded-full object-cover"
            />
            <span className="truncate">{work.authorName}</span>
          </Link>

          <div className="flex items-center gap-3">
            <span>{work.readMinutes} min</span>
            <span className="inline-flex items-center gap-1">
              <Heart className="h-3.5 w-3.5 text-[#8B5A3C]" />
              {work.applauseCount}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageCircle className="h-3.5 w-3.5" />
              {work.commentsCount}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

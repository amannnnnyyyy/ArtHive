import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-[#E7DFD3] bg-[#F3EDE4]/70">
      <div className="mx-auto flex max-w-[1220px] flex-col items-start justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center sm:px-8">
        <div>
          <span className="font-script text-2xl text-[#231B15]">ArtHive</span>
          <p className="mt-1 text-xs text-[#5E5046]">
            An independent literary salon for poetry, plays, short fiction, and visual essays.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#5E5046]">
          <Link to="/gallery" className="hover:text-[#231B15]">
            Gallery
          </Link>
          <Link to="/authors" className="hover:text-[#231B15]">
            Authors
          </Link>
          <Link to="/collections" className="hover:text-[#231B15]">
            Anthologies
          </Link>
          <Link to="/studio" className="hover:text-[#231B15]">
            Writing Studio
          </Link>
          <Link to="/shelf" className="hover:text-[#231B15]">
            Personal Shelf
          </Link>
        </div>
      </div>
    </footer>
  );
}

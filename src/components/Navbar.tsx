import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ArrowRight, Feather, LogOut, Menu, User as UserIcon, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/gallery", label: "Gallery" },
  { to: "/authors", label: "Authors" },
  { to: "/collections", label: "Anthologies" },
  { to: "/shelf", label: "Shelf" },
];

export function Navbar() {
  const { user, openAuthModal, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7DFD3] bg-[#FAF7F2]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1220px] items-center justify-between px-5 py-3.5 sm:px-8">
        <Link to="/" className="group flex flex-col leading-none">
          <span className="font-script text-[29px] font-medium tracking-tight text-[#231B15] transition-colors group-hover:text-[#8B5A3C]">
            ArtHive
          </span>
          <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.26em] text-[#8C7D70]">
            Literary &amp; Arts Salon
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `relative py-1 text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? "text-[#231B15] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#8B5A3C]"
                    : "text-[#5E5046] hover:text-[#231B15]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-[#E7DFD3] bg-white px-2.5 py-1 text-xs font-medium text-[#231B15] transition hover:border-[#8B5A3C]/50"
              >
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-6 w-6 rounded-full object-cover"
                />
                <span className="max-w-[110px] truncate">{user.name}</span>
              </button>
              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#E7DFD3] bg-white p-1.5 shadow-lg shadow-[#231B15]/5"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <Link
                    to={`/authors/${user.handle}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#231B15] hover:bg-[#FAF7F2]"
                  >
                    <UserIcon className="h-3.5 w-3.5 text-[#8B5A3C]" />
                    My Atelier
                  </Link>
                  <Link
                    to="/shelf"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#231B15] hover:bg-[#FAF7F2]"
                  >
                    <Feather className="h-3.5 w-3.5 text-[#8B5A3C]" />
                    My Shelf &amp; Drafts
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setMenuOpen(false);
                      await logout();
                      navigate("/");
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#70452C] hover:bg-[#F1E5DA]/60"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="rounded-full px-3.5 py-2 text-[13px] font-medium text-[#5E5046] transition hover:bg-[#F3EDE4] hover:text-[#231B15]"
            >
              Sign In
            </button>
          )}

          <Link
            to="/studio"
            className="inline-flex items-center gap-2 rounded-full bg-[#8B5A3C] px-4.5 py-2 text-[13px] font-medium text-[#FAF7F2] shadow-sm transition hover:bg-[#70452C]"
          >
            Write in Studio
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-full border border-[#E7DFD3] bg-white p-2 text-[#231B15] md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E7DFD3] bg-[#FAF7F2] px-5 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-medium ${
                    isActive ? "bg-[#F1E5DA] text-[#231B15]" : "text-[#5E5046]"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[#E7DFD3] pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={async () => {
                    setMobileOpen(false);
                    await logout();
                  }}
                  className="rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-medium text-[#5E5046]"
                >
                  Sign Out ({user.name})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal("login");
                  }}
                  className="rounded-full border border-[#E7DFD3] bg-white px-4 py-2 text-xs font-medium text-[#231B15]"
                >
                  Sign In
                </button>
              )}
              <Link
                to="/studio"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5A3C] px-4 py-2 text-xs font-medium text-[#FAF7F2]"
              >
                Write in Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

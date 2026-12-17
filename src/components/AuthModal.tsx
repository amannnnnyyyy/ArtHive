import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function AuthModal() {
  const { authModalOpen, authModalMode, closeAuthModal, login, signup, demoLogin } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(authModalMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [discipline, setDiscipline] = useState("Poet & Essayist");
  const [location, setLocation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    setMode(authModalMode);
    setError("");
  }, [authModalMode, authModalOpen]);

  if (!authModalOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await signup({ name, email, password, discipline, location });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not authenticate");
    } finally {
      setBusy(false);
    }
  }

  async function handleDemo() {
    setError("");
    setBusy(true);
    try {
      await demoLogin();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231B15]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="arthive-auth-heading"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-[#E7DFD3] bg-[#FAF7F2] p-7 shadow-2xl">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#8C7D70] hover:bg-[#F3EDE4] hover:text-[#231B15]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8B5A3C]">
          Member Salon
        </p>
        <h2 id="arthive-auth-heading" className="font-display mt-1 text-3xl font-medium text-[#231B15]">
          {mode === "login" ? "Welcome Back to Your Desk" : "Join the ArtHive Salon"}
        </h2>

        <button
          type="button"
          disabled={busy}
          onClick={handleDemo}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#8B5A3C]/30 bg-[#F1E5DA] px-4 py-2.5 text-xs font-semibold text-[#70452C] transition hover:bg-[#8B5A3C] hover:text-[#FAF7F2] disabled:opacity-60"
        >
          <Sparkles className="h-3.5 w-3.5" />
          One-Click Demo Author (Clara Vance)
        </button>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E7DFD3]" />
          <span className="text-[11px] uppercase tracking-widest text-[#8C7D70]">or</span>
          <div className="h-px flex-1 bg-[#E7DFD3]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#5E5046]">Full Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Vance"
                  className="w-full rounded-xl border border-[#E7DFD3] bg-white px-3.5 py-2 text-sm text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E5046]">Discipline</label>
                  <input
                    value={discipline}
                    onChange={(e) => setDiscipline(e.target.value)}
                    placeholder="Poet & Essayist"
                    className="w-full rounded-xl border border-[#E7DFD3] bg-white px-3 py-2 text-sm text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#5E5046]">City</label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Lisbon"
                    className="w-full rounded-xl border border-[#E7DFD3] bg-white px-3 py-2 text-sm text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-[#5E5046]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="writer@example.com"
              className="w-full rounded-xl border border-[#E7DFD3] bg-white px-3.5 py-2 text-sm text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#5E5046]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E7DFD3] bg-white px-3.5 py-2 text-sm text-[#231B15] focus:border-[#8B5A3C] focus:outline-none"
            />
          </div>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[#8B5A3C] py-2.5 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#70452C] disabled:opacity-60"
          >
            {busy ? "Please wait…" : mode === "login" ? "Sign In" : "Create Salon Account"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-[#5E5046]">
          {mode === "login" ? "New to ArtHive?" : "Already have an atelier?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError("");
            }}
            className="font-semibold text-[#8B5A3C] underline-offset-2 hover:underline"
          >
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}

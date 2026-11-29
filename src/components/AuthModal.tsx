"use client";

import { useState } from "react";
import { X, Loader2, Lock, Mail, User } from "lucide-react";

export interface AuthUser {
  userId: string;
  name: string;
  email: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
}

export default function AuthModal({ open, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register" ? { name, email, password } : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      onSuccess(data.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040a1a]/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-sm rounded-xl border border-[#1d39c4]/40 bg-[#0b193d] p-5 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 rounded-md p-1 text-[#6b8eff] transition hover:bg-[#1d39c4]/20 hover:text-[#a9d6ff]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4">
          <p className="font-mono text-[10px] uppercase tracking-widest text-[#6b8eff]">
            Vektor Account
          </p>
          <h2 className="mt-1 text-lg font-bold text-white">
            {mode === "register" ? "Save your career progress" : "Welcome back"}
          </h2>
          <p className="mt-0.5 text-xs text-[#a9d6ff]/75">
            {mode === "register"
              ? "Create a free account to sync your roadmaps and mentor chats."
              : "Sign in to access your saved career blueprints."}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="mb-4 grid grid-cols-2 rounded-lg border border-[#1e3268] bg-[#07112b] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`rounded-md py-1.5 text-xs font-semibold transition ${
              mode === "register"
                ? "bg-[#1d39c4] text-white"
                : "text-[#a9d6ff]/70 hover:text-white"
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`rounded-md py-1.5 text-xs font-semibold transition ${
              mode === "login"
                ? "bg-[#1d39c4] text-white"
                : "text-[#a9d6ff]/70 hover:text-white"
            }`}
          >
            Sign In
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "register" && (
            <div>
              <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#a9d6ff]/80">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#6b8eff]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Akash Kumar"
                  required
                  className="w-full rounded-lg border border-[#1e3268] bg-[#07112b] py-2 pl-8 pr-3 text-xs text-white placeholder-[#a9d6ff]/35 outline-none focus:border-[#6b8eff]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#a9d6ff]/80">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#6b8eff]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-lg border border-[#1e3268] bg-[#07112b] py-2 pl-8 pr-3 text-xs text-white placeholder-[#a9d6ff]/35 outline-none focus:border-[#6b8eff]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#a9d6ff]/80">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#6b8eff]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                minLength={6}
                required
                className="w-full rounded-lg border border-[#1e3268] bg-[#07112b] py-2 pl-8 pr-3 text-xs text-white placeholder-[#a9d6ff]/35 outline-none focus:border-[#6b8eff]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1d39c4] py-2.5 text-xs font-semibold text-white transition hover:bg-[#2748e0] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {mode === "register" ? "Creating account..." : "Signing in..."}
              </>
            ) : mode === "register" ? (
              "Create Free Account"
            ) : (
              "Sign In"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
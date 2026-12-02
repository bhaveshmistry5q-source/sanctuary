"use client";

import { friendlyError } from "@/lib/errors";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
  console.error("Supabase Error:", error.message);
  setError(friendlyError(error.message));
  setLoading(false);
}
 else {
      router.push("/sanctuary");
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#1F1812] px-6 py-8 text-[#F2E4C9]">
      {/* Warm ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3
                   h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2
                   rounded-full bg-[#D9A441]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 right-0
                   h-[24rem] w-[24rem]
                   rounded-full bg-[#C97F6B]/8 blur-3xl"
      />

      {/* Subtle grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <section className="relative z-10 w-full max-w-sm">
        {/* Header */}
        <div className="text-center">
          <p className="font-mono-retro text-[10px] font-medium uppercase tracking-[0.42em] text-[#D9A441]">
            Sanctuary
          </p>

          <h1 className="font-serif-vintage mt-4 text-5xl font-medium leading-[1] tracking-[-0.02em] text-[#F2E4C9] sm:text-6xl">
  Welcome back.
</h1>

          <p className="font-handwriting mt-3 text-2xl leading-[1.3] text-[#A89678]">
            Some places are entered
            <br />
            quietly.
          </p>
        </div>

        {/* Divider */}
        <div className="my-7 flex items-center justify-center gap-4">
          <span className="h-px w-12 bg-[#4A3A2A]" />
          <span className="text-xs text-[#D9A441]">✦</span>
          <span className="h-px w-12 bg-[#4A3A2A]" />
        </div>

        {/* Login card */}
        <div className="rounded-2xl border border-[#4A3A2A] bg-[#2B211A] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.4)]">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="font-mono-retro mb-1.5 block text-[10px] uppercase tracking-[0.22em] text-[#A89678]"
              >
                Your email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="bhavii@sanctuary.com"
                className="w-full rounded-xl border border-[#4A3A2A]
                           bg-[#1F1812] px-4 py-2.5 text-sm
                           text-[#F2E4C9] outline-none
                           placeholder:text-[#6B5A48]
                           focus:border-[#D9A441]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="font-mono-retro mb-1.5 block text-[10px] uppercase tracking-[0.22em] text-[#A89678]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#4A3A2A]
                           bg-[#1F1812] px-4 py-2.5 text-sm
                           text-[#F2E4C9] outline-none
                           placeholder:text-[#6B5A48]
                           focus:border-[#D9A441]"
              />
            </div>

            {error && (
              <p className="text-center text-xs text-[#C97F6B]">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="font-mono-retro group w-full rounded-full
                         border border-[#D9A441] bg-transparent
                         px-5 py-3 text-[11px] font-medium
                         uppercase tracking-[0.22em] text-[#D9A441]
                         transition-all duration-500
                         hover:bg-[#D9A441] hover:text-[#1F1812]
                         hover:tracking-[0.28em]
                         disabled:opacity-40"
            >
              {loading ? "Entering..." : "Enter softly"}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="font-mono-retro mt-6 text-center text-[9px] uppercase tracking-[0.3em] text-[#6B5A48]">
          only two people know the way in
        </p>
      </section>
    </main>
  );
}
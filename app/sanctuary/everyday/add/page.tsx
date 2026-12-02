"use client";

import { friendlyError } from "@/lib/errors";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AddEverydayPage() {
  const router = useRouter();
  const supabase = createClient();

  const [tag, setTag] = useState("");
  const [title, setTitle] = useState("");
  const [quote, setQuote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!tag.trim() || !title.trim()) return;

    setSaving(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("You are not logged in.");
      setSaving(false);
      return;
    }

    const { error: insertError } = await supabase.from("everyday").insert({
      tag: tag.trim().toUpperCase(),
      title: title.trim(),
      quote: quote.trim() || null,
      uploaded_by: user.id,
    });

    if (insertError) {
      setError(friendlyError(insertError.message));
      setSaving(false);
      return;
    }

    router.push("/sanctuary/everyday");
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#1F1812] px-5 py-10 text-[#F2E4C9]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D9A441]/6 blur-3xl"
      />

      <section className="relative z-10 w-full max-w-md rounded-2xl border border-[#4A3A2A] bg-[#2B211A] p-7 shadow-[0_20px_60px_rgba(0,0,0,0.5)] sm:p-8">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="font-mono-retro text-[9px] uppercase tracking-[0.28em] text-[#C97F6B]">
              New Everyday
            </p>
            <h1 className="font-serif-vintage mt-2 text-3xl italic text-[#D9A441]">
              Add a moment
            </h1>
          </div>
          <button
            type="button"
            onClick={() => router.push("/sanctuary/everyday")}
            aria-label="Close"
            className="text-lg text-[#6B5A48] transition-colors hover:text-[#D9A441]"
          >
            ✕
          </button>
        </div>

        <div className="mb-6 h-px w-full bg-[#4A3A2A]" />

        <div className="space-y-5">
          <div>
            <label
              htmlFor="tag"
              className="font-mono-retro mb-2 block text-[10px] uppercase tracking-[0.22em] text-[#A89678]"
            >
              Tag
            </label>
            <input
              id="tag"
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="NO SLEEP CLUB"
              className="font-mono-retro w-full rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-sm uppercase tracking-wider text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>

          <div>
            <label
              htmlFor="title"
              className="font-mono-retro mb-2 block text-[10px] uppercase tracking-[0.22em] text-[#A89678]"
            >
              Heading
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Aakhri raat ni drama..."
              className="font-serif-vintage w-full rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-base text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>

          <div>
            <label
              htmlFor="quote"
              className="font-mono-retro mb-2 block text-[10px] uppercase tracking-[0.22em] text-[#A89678]"
            >
              About
            </label>
            <textarea
              id="quote"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              rows={5}
              placeholder="Aa moment vishe thoda shabd..."
              className="font-serif-vintage w-full resize-none rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-base leading-7 text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 text-center text-xs text-[#C97F6B]">{error}</p>
        )}

        <div className="mt-7 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/sanctuary/everyday")}
            disabled={saving}
            className="font-mono-retro flex-1 rounded-lg border border-[#4A3A2A] px-4 py-3 text-[10px] uppercase tracking-[0.2em] text-[#A89678] transition-all hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!title.trim() || !tag.trim() || saving}
            className="font-mono-retro flex-1 rounded-lg bg-[#D9A441] px-4 py-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#1F1812] transition-all hover:bg-[#E8B761] disabled:opacity-40"
          >
            {saving ? "Saving..." : "Add"}
          </button>
        </div>
      </section>
    </main>
  );
}
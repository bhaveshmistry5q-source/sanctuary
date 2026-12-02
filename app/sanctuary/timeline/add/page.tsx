"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/errors";

export default function AddMilestonePage() {
  const router = useRouter();
  const supabase = createClient();

  const [date, setDate] = useState("");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!date || !title.trim()) return;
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

    const { error: insertError } = await supabase.from("milestones").insert({
      date,
      title: title.trim(),
      note: note.trim() || null,
      uploaded_by: user.id,
    });

    if (insertError) {
      setError(friendlyError(insertError.message));
      setSaving(false);
      return;
    }

    router.push("/sanctuary/timeline");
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
              New Milestone
            </p>
            <h1 className="font-serif-vintage mt-2 text-3xl italic text-[#D9A441]">
              Add to the path
            </h1>
          </div>
          <button
            type="button"
            onClick={() => router.push("/sanctuary/timeline")}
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
              htmlFor="date"
              className="font-mono-retro mb-2 block text-[10px] uppercase tracking-[0.22em] text-[#A89678]"
            >
              Date
            </label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="font-serif-vintage w-full rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-sm text-[#F2E4C9] outline-none focus:border-[#D9A441]"
              style={{ colorScheme: "dark" }}
            />
            <p className="font-handwriting mt-2 text-sm text-[#6B5A48]">
              Date pramane timeline ma automatic jagya male.
            </p>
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
              placeholder="A few words..."
              className="font-serif-vintage w-full rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-base text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>

          <div>
            <label
              htmlFor="note"
              className="font-mono-retro mb-2 block text-[10px] uppercase tracking-[0.22em] text-[#A89678]"
            >
              About
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder="A few words about this moment..."
              className="font-serif-vintage w-full resize-none rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-base leading-6 text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 text-center text-xs text-[#C97F6B]">{error}</p>
        )}

        <div className="mt-7 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/sanctuary/timeline")}
            disabled={saving}
            className="font-mono-retro flex-1 rounded-lg border border-[#4A3A2A] px-4 py-3 text-[10px] uppercase tracking-[0.2em] text-[#A89678] transition-all hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!title.trim() || !date || saving}
            className="font-mono-retro flex-1 rounded-lg bg-[#D9A441] px-4 py-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#1F1812] transition-all hover:bg-[#E8B761] disabled:opacity-40"
          >
            {saving ? "Saving..." : "Add"}
          </button>
        </div>
      </section>
    </main>
  );
}
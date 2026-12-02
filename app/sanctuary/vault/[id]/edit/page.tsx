"use client";

import { friendlyError } from "@/lib/errors";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function EditAlbumPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("albums")
        .select("title, note, location")
        .eq("id", id)
        .single();

      if (error || !data) {
        setError("Album not found.");
        setLoading(false);
        return;
      }

      setTitle(data.title ?? "");
      setNote(data.note ?? "");
      setLocation(data.location ?? "");
      setLoading(false);
    };

    load();
  }, [id, supabase]);

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    setError("");

    const { error: updateError } = await supabase
      .from("albums")
      .update({
        title: title.trim(),
        note: note.trim() || null,
        location: location.trim() || null,
      })
      .eq("id", id);

    if (updateError) {
      setError(friendlyError(updateError.message));
      setSaving(false);
      return;
    }

    router.push(`/sanctuary/vault/${id}`);
router.refresh();
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#1F1812] text-[#A89678]">
        <p className="font-serif-vintage text-base italic">Loading...</p>
      </main>
    );
  }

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
              Edit Album
            </p>
            <h1 className="font-serif-vintage mt-2 text-3xl italic text-[#D9A441]">
              Update this memory
            </h1>
          </div>
          <button
            type="button"
            onClick={() => router.push(`/sanctuary/vault/${id}`)}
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
              htmlFor="title"
              className="font-mono-retro mb-2 block text-[10px] uppercase tracking-[0.22em] text-[#A89678]"
            >
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="font-serif-vintage w-full rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-sm text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="font-mono-retro mb-2 block text-[10px] uppercase tracking-[0.22em] text-[#A89678]"
            >
              Location
            </label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Optional"
              className="font-mono-retro w-full rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-xs uppercase tracking-wider text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>

          <div>
            <label
              htmlFor="note"
              className="font-mono-retro mb-2 block text-[10px] uppercase tracking-[0.22em] text-[#A89678]"
            >
              Story / Note
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder="Optional"
              className="font-serif-vintage w-full resize-none rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-sm leading-6 text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 text-center text-xs text-[#C97F6B]">{error}</p>
        )}

        <div className="mt-7 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push(`/sanctuary/vault/${id}`)}
            disabled={saving}
            className="font-mono-retro flex-1 rounded-lg border border-[#4A3A2A] px-4 py-3 text-[10px] uppercase tracking-[0.2em] text-[#A89678] transition-all hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!title.trim() || saving}
            className="font-mono-retro flex-1 rounded-lg bg-[#D9A441] px-4 py-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#1F1812] transition-all hover:bg-[#E8B761] disabled:opacity-40"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </section>
    </main>
  );
}
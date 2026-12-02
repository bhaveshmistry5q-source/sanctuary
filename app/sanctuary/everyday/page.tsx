"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/errors";

type Mini = { id: string; tag: string; title: string; quote: string | null; created_at: string; };

export default function EverydayPage() {
  const router = useRouter();
  const supabase = createClient();

  const [minis, setMinis] = useState<Mini[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // ડિલીટ સ્ટેટ્સ
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadMinis = async () => {
    const { data, error } = await supabase.from("everyday").select("id, tag, title, quote, created_at").order("created_at", { ascending: false });
    if (error) setError(friendlyError(error.message));
    else setMinis(data ?? []);
    setLoading(false);
  };

  useEffect(() => { loadMinis(); }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    await supabase.from("everyday").delete().eq("id", deleteId);
    setMinis((prev) => prev.filter((m) => m.id !== deleteId));
    setDeleting(false);
    setDeleteId(null);
    setMenuOpenId(null);
  };

  return (
    <main className="min-h-screen bg-[#1F1812] px-5 py-8 text-[#F2E4C9] sm:px-8">
      <section className="mx-auto w-full max-w-4xl">
        <header className="mb-8 flex items-center justify-between">
          <button onClick={() => router.push("/sanctuary")} className="font-mono-retro text-[10px] uppercase tracking-[0.22em] text-[#D9A441]">← Sanctuary</button>
          <button onClick={() => router.push("/sanctuary/everyday/add")} className="font-mono-retro rounded-full border border-[#D9A441] px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#D9A441]">+ Add</button>
        </header>

        <div className="text-center">
          <p className="font-mono-retro inline-block rounded-full border border-[#4A3A2A] px-4 py-1 text-[10px] uppercase tracking-[0.22em] text-[#C97F6B]">⚡ The Days In Between</p>
          <h1 className="font-serif-vintage mt-5 text-5xl italic tracking-[-0.025em] sm:text-6xl">Everyday Us.</h1>
          <p className="font-serif-vintage mx-auto mt-5 max-w-xl text-base leading-7 text-[#A89678]">Moti memories vachche, aa nani moments j toh aapdi story ne apni banave chhe.</p>
        </div>

        <div className="my-14 flex items-center gap-4"><span className="h-px flex-1 bg-[#4A3A2A]" /><span className="text-xs text-[#D9A441]">✦</span><span className="h-px flex-1 bg-[#4A3A2A]" /></div>

        {loading && <p className="py-16 text-center italic text-[#A89678]">Loading...</p>}
        {error && <p className="py-8 text-center text-xs text-[#C97F6B]">{error}</p>}

        {!loading && minis.length === 0 && (
           <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-[#4A3A2A] bg-[#2B211A]/40 p-12 text-center text-[#D9A441]">
            <p className="font-serif-vintage text-2xl italic">No everyday moments yet.</p>
          </div>
        )}

        {!loading && minis.length > 0 && (
          <section className="space-y-5">
            {minis.map((m, index) => (
              <article key={m.id} className="relative overflow-hidden rounded-2xl border border-[#4A3A2A] bg-[#2B211A] p-6 sm:p-7">
                
                <div className="mb-4 flex flex-wrap items-center gap-3 text-[9px] uppercase tracking-[0.18em]">
                  <span className="rounded-md bg-[#D9A441]/15 px-2 py-1 text-[#D9A441]">{m.tag}</span>
                  <span className="ml-auto font-mono-retro text-[#6B5A48]">#{String(minis.length - index).padStart(2, "0")}</span>
                  
                  {/* ⋯ મેનુ (3 ડોટ્સ) */}
                  <div className="relative ml-2">
                    <button onClick={() => setMenuOpenId(menuOpenId === m.id ? null : m.id)} className="text-[#A89678] hover:text-[#D9A441] text-lg leading-none">⋯</button>
                    {menuOpenId === m.id && (
                      <div className="absolute right-0 top-6 z-50 w-28 rounded-lg border border-[#4A3A2A] bg-[#1F1812] p-1 shadow-xl">
                        <button onClick={() => { setDeleteId(m.id); setMenuOpenId(null); }} className="w-full rounded px-3 py-2 text-left font-mono-retro text-[9px] uppercase text-[#C97F6B] hover:bg-[#2B211A]">🗑 Delete</button>
                      </div>
                    )}
                  </div>
                </div>

                <h2 className="font-serif-vintage text-2xl leading-tight sm:text-3xl">{m.title}</h2>
                {m.quote && <p className="font-serif-vintage mt-4 text-base italic leading-7 text-[#A89678]">"{m.quote}"</p>}
                
                <div className="mt-6 flex items-center justify-between border-t border-[#4A3A2A] pt-4 text-[9px] uppercase tracking-[0.18em]">
                  <span className="font-mono-retro text-[#6B5A48]">Stamp: CHAOS APPROVED</span>
                  <span className="font-mono-retro text-[#D9A441]">✦ VAIDUU & YOU</span>
                </div>
              </article>
            ))}
          </section>
        )}
      </section>

      {/* ડિલીટ પોપ-અપ */}
      {deleteId && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/80 px-6" onClick={() => !deleting && setDeleteId(null)}>
          <div className="w-full max-w-sm rounded-2xl border border-[#4A3A2A] bg-[#2B211A] p-6" onClick={(e) => e.stopPropagation()}>
            <p className="font-mono-retro text-[9px] uppercase tracking-[0.28em] text-[#C97F6B]">Delete Moment</p>
            <h2 className="font-serif-vintage mt-3 text-2xl text-[#F2E4C9]">Remove this memory?</h2>
            <div className="mt-6 flex items-center gap-3">
              <button onClick={() => setDeleteId(null)} disabled={deleting} className="font-mono-retro flex-1 rounded-lg border border-[#4A3A2A] py-3 text-[10px] text-[#A89678]">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="font-mono-retro flex-1 rounded-lg bg-[#C97F6B] py-3 text-[10px] text-[#1F1812]">{deleting ? "Wait..." : "Delete"}</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

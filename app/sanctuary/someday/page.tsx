"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/errors";

type Wish = { id: string; title: string; tag: string; done: boolean; };

export default function SomedayPage() {
  const router = useRouter();
  const supabase = createClient();

  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newWish, setNewWish] = useState("");
  const [adding, setAdding] = useState(false);
  
  // ડિલીટ કરવા માટેના સ્ટેટ્સ
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadWishes = async () => {
    const { data, error } = await supabase.from("wishes").select("id, title, tag, done").order("created_at", { ascending: true });
    if (error) setError(friendlyError(error.message));
    else setWishes(data ?? []);
    setLoading(false);
  };

  useEffect(() => { loadWishes(); }, []);

  const toggle = async (id: string, current: boolean) => {
    setWishes((prev) => prev.map((w) => (w.id === id ? { ...w, done: !current } : w)));
    await supabase.from("wishes").update({ done: !current }).eq("id", id);
  };

  const addWish = async () => {
    if (!newWish.trim()) return;
    setAdding(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return setAdding(false);

    const { data, error } = await supabase.from("wishes").insert({ title: newWish.trim(), tag: "Someday", done: false, uploaded_by: user.id }).select().single();
    if (error) setError(friendlyError(error.message));
    else if (data) { setWishes((prev) => [...prev, data]); setNewWish(""); }
    setAdding(false);
  };

  // ડિલીટ ફંક્શન
  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    await supabase.from("wishes").delete().eq("id", deleteId);
    setWishes((prev) => prev.filter((w) => w.id !== deleteId));
    setDeleting(false);
    setDeleteId(null);
    setMenuOpenId(null);
  };

  const completed = wishes.filter((w) => w.done).length;

  return (
    <main className="min-h-screen bg-[#1F1812] px-5 py-8 text-[#F2E4C9] sm:px-8">
      <section className="mx-auto w-full max-w-4xl">
        <header>
          <button onClick={() => router.push("/sanctuary")} className="font-mono-retro mb-8 text-[10px] uppercase tracking-[0.22em] text-[#D9A441]">← Sanctuary</button>
          <p className="font-mono-retro text-[10px] uppercase tracking-[0.3em] text-[#C97F6B]">Canvas · Someday</p>
          <h1 className="font-serif-vintage mt-3 text-5xl tracking-[-0.025em] sm:text-6xl">Someday.</h1>
          <p className="font-serif-vintage mt-5 max-w-xl text-lg leading-8 text-[#A89678]">Aapda "ek divas karishu" plans, cute escapes, ane thoda overdramatic dreams.</p>
        </header>

        <div className="my-14 flex items-center gap-4"><span className="h-px flex-1 bg-[#4A3A2A]" /><span className="text-xs text-[#D9A441]">✦</span><span className="h-px flex-1 bg-[#4A3A2A]" /></div>

        <div className="mb-8 flex items-center justify-between">
          <p className="font-mono-retro text-[10px] uppercase tracking-[0.22em] text-[#A89678]">Our Someday List</p>
          <span className="font-mono-retro rounded-full border border-[#4A3A2A] px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-[#D9A441]">{completed} / {wishes.length} completed</span>
        </div>

        <div className="mb-6 flex gap-3">
          <input type="text" value={newWish} onChange={(e) => setNewWish(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addWish()} placeholder="Add your next little 'forever' plan..." className="font-serif-vintage flex-1 rounded-xl border border-[#4A3A2A] bg-[#2B211A] px-4 py-3 text-base text-[#F2E4C9] outline-none" />
          <button onClick={addWish} disabled={!newWish.trim() || adding} className="font-mono-retro rounded-xl bg-[#D9A441] px-6 py-3 text-[11px] font-medium uppercase text-[#1F1812]">+ Add</button>
        </div>

        {loading && <p className="py-16 text-center italic text-[#A89678]">Loading...</p>}
        {error && <p className="py-8 text-center text-xs text-[#C97F6B]">{error}</p>}

        {!loading && wishes.length === 0 && (
          <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-[#4A3A2A] bg-[#2B211A]/40 p-12 text-center text-[#D9A441]">
            <p className="font-serif-vintage text-2xl italic">No plans yet.</p>
          </div>
        )}

        {!loading && wishes.length > 0 && (
          <ul className="space-y-3">
            {wishes.map((w) => (
              <li key={w.id} className="group relative flex items-center gap-4 rounded-xl border border-[#4A3A2A] bg-[#2B211A] p-5">
                <button onClick={() => toggle(w.id, w.done)} className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${w.done ? "border-[#D9A441] bg-[#D9A441]" : "border-[#6B5A48]"}`}>
                  {w.done && <span className="text-xs text-[#1F1812]">✓</span>}
                </button>
                <span className={`font-serif-vintage flex-1 text-base ${w.done ? "text-[#6B5A48] line-through" : "text-[#F2E4C9]"}`}>{w.title}</span>
                <span className="font-mono-retro rounded-md border border-[#4A3A2A] px-3 py-1 text-[9px] uppercase text-[#A89678] hidden sm:block">{w.tag}</span>
                
                {/* ⋯ મેનુ (3 ડોટ્સ) */}
                <div className="relative">
                  <button onClick={() => setMenuOpenId(menuOpenId === w.id ? null : w.id)} className="px-2 text-[#A89678] hover:text-[#D9A441] text-lg">⋯</button>
                  {menuOpenId === w.id && (
                    <div className="absolute right-0 top-8 z-50 w-28 rounded-lg border border-[#4A3A2A] bg-[#1F1812] p-1 shadow-xl">
                      <button onClick={() => { setDeleteId(w.id); setMenuOpenId(null); }} className="w-full rounded px-3 py-2 text-left font-mono-retro text-[9px] uppercase text-[#C97F6B] hover:bg-[#2B211A]">🗑 Delete</button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ડિલીટ પોપ-અપ */}
      {deleteId && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/80 px-6" onClick={() => !deleting && setDeleteId(null)}>
          <div className="w-full max-w-sm rounded-2xl border border-[#4A3A2A] bg-[#2B211A] p-6" onClick={(e) => e.stopPropagation()}>
            <p className="font-mono-retro text-[9px] uppercase tracking-[0.28em] text-[#C97F6B]">Delete Plan</p>
            <h2 className="font-serif-vintage mt-3 text-2xl text-[#F2E4C9]">Remove this wish?</h2>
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

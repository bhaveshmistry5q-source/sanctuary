"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/errors";

type Album = {
  id: string;
  title: string;
  note: string | null;
  location: string | null;
  cover_file_url: string | null;
  created_at: string;
  album_files: { count: number }[];
};

export default function VaultPage() {
  const router = useRouter();
  const supabase = createClient();

  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAlbums = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("albums")
      .select("id, title, note, location, cover_file_url, created_at, album_files(count)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("LOAD ERROR:", error);
      setError(friendlyError(error.message));
    } else {
      setAlbums((data as Album[]) ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAlbums();
    const onFocus = () => loadAlbums();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [supabase]);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);

    const { data: files } = await supabase.from("album_files").select("file_path").eq("album_id", deleteId);
    if (files && files.length > 0) {
      const paths = files.map((f) => f.file_path).filter(Boolean) as string[];
      if (paths.length > 0) await supabase.storage.from("vault").remove(paths);
    }

    const { error } = await supabase.from("albums").delete().eq("id", deleteId);
    
    if (error) {
      alert(friendlyError(error.message));
      setDeleting(false);
      return;
    }

    setAlbums((prev) => prev.filter((a) => a.id !== deleteId));
    setDeleting(false);
    setDeleteId(null);
    setMenuOpenId(null);
  };

  return (
    <main className="min-h-screen bg-[#1F1812] px-5 py-8 text-[#F2E4C9] sm:px-8">
      <section className="mx-auto w-full max-w-6xl">
        <header className="flex items-start justify-between gap-6">
          <div>
            <button onClick={() => router.push("/sanctuary")} className="font-mono-retro mb-8 text-[10px] uppercase tracking-[0.22em] text-[#D9A441] hover:text-[#F2E4C9]">
              ← Sanctuary
            </button>
            <p className="font-mono-retro text-[10px] uppercase tracking-[0.3em] text-[#C97F6B]">Archive · Memory Vault</p>
            <h1 className="font-serif-vintage mt-3 text-5xl tracking-[-0.025em] sm:text-6xl">The Memory Vault.</h1>
            <p className="font-serif-vintage mt-5 max-w-xl text-lg leading-8 text-[#A89678]">
              Ketlak moments jivava mate hoy, ane ketlak sambhaline rakhva mate.
            </p>
          </div>
          <button onClick={() => router.push("/sanctuary/add")} className="font-mono-retro mt-10 hidden rounded-full border border-[#D9A441] px-5 py-3 text-[10px] uppercase tracking-[0.18em] text-[#D9A441] hover:bg-[#D9A441] hover:text-[#1F1812] sm:block">
            + Save a tiny forever
          </button>
        </header>

        <div className="my-14 flex items-center gap-4">
          <span className="h-px flex-1 bg-[#4A3A2A]" />
          <span className="text-xs text-[#D9A441]">✦</span>
          <span className="h-px flex-1 bg-[#4A3A2A]" />
        </div>

        {loading && <p className="py-16 text-center font-serif-vintage italic text-[#A89678]">Loading your little forevers...</p>}
        {error && <p className="py-16 text-center font-mono-retro text-xs text-[#C97F6B]">Error: {error}</p>}

        {!loading && !error && albums.length === 0 && (
          <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-[#4A3A2A] bg-[#2B211A]/40 p-12 text-center">
            <p className="font-serif-vintage text-2xl italic text-[#D9A441]">No tiny forever saved yet.</p>
            <p className="font-serif-vintage mt-4 text-base text-[#A89678]">Tap 'Save a tiny forever' above to pin your first memory.</p>
          </div>
        )}

        {!loading && albums.length > 0 && (
          <section className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album, index) => {
              const count = album.album_files?.[0]?.count ?? 0;
              return (
                <div key={album.id} className="group relative block w-full text-left" style={{ transform: `rotate(${index % 2 === 0 ? -1 : 1}deg)` }}>
                  <div className="absolute inset-0 -translate-x-2 translate-y-2 rotate-[-2deg] rounded-sm border border-[#4A3A2A] bg-[#2B211A]" />
                  <div className="absolute inset-0 translate-x-2 translate-y-1 rotate-[2deg] rounded-sm border border-[#4A3A2A] bg-[#34271D]" />

                  <article className="relative overflow-hidden rounded-sm border border-[#4A3A2A] bg-[#2B211A] p-3 transition duration-500 group-hover:-translate-y-2 group-hover:rotate-0">
                    
                    <div className="absolute right-3 top-3 z-30">
                      <button
                        onClick={(e) => { e.stopPropagation(); setMenuOpenId(menuOpenId === album.id ? null : album.id); }}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1F1812]/80 text-[#A89678] backdrop-blur-sm hover:text-[#D9A441]"
                      >
                        ⋯
                      </button>
                      
                      {menuOpenId === album.id && (
                        <div className="absolute right-0 top-8 z-50 w-28 overflow-hidden rounded-lg border border-[#4A3A2A] bg-[#2B211A] shadow-xl">
                          <button
                            onClick={(e) => { e.stopPropagation(); setDeleteId(album.id); setMenuOpenId(null); }}
                            className="w-full px-3 py-2 text-left font-mono-retro text-[9px] uppercase tracking-[0.16em] text-[#C97F6B] hover:bg-[#1F1812]"
                          >
                            🗑 Delete
                          </button>
                        </div>
                      )}
                    </div>

                    <div onClick={() => router.push(`/sanctuary/vault/${album.id}`)} className="cursor-pointer">
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#1F1812]">
                        {album.cover_file_url ? (
                          <img src={album.cover_file_url} alt={album.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#6B5A48]">No Cover</div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />
                        <div className="absolute right-3 top-3 border border-white/20 bg-black/40 px-2.5 py-1.5 backdrop-blur-sm">
                          <span className="font-mono-retro text-[9px] tracking-wider text-[#F2E4C9]">{count} PIECES</span>
                        </div>
                        {album.location && (
                          <div className="absolute bottom-3 left-3">
                            <span className="font-mono-retro text-[9px] tracking-[0.2em] text-[#D9A441]">{album.location}</span>
                          </div>
                        )}
                      </div>

                      <div className="px-2 pb-2 pt-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-serif-vintage text-2xl leading-tight">{album.title}</h3>
                            {album.note && <p className="font-handwriting mt-1 text-lg leading-snug text-[#A89678]">{album.note}</p>}
                          </div>
                          <span className="mt-1 whitespace-nowrap font-mono-retro text-[9px] text-[#6B5A48]">{formatDate(album.created_at)}</span>
                        </div>
                        <div className="mt-5 flex items-center justify-between border-t border-[#4A3A2A] pt-3">
                          <span className="font-mono-retro text-[9px] tracking-wider text-[#6B5A48]">{count} MEMORIES</span>
                          <span className="font-serif-vintage text-sm text-[#D9A441]">Open →</span>
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </section>
        )}
        
        {/* આ મોબાઈલ માટેનું એડ બટન હતું જે ગાયબ થઈ ગયું હતું */}
        <button
          onClick={() => router.push("/sanctuary/add")}
          className="font-mono-retro mt-8 w-full rounded-xl border border-[#D9A441] px-5 py-4 text-[10px] uppercase tracking-[0.18em] text-[#D9A441] sm:hidden"
        >
          + Save a tiny forever
        </button>

        <div className="py-16 text-center">
          <p className="font-serif-vintage text-lg italic text-[#A89678]">Polaroids, tiny voice notes, and all the moments that made my heart quietly fall for you.</p>
        </div>
      </section>

      {deleteId && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/80 px-6" onClick={() => !deleting && setDeleteId(null)}>
          <div className="w-full max-w-sm rounded-2xl border border-[#4A3A2A] bg-[#2B211A] p-6" onClick={(e) => e.stopPropagation()}>
            <p className="font-mono-retro text-[9px] uppercase tracking-[0.28em] text-[#C97F6B]">Delete Album</p>
            <h2 className="font-serif-vintage mt-3 text-2xl text-[#F2E4C9]">Remove this memory?</h2>
            <p className="font-serif-vintage mt-3 text-sm text-[#A89678]">Aa badhi photos ane videos kaya mate pan delete thai jase.</p>
            <div className="mt-6 flex items-center gap-3">
              <button onClick={() => setDeleteId(null)} disabled={deleting} className="font-mono-retro flex-1 rounded-lg border border-[#4A3A2A] px-4 py-3 text-[10px] text-[#A89678]">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="font-mono-retro flex-1 rounded-lg bg-[#C97F6B] px-4 py-3 text-[10px] text-[#1F1812]">{deleting ? "Wait..." : "Delete"}</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

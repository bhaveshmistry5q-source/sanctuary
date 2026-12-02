"use client";

import { friendlyError } from "@/lib/errors";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import AudioPlayer from "../../components/AudioPlayer";
import VideoPlayer from "../../components/VideoPlayer";

type Album = {
  id: string;
  title: string;
  note: string | null;
  location: string | null;
  created_at: string;
};

type AlbumFile = {
  id: string;
  type: "photo" | "video" | "voice";
  file_url: string;
  caption: string | null;
  display_order: number;
};

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="m6 6 12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M8 5v14l11-7L8 5Z" fill="currentColor" />
    </svg>
  );
}

export default function AlbumDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const supabase = createClient();

  const [album, setAlbum] = useState<Album | null>(null);
  const [files, setFiles] = useState<AlbumFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<AlbumFile | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
const [deleting, setDeleting] = useState(false);
const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    const load = async () => {
      // Load album
      const { data: albumData, error: albumError } = await supabase
        .from("albums")
        .select("id, title, note, location, created_at")
        .eq("id", id)
        .single();

      if (albumError || !albumData) {
        setError("This memory could not be found.");
        setLoading(false);
        return;
      }

      // Load files
      const { data: filesData, error: filesError } = await supabase
        .from("album_files")
        .select("id, type, file_url, caption, display_order")
        .eq("album_id", id)
        .order("display_order", { ascending: true });

      if (filesError) {
        setError(friendlyError(filesError.message));
        setLoading(false);
        return;
      }

      setAlbum(albumData);
      setFiles(filesData ?? []);
      setLoading(false);
    };

    load();
  }, [id, supabase]);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
      .toUpperCase();
  };

  const handleDelete = async () => {
  setDeleting(true);

  try {
    // 1. Get all files to delete from storage
    const { data: filesData, error: fetchError } = await supabase
      .from("album_files")
      .select("file_path")
      .eq("album_id", id);

    console.log("📁 Files to delete:", filesData);
    console.log("📁 Fetch error:", fetchError);

    // 2. Delete files from storage
    if (filesData && filesData.length > 0) {
      const paths = filesData
        .map((f) => f.file_path)
        .filter(Boolean) as string[];

      console.log("📁 Paths:", paths);

      if (paths.length > 0) {
        const { data: removed, error: removeError } = await supabase.storage
          .from("vault")
          .remove(paths);

        console.log("🗑 Storage removed:", removed);
        console.log("🗑 Storage error:", removeError);

        if (removeError) {
          console.error("STORAGE DELETE FAILED:", removeError.message);
        }
      }
    }

    // 3. Delete album (files auto-delete via cascade)
    const { error } = await supabase
      .from("albums")
      .delete()
      .eq("id", id);

    console.log("🗑 Album delete error:", error);

    if (error) {
      console.error("DELETE ERROR:", error);
      setDeleting(false);
      return;
    }

    router.push("/sanctuary/vault");
router.refresh();
  } catch (err) {
    console.error("UNEXPECTED ERROR:", err);
    setDeleting(false);
  }
};
  const photos = files.filter((f) => f.type === "photo").length;
  const videos = files.filter((f) => f.type === "video").length;
  const voices = files.filter((f) => f.type === "voice").length;

  if (loading) {
  return (
    <main className="min-h-screen bg-[#1F1812] text-[#F2E4C9]">
      <div className="mx-auto max-w-6xl animate-pulse px-5 py-6 md:px-10 md:py-10">
        {/* Header */}
        <div className="mb-10 flex items-center justify-between border-b border-[#4A3A2A] pb-5">
          <div className="h-3 w-16 rounded bg-[#34271D]" />
          <div className="flex items-center gap-4">
            <div className="h-3 w-20 rounded bg-[#34271D]" />
            <div className="h-8 w-8 rounded-full bg-[#34271D]" />
          </div>
        </div>

        {/* Title area */}
        <div className="mb-12 max-w-3xl">
          <div className="h-3 w-32 rounded bg-[#34271D]" />
          <div className="mt-4 h-12 w-2/3 rounded bg-[#34271D]" />
          <div className="mt-5 h-8 w-1/2 rounded bg-[#34271D]/60" />
          <div className="mt-6 h-3 w-40 rounded bg-[#34271D]/60" />
        </div>

        {/* Grid skeleton */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className={`aspect-square w-full rounded border border-[#4A3A2A] bg-[#34271D] ${
                i === 1 ? "col-span-2 row-span-2" : ""
              }`}
            />
          ))}
        </div>

        {/* Footer text */}
        <div className="py-16 text-center">
          <div className="mx-auto h-3 w-64 rounded bg-[#34271D]/60" />
        </div>
      </div>
    </main>
  );
}

  if (error || !album) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#1F1812] px-6 text-center text-[#F2E4C9]">
        <div>
          <p className="font-mono-retro text-xs tracking-[0.25em] text-[#6B5A48]">
            THE ARCHIVE
          </p>
          <h1 className="font-serif-vintage mt-4 text-4xl">
            {error || "Album not found."}
          </h1>
          <button
            onClick={() => router.push("/sanctuary/vault")}
            className="font-mono-retro mt-6 text-[10px] uppercase tracking-[0.2em] text-[#D9A441] hover:text-[#F2E4C9]"
          >
            ← Back to Vault
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#1F1812] text-[#F2E4C9]">
      <div className="mx-auto max-w-6xl px-5 py-6 md:px-10 md:py-10">
        {/* HEADER */}
        {/* HEADER */}
<div className="mb-10 flex items-center justify-between border-b border-[#4A3A2A] pb-5">
  <button
    onClick={() => router.push("/sanctuary/vault")}
    className="font-mono-retro text-[10px] uppercase tracking-[0.22em] text-[#A89678] transition-colors hover:text-[#D9A441]"
  >
    ← Vault
  </button>

  <div className="flex items-center gap-4">
    <span className="font-mono-retro text-[9px] tracking-[0.25em] text-[#6B5A48]">
      {formatDate(album.created_at)}
    </span>

    {/* Menu */}
    <div className="relative">
      <button
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Menu"
        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#4A3A2A] text-[#A89678] transition-all hover:border-[#D9A441] hover:text-[#D9A441]"
      >
        ⋯
      </button>

      {menuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setMenuOpen(false)}
          />

          {/* Menu */}
          <div className="absolute right-0 top-10 z-50 w-36 overflow-hidden rounded-lg border border-[#4A3A2A] bg-[#2B211A] shadow-2xl">
            <button
              onClick={() => {
                setMenuOpen(false);
                router.push(`/sanctuary/vault/${id}/edit`);
              }}
              className="font-mono-retro flex w-full items-center gap-3 px-4 py-3 text-left text-[10px] uppercase tracking-[0.18em] text-[#A89678] transition-colors hover:bg-[#1F1812] hover:text-[#D9A441]"
            >
              ✏️ Edit
            </button>

            <button
              onClick={() => {
                setMenuOpen(false);
                setShowDeleteConfirm(true);
              }}
              className="font-mono-retro flex w-full items-center gap-3 border-t border-[#4A3A2A] px-4 py-3 text-left text-[10px] uppercase tracking-[0.18em] text-[#C97F6B] transition-colors hover:bg-[#1F1812]"
            >
              🗑 Delete
            </button>
          </div>
        </>
      )}
    </div>
  </div>
</div>

        {/* TITLE */}
        <header className="mb-12 max-w-3xl">
          {album.location && (
            <p className="font-mono-retro text-[10px] uppercase tracking-[0.3em] text-[#D9A441]">
              {album.location}
            </p>
          )}

          <h1 className="font-serif-vintage mt-3 text-4xl leading-tight tracking-[-0.02em] sm:text-6xl">
            {album.title}
          </h1>

          {album.note && (
            <p className="font-handwriting mt-5 text-2xl leading-snug text-[#A89678] sm:text-3xl">
              "{album.note}"
            </p>
          )}

          <p className="font-mono-retro mt-6 text-[10px] uppercase tracking-[0.2em] text-[#6B5A48]">
            {photos > 0 && `${photos} ${photos === 1 ? "photo" : "photos"}`}
            {photos > 0 && (videos > 0 || voices > 0) && " · "}
            {videos > 0 && `${videos} ${videos === 1 ? "video" : "videos"}`}
            {videos > 0 && voices > 0 && " · "}
            {voices > 0 && `${voices} ${voices === 1 ? "voice" : "voices"}`}
          </p>
        </header>

        {/* EDITORIAL GRID */}
        {files.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#4A3A2A] bg-[#2B211A]/40 p-12 text-center">
            <p className="font-serif-vintage text-xl italic text-[#D9A441]">
              Nothing inside this album yet.
            </p>
          </div>
        ) : (
          <section className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {files.map((item, index) => {
              // Featured pattern: 0, 7, 12, 19... (every 7th, starting at 0)
              const featured = index % 7 === 0;

              return (
                <button
                  key={item.id}
                  onClick={() => setSelected(item)}
                  className={`group relative overflow-hidden border border-[#4A3A2A] bg-[#2B211A] text-left transition-all duration-500 hover:border-[#D9A441]/50 ${
                    featured ? "col-span-2 row-span-2" : ""
                  }`}
                >
                  <div
                    className={
                      featured ? "aspect-square" : "aspect-square"
                    }
                  >
                    {item.type === "photo" && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.file_url}
                        alt=""
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    )}

                    {item.type === "video" && (
                      <video
                        src={item.file_url}
                        muted
                        playsInline
                        className="h-full w-full object-cover"
                      />
                    )}

                    {item.type === "voice" && (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-4">
                        <span className="text-3xl">🎵</span>
                        <span className="font-mono-retro text-[9px] uppercase tracking-[0.2em] text-[#A89678]">
                          Voice Note
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />

                  {/* Video play icon */}
                  {item.type === "video" && (
                    <span className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-[#1F1812]/80 text-[#D9A441]">
                      <PlayIcon />
                    </span>
                  )}

                  {/* Voice icon */}
                  {item.type === "voice" && (
                    <span className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-[#1F1812]/80 text-[#D9A441]">
                      🎵
                    </span>
                  )}

                  {/* Caption on hover */}
                  {item.caption && (
                    <p className="font-handwriting absolute bottom-3 left-3 right-3 translate-y-2 text-lg leading-snug text-[#F2E4C9] opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                      {item.caption}
                    </p>
                  )}
                </button>
              );
            })}
          </section>
        )}

        <div className="py-16 text-center">
          <p className="font-serif-vintage text-base italic text-[#A89678]">
            Some places are kept in more than one frame.
          </p>
        </div>
      </div>

      {/* FULL SCREEN VIEWER */}
      {selected && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/95 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={() => setSelected(null)}
              className="absolute -top-12 right-0 text-[#A89678] transition-colors hover:text-[#F2E4C9]"
              aria-label="Close"
            >
              <CloseIcon />
            </button>

            {/* Media */}
            {selected.type === "photo" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selected.file_url}
                alt=""
                className="mx-auto max-h-[82vh] max-w-full object-contain"
              />
            )}

            {selected.type === "video" && (
              <div className="mx-auto max-h-[82vh] max-w-full">
                <VideoPlayer src={selected.file_url} />
              </div>
            )}

            {selected.type === "voice" && (
              <div className="mx-auto max-w-md rounded-2xl border border-[#4A3A2A] bg-[#2B211A] p-8">
                <AudioPlayer src={selected.file_url} />
              </div>
            )}

            {/* Caption */}
            {selected.caption && (
              <p className="font-handwriting mt-4 text-center text-xl text-[#F2E4C9]">
                {selected.caption}
              </p>
            )}
          </div>
        </div>
      )}
      {/* DELETE CONFIRMATION */}
{showDeleteConfirm && (
  <div
    className="fixed inset-0 z-[70] grid place-items-center bg-black/80 px-6"
    onClick={() => !deleting && setShowDeleteConfirm(false)}
  >
    <div
      className="w-full max-w-sm rounded-2xl border border-[#4A3A2A] bg-[#2B211A] p-6 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <p className="font-mono-retro text-[9px] uppercase tracking-[0.28em] text-[#C97F6B]">
        Delete this memory
      </p>
      <h2 className="font-serif-vintage mt-3 text-2xl">
        Is this really gone for good?
      </h2>
      <p className="font-serif-vintage mt-3 text-sm leading-6 text-[#A89678]">
        This memory, along with all its photos, videos and voice notes, will
        be removed permanently.
      </p>

      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={() => setShowDeleteConfirm(false)}
          disabled={deleting}
          className="font-mono-retro flex-1 rounded-lg border border-[#4A3A2A] px-4 py-3 text-[10px] uppercase tracking-[0.2em] text-[#A89678] transition-all hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-40"
        >
          Keep it
        </button>

        <button
          onClick={handleDelete}
          disabled={deleting}
          className="font-mono-retro flex-1 rounded-lg bg-[#C97F6B] px-4 py-3 text-[10px] font-medium uppercase tracking-[0.2em] text-[#1F1812] transition-all hover:bg-[#B36B58] disabled:opacity-40"
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </div>
  </div>
)}
    </main>
  );
}
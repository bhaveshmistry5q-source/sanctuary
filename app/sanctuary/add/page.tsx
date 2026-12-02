"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/errors";

type SelectedFile = {
  file: File;
  type: "photo" | "video" | "voice";
};

export default function AddPage() {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [location, setLocation] = useState("");
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const detectType = (file: File): "photo" | "video" | "voice" => {
    if (file.type.startsWith("image/")) return "photo";
    if (file.type.startsWith("video/")) return "video";
    return "voice";
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;

    const newFiles: SelectedFile[] = Array.from(selected).map((f) => ({
      file: f,
      type: detectType(f),
    }));

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    if (files.length === 0) {
      setError("Please add at least one photo, video, or voice note.");
      return;
    }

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

    try {
      // 1. Upload all files
      const uploaded: { type: string; path: string; url: string }[] = [];

      for (const item of files) {
        const ext = item.file.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("vault")
          .upload(fileName, item.file, { upsert: false });

        if (uploadError) {
          setError(friendlyError(uploadError.message));
          setSaving(false);
          return;
        }

        const { data: signed } = await supabase.storage
          .from("vault")
          .createSignedUrl(fileName, 60 * 60 * 24 * 365 * 10);

        uploaded.push({
          type: item.type,
          path: fileName,
          url: signed?.signedUrl ?? "",
        });
      }

      // 2. Cover = first photo, else first file
      const firstPhoto = uploaded.find((u) => u.type === "photo");
      const coverUrl = firstPhoto?.url ?? uploaded[0]?.url ?? null;

      // 3. Create album
      const { data: album, error: albumError } = await supabase
        .from("albums")
        .insert({
          title: title.trim(),
          note: note.trim() || null,
          location: location.trim() || null,
          cover_file_url: coverUrl,
          uploaded_by: user.id,
        })
        .select()
        .single();

      if (albumError || !album) {
        setError(friendlyError(albumError?.message));
        setSaving(false);
        return;
      }

      // 4. Insert all files
      const fileRows = uploaded.map((u, i) => ({
        album_id: album.id,
        type: u.type,
        file_path: u.path,
        file_url: u.url,
        display_order: i,
      }));

      const { error: filesError } = await supabase
        .from("album_files")
        .insert(fileRows);

      if (filesError) {
        setError(friendlyError(filesError.message));
        setSaving(false);
        return;
      }

      router.push("/sanctuary/vault");
    } catch (err) {
      console.error(err);
      setError("Something went wrong.");
      setSaving(false);
    }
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
              New Memory
            </p>
            <h1 className="font-serif-vintage mt-2 text-3xl italic text-[#D9A441]">
              Keep this place
            </h1>
          </div>
          <button
            type="button"
            onClick={() => router.push("/sanctuary/vault")}
            aria-label="Close"
            className="text-lg text-[#6B5A48] transition-colors hover:text-[#D9A441]"
          >
            ✕
          </button>
        </div>

        <div className="mb-6 h-px w-full bg-[#4A3A2A]" />

        <div className="space-y-5">
          {/* Title */}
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
              placeholder="Temple Trip..."
              className="font-serif-vintage w-full rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-sm text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>

          {/* Location */}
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
              placeholder="Vadodara → Temple"
              className="font-mono-retro w-full rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-xs uppercase tracking-wider text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>

          {/* Note */}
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
              rows={3}
              placeholder="A few words about this place..."
              className="font-serif-vintage w-full resize-none rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-3 text-sm leading-6 text-[#F2E4C9] outline-none placeholder:text-[#6B5A48] focus:border-[#D9A441]"
            />
          </div>

          {/* Files */}
          <div>
            <p className="font-mono-retro mb-2 text-[10px] uppercase tracking-[0.22em] text-[#A89678]">
              Photos · Videos · Voice Notes
            </p>

            <label
              htmlFor="files"
              className="font-mono-retro inline-block cursor-pointer rounded-lg border border-[#4A3A2A] bg-[#1F1812] px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-[#A89678] transition-all hover:border-[#D9A441] hover:text-[#D9A441]"
            >
              + Add Files
            </label>
            <input
              id="files"
              type="file"
              multiple
              accept="image/*,video/*,audio/*"
              onChange={handleFileSelect}
              className="hidden"
            />

            <span className="ml-3 text-xs text-[#6B5A48]">
              {files.length === 0
                ? "No files selected"
                : `${files.length} file${files.length > 1 ? "s" : ""}`}
            </span>

            {/* File list */}
            {files.length > 0 && (
              <ul className="mt-3 max-h-40 space-y-1 overflow-y-auto rounded-lg border border-[#4A3A2A] bg-[#1F1812] p-2">
                {files.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 px-2 py-1.5 text-xs"
                  >
                    <span className="text-[#D9A441]">
                      {item.type === "photo"
                        ? "📷"
                        : item.type === "video"
                        ? "🎬"
                        : "🎵"}
                    </span>
                    <span className="flex-1 truncate text-[#A89678]">
                      {item.file.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      className="text-[#6B5A48] hover:text-[#C97F6B]"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {error && (
          <p className="mt-4 text-center text-xs text-[#C97F6B]">{error}</p>
        )}

        <div className="mt-7 flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/sanctuary/vault")}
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
            {saving ? "Saving..." : "Keep this"}
          </button>
        </div>
      </section>
    </main>
  );
}
"use client";

import { useEffect, useState } from "react";

type Media = {
  id: number;
  type: "photo" | "video";
  src: string;
  caption?: string;
};

type Album = {
  title: string;
  note: string;
  date: string;
  location: string;
  media: Media[];
};

const album: Album = {
  title: "Temple Trip",
  note: "A day that deserved to be kept.",
  date: "17 · 08 · 2026",
  location: "Vadodara → Temple",
  media: [
    {
      id: 1,
      type: "photo",
      src: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1400&q=85",
      caption: "The first glimpse.",
    },
    {
      id: 2,
      type: "photo",
      src: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=85",
      caption: "Before the crowd arrived.",
    },
    {
      id: 3,
      type: "photo",
      src: "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=1000&q=85",
      caption: "Quiet corners.",
    },
    {
      id: 4,
      type: "photo",
      src: "https://images.unsplash.com/photo-1604608672516-f1b9e3e7a2c4?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 5,
      type: "photo",
      src: "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 6,
      type: "photo",
      src: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 7,
      type: "video",
      src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
      caption: "A little moving memory.",
    },
    {
      id: 8,
      type: "photo",
      src: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 9,
      type: "photo",
      src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 10,
      type: "photo",
      src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 11,
      type: "photo",
      src: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 12,
      type: "video",
      src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
      caption: "The road back.",
    },
    {
      id: 13,
      type: "photo",
      src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 14,
      type: "photo",
      src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 15,
      type: "photo",
      src: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 16,
      type: "photo",
      src: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 17,
      type: "photo",
      src: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=85",
    },
    {
      id: 18,
      type: "video",
      src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
      caption: "One last frame.",
    },
  ],
};

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M8 5v14l11-7L8 5Z" fill="currentColor" />
    </svg>
  );
}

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

export default function ArchivePage() {
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Media | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#1F1812] p-6 text-[#F2E4C9] md:p-12">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="mb-12 h-3 w-24 rounded bg-[#4A3A2A]" />
          <div className="h-12 w-72 rounded bg-[#2B211A]" />
          <div className="mt-3 h-5 w-96 max-w-full rounded bg-[#2B211A]" />

          <div className="mt-14 max-w-sm">
            <div className="aspect-[4/5] rounded-sm bg-[#2B211A]" />
          </div>
        </div>
      </main>
    );
  }

  if (!album) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#1F1812] px-6 text-center text-[#F2E4C9]">
        <div>
          <p className="font-mono-retro text-xs tracking-[0.25em] text-[#6B5A48]">
            THE ARCHIVE
          </p>
          <h1 className="mt-4 font-serif-vintage text-4xl">
            Nothing has been kept yet.
          </h1>
          <p className="mt-3 font-handwriting text-xl text-[#A89678]">
            Some places are still waiting for their first page.
          </p>
        </div>
      </main>
    );
  }

  const photos = album.media.filter((m) => m.type === "photo");
  const videos = album.media.filter((m) => m.type === "video");

  return (
    <main className="min-h-screen bg-[#1F1812] text-[#F2E4C9]">
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-12">

        {/* HEADER */}
        <header className="mb-12">
          <p className="font-mono-retro text-[10px] tracking-[0.35em] text-[#D9A441]">
            MEMORY VAULT / ARCHIVE
          </p>

          <h1 className="mt-4 font-serif-vintage text-4xl tracking-tight md:text-6xl">
            The moments that stayed.
          </h1>

          <p className="mt-3 max-w-lg font-handwriting text-xl text-[#A89678]">
            Places, days and little pieces of time worth keeping together.
          </p>
        </header>

        {/* ALBUM CARD */}
        <button
          onClick={() => setOpen(true)}
          className="group relative block w-full max-w-sm text-left"
        >
          {/* back paper */}
<div className="absolute inset-0 -translate-x-2 translate-y-2 rotate-[-2deg] rounded-sm border border-[#4A3A2A] bg-[#2B211A]" />
<div className="absolute inset-0 translate-x-2 translate-y-1 rotate-[2deg] rounded-sm border border-[#4A3A2A] bg-[#34271D]" />
          <article className="relative overflow-hidden rounded-sm border border-[#4A3A2A] bg-[#2B211A] p-3 transition duration-500 group-hover:-translate-y-2 group-hover:rotate-[-1deg]">

            {/* COVER */}
            <div className="relative aspect-[4/3] overflow-hidden bg-[#1F1812]">
              <img
                src={album.media[0].src}
                alt=""
                className="h-full w-full object-cover grayscale-[10%] transition duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />

              {/* stack indicator */}
              <div className="absolute right-3 top-3 flex items-center gap-2 border border-white/20 bg-black/40 px-2.5 py-1.5 backdrop-blur-sm">
                <span className="font-mono-retro text-[10px] tracking-wider text-[#F2E4C9]">
                  {album.media.length} PIECES
                </span>
              </div>

              <div className="absolute bottom-4 left-4">
                <span className="font-mono-retro text-[9px] tracking-[0.25em] text-[#D9A441]">
                  {album.location}
                </span>
              </div>
            </div>

            {/* INFO */}
            <div className="px-2 pb-2 pt-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif-vintage text-2xl">
                    {album.title}
                  </h2>

                  <p className="mt-1 font-handwriting text-lg text-[#A89678]">
                    {album.note}
                  </p>
                </div>

                <span className="mt-1 whitespace-nowrap font-mono-retro text-[9px] text-[#6B5A48]">
                  {album.date}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#4A3A2A] pt-3">
                <span className="font-mono-retro text-[9px] tracking-wider text-[#6B5A48]">
                  {photos.length} PHOTOS · {videos.length} VIDEOS
                </span>

                <span className="font-serif-vintage text-sm text-[#D9A441] transition group-hover:translate-x-1">
                  Open →
                </span>
              </div>
            </div>
          </article>
        </button>

        {/* DETAIL VIEW */}
        {open && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-[#1F1812]/98">
            <div className="mx-auto min-h-screen max-w-6xl px-5 py-6 md:px-10 md:py-10">

              <div className="sticky top-0 z-10 -mx-5 mb-10 flex items-center justify-between border-b border-[#4A3A2A] bg-[#1F1812]/95 px-5 py-4 backdrop-blur-md md:-mx-10 md:px-10">
                <div>
                  <p className="font-mono-retro text-[9px] tracking-[0.25em] text-[#D9A441]">
                    MEMORY / {album.date}
                  </p>
                  <h2 className="mt-1 font-serif-vintage text-2xl">
                    {album.title}
                  </h2>
                </div>

                <button
                  onClick={() => setOpen(false)}
                  className="grid h-10 w-10 place-items-center border border-[#4A3A2A] text-[#A89678] transition hover:border-[#D9A441] hover:text-[#F2E4C9]"
                >
                  <CloseIcon />
                </button>
              </div>

              {/* NOTE */}
              <div className="mb-10 max-w-xl">
                <p className="font-handwriting text-2xl text-[#A89678]">
                  “{album.note}”
                </p>
                <p className="mt-3 font-mono-retro text-[9px] tracking-wider text-[#6B5A48]">
                  {album.location} · {album.media.length} PIECES
                </p>
              </div>

              {/* EDITORIAL GRID */}
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
                {album.media.map((item, index) => {
                  const featured = index === 0 || index === 7 || index === 12;

                  return (
                    <button
                      key={item.id}
                      onClick={() => setSelected(item)}
                      className={`group relative overflow-hidden border border-[#4A3A2A] bg-[#2B211A] text-left ${
                        featured ? "col-span-2 row-span-2" : ""
                      }`}
                    >
                      <div className="aspect-square md:aspect-[4/3]">
                        {item.type === "photo" ? (
                          <img
                            src={item.src}
                            alt=""
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <video
                            src={item.src}
                            muted
                            playsInline
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>

                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />

                      {item.type === "video" && (
                        <span className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-[#1F1812]/80 text-[#D9A441]">
                          <PlayIcon />
                        </span>
                      )}

                      {item.caption && (
                        <p className="absolute bottom-3 left-3 right-3 translate-y-2 font-handwriting text-lg text-[#F2E4C9] opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                          {item.caption}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* MEDIA VIEWER */}
        {selected && (
          <div
            className="fixed inset-0 z-[60] grid place-items-center bg-black/90 p-4"
            onClick={() => setSelected(null)}
          >
            <div
              className="relative max-h-[90vh] max-w-5xl"
              onClick={(e) => e.stopPropagation()}
            >
              {selected.type === "photo" ? (
                <img
                  src={selected.src}
                  alt=""
                  className="max-h-[82vh] max-w-full object-contain"
                />
              ) : (
                <video
                  src={selected.src}
                  controls
                  autoPlay
                  className="max-h-[82vh] max-w-full"
                />
              )}

              {selected.caption && (
                <p className="mt-3 text-center font-handwriting text-xl text-[#F2E4C9]">
                  {selected.caption}
                </p>
              )}

              <button
                onClick={() => setSelected(null)}
                className="absolute -right-2 -top-12 text-[#A89678] hover:text-[#F2E4C9]"
              >
                <CloseIcon />
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
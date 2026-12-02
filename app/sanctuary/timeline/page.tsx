"use client";

import { friendlyError } from "@/lib/errors";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Milestone = {
  id: string;
  date: string;
  title: string;
  note: string | null;
};

/* ─── Layout constants ─── */
const CARD_WIDTH = 290;
const START_X = 250;
const GAP = 380;
const BELOW_Y = 440;
const ABOVE_Y = 340;
const BRANCH_LEN = 70;
const START_DOT_X = 60;
const END_PAD = 260;
const END_Y = 220;
const CONTAINER_HEIGHT = 820;

function getLayout(i: number) {
  const isBelow = i % 2 === 0;
  const x = START_X + i * GAP;
  const junctionY = isBelow ? BELOW_Y : ABOVE_Y;
  const cardLeft = x - CARD_WIDTH / 2;

  return { x, junctionY, cardLeft, isBelow };
}

export default function TimelinePage() {
  const router = useRouter();
  const supabase = createClient();

  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("milestones")
        .select("id, date, title, note")
        .order("date", { ascending: true });

      if (error) {
        console.error("LOAD ERROR:", error);
        setError(friendlyError(error.message));
      } else {
        setMilestones(data ?? []);
      }
      setLoading(false);
    };
    load();
  }, [supabase]);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      .toUpperCase();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);

    const { error } = await supabase
      .from("milestones")
      .delete()
      .eq("id", deleteId);

    if (error) {
      console.error("DELETE ERROR:", error);
      setDeleting(false);
      return;
    }

    setMilestones((prev) => prev.filter((m) => m.id !== deleteId));
    setDeleting(false);
    setDeleteId(null);
    setMenuOpenId(null);
  };

  const count = milestones.length;
  const layouts = milestones.map((_, i) => getLayout(i));

  const lastX = count > 0 ? layouts[count - 1].x : START_X;
  const lastJY = count > 0 ? layouts[count - 1].junctionY : BELOW_Y;
  const endX = lastX + END_PAD;
  const containerWidth = count > 0 ? endX + 200 : 1400;

  /* Build main path */
  let pathD = "";
  if (count > 0) {
    const first = layouts[0];
    pathD = `M ${START_DOT_X} ${first.junctionY}`;
    pathD += ` L ${first.x} ${first.junctionY}`;

    for (let i = 1; i < layouts.length; i++) {
      const prev = layouts[i - 1];
      const curr = layouts[i];
      const midX = (prev.x + curr.x) / 2;
      pathD += ` C ${midX} ${prev.junctionY}, ${midX} ${curr.junctionY}, ${curr.x} ${curr.junctionY}`;
    }

    const midX = (lastX + endX) / 2;
    pathD += ` C ${midX} ${lastJY}, ${midX} ${END_Y}, ${endX} ${END_Y}`;
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#1F1812] text-[#F2E4C9]">
      {/* Header */}
      <header className="border-b border-[#4A3A2A] bg-[#1F1812]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/sanctuary"
            className="flex items-center gap-2 font-mono-retro text-[10px] uppercase tracking-[0.2em] text-[#A89678] transition-colors hover:text-[#D9A441]"
          >
            <span>←</span>
            <span>Sanctuary</span>
          </Link>

          <button
            onClick={() => router.push("/sanctuary/timeline/add")}
            className="font-mono-retro rounded-full border border-[#D9A441] bg-transparent px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#D9A441] transition-all duration-500 hover:bg-[#D9A441] hover:text-[#1F1812]"
          >
            + Add
          </button>
        </div>
      </header>

      {/* Heading */}
      <section className="mx-auto max-w-4xl px-6 pb-8 pt-14 text-center">
        <p className="font-mono-retro text-[10px] uppercase tracking-[0.3em] text-[#C97F6B]">
          Chronicle · Soul Metro Line
        </p>

        <h1 className="font-serif-vintage mt-3 text-4xl leading-tight sm:text-6xl">
          The path of us.
        </h1>

        <p className="font-serif-vintage mx-auto mt-5 max-w-2xl text-base leading-7 text-[#A89678] sm:text-lg">
          Hasi, vaato, chhota moments ane e badha pal — je dheere dheere
          aa journey no part bani gaya.
        </p>
      </section>

      {loading && (
  <section className="hide-scrollbar overflow-x-auto px-8 pb-16">
    <div
      className="relative animate-pulse"
      style={{
        width: "1400px",
        height: "820px",
      }}
    >
      {/* Faint winding path */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1400 820"
        fill="none"
      >
        <path
          d="M 60 440 L 250 440 C 440 440, 630 340, 820 340 C 1010 340, 1200 440, 1390 440"
          stroke="#4A3A2A"
          strokeWidth="2.5"
          strokeDasharray="5 8"
          strokeLinecap="round"
        />
      </svg>

      {/* Start dot */}
      <div
        className="absolute z-30"
        style={{ left: "52px", top: "432px" }}
      >
        <div className="h-4 w-4 rounded-full border border-[#4A3A2A] bg-[#34271D]" />
        <div className="mt-2 h-4 w-20 rounded bg-[#34271D]/60" />
      </div>

      {/* 3 ghost milestone cards */}
      {[0, 1, 2].map((i) => {
        const isBelow = i % 2 === 0;
        const x = 250 + i * 380;
        const cardLeft = x - 145;

        return (
          <div key={i}>
            {/* Junction dot */}
            <div
              className="absolute z-30 h-4 w-4 rounded-full border-2 border-[#4A3A2A] bg-[#34271D]"
              style={{
                left: `${x - 8}px`,
                top: `${(isBelow ? 440 : 340) - 8}px`,
              }}
            />

            {/* Card */}
            <div
              className="absolute z-20 border border-[#4A3A2A] bg-[#2B211A] p-6 shadow-[0_14px_35px_rgba(0,0,0,0.4)]"
              style={{
                width: "290px",
                left: `${cardLeft}px`,
                ...(isBelow
                  ? { top: "510px" }
                  : { bottom: "160px" }),
                transform: `rotate(${isBelow ? -2 : 2}deg)`,
              }}
            >
              <div className="mb-3 flex items-center justify-between border-b border-[#4A3A2A] pb-3">
                <div className="h-3 w-20 rounded bg-[#34271D]" />
                <div className="h-2 w-10 rounded bg-[#34271D]/60" />
              </div>

              <div className="h-6 w-3/4 rounded bg-[#34271D]" />
              <div className="mt-4 h-4 w-full rounded bg-[#34271D]/60" />
              <div className="mt-2 h-4 w-2/3 rounded bg-[#34271D]/60" />
            </div>
          </div>
        );
      })}
    </div>
  </section>
)}

      {error && (
        <p className="py-16 text-center font-mono-retro text-xs text-[#C97F6B]">
          Error: {error}
        </p>
      )}

      {!loading && count === 0 && (
        <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-[#4A3A2A] bg-[#2B211A]/40 p-12 text-center">
          <p className="font-serif-vintage text-2xl italic text-[#D9A441]">
            The path is empty.
          </p>
          <p className="font-serif-vintage mt-4 text-base leading-7 text-[#A89678]">
            Tap <span className="text-[#D9A441]">'+ Add'</span> above to add
            the first milestone.
          </p>
        </div>
      )}

      {/* ═══ TIMELINE ═══ */}
      {!loading && count > 0 && (
        <section className="hide-scrollbar overflow-x-auto px-8 pb-16">
          <div
            className="relative"
            style={{
              width: `${containerWidth}px`,
              height: `${CONTAINER_HEIGHT}px`,
            }}
          >
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox={`0 0 ${containerWidth} ${CONTAINER_HEIGHT}`}
              fill="none"
            >
              <path
                d={pathD}
                stroke="#D9A441"
                strokeOpacity="0.55"
                strokeWidth="2.5"
                strokeDasharray="5 8"
                strokeLinecap="round"
              />

              {layouts.map((p, i) => (
                <line
                  key={i}
                  x1={p.x}
                  y1={p.junctionY}
                  x2={p.x}
                  y2={
                    p.isBelow
                      ? p.junctionY + BRANCH_LEN
                      : p.junctionY - BRANCH_LEN
                  }
                  stroke="#4A3A2A"
                  strokeWidth="2"
                  strokeDasharray="3 5"
                />
              ))}
            </svg>

            {/* Start */}
            <div
              className="absolute z-30"
              style={{
                left: `${START_DOT_X - 8}px`,
                top: `${BELOW_Y - 8}px`,
              }}
            >
              <div className="h-4 w-4 rounded-full border border-[#D9A441] bg-[#D9A441]/50" />
              <p className="font-handwriting absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap text-lg text-[#D9A441]">
                Shuruaat
              </p>
            </div>

            {/* Milestones */}
            {milestones.map((m, i) => {
              const p = layouts[i];
              return (
                <div key={m.id}>
                  {/* Junction dot */}
                  <div
                    className="absolute z-30 h-4 w-4 rounded-full border-2 border-[#D9A441] bg-[#1F1812]"
                    style={{
                      left: `${p.x - 8}px`,
                      top: `${p.junctionY - 8}px`,
                    }}
                  />

                  {/* Card */}
                  <article
                    className="absolute z-20 border border-[#4A3A2A] bg-[#2B211A] p-6 shadow-[0_14px_35px_rgba(0,0,0,0.4)]"
                    style={{
                      width: `${CARD_WIDTH}px`,
                      left: `${p.cardLeft}px`,
                      ...(p.isBelow
                        ? { top: `${p.junctionY + BRANCH_LEN}px` }
                        : {
                            bottom: `${
                              CONTAINER_HEIGHT -
                              p.junctionY +
                              BRANCH_LEN
                            }px`,
                          }),
                      transform: `rotate(${p.isBelow ? -2 : 2}deg)`,
                    }}
                  >
                    <div
                      className={`absolute left-1/2 h-4 w-4 -translate-x-1/2 rounded-full border border-[#D9A441] bg-[#C97F6B] ${
                        p.isBelow ? "-top-2" : "-bottom-2"
                      }`}
                    />

                                        {/* ⋯ Menu button */}
                    <button
                      type="button"
                      onClick={() =>
                        setMenuOpenId(menuOpenId === m.id ? null : m.id)
                      }
                      aria-label="Menu"
                      className="absolute bottom-2 right-3 z-30 text-base leading-none text-[#6B5A48] transition-colors hover:text-[#D9A441]"
                      style={{
                        transform: `rotate(${p.isBelow ? 2 : -2}deg)`,
                      }}
                    >
                      ⋯
                    </button>

                    <div className="mb-3 flex items-center justify-between border-b border-[#4A3A2A] pb-3">
                      <span className="font-mono-retro text-[9px] uppercase tracking-[0.18em] text-[#D9A441]">
                        {formatDate(m.date)}
                      </span>
                      <span className="font-mono-retro text-[8px] uppercase tracking-[0.14em] text-[#6B5A48]">
                        #{String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h2 className="font-serif-vintage text-2xl leading-tight">
                      {m.title}
                    </h2>

                    {m.note && (
                      <p className="font-serif-vintage mt-3 text-base italic leading-7 text-[#A89678]">
                        "{m.note}"
                      </p>
                    )}
                  </article>
                </div>
              );
            })}

            {/* End */}
            <div
              className="absolute z-30"
              style={{
                left: `${endX - 8}px`,
                top: `${END_Y - 8}px`,
              }}
            >
              <div className="h-4 w-4 rounded-full border-2 border-[#D9A441] bg-[#1F1812]" />
              <div className="absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap text-center">
                <p className="font-serif-vintage text-lg italic text-[#D9A441]">
                  Aaje sudhi.
                </p>
                <p className="font-handwriting mt-1 text-sm text-[#A89678]">
                  ...ane haju aagal
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═══ MENU OVERLAY (fixed position) ═══ */}
      {menuOpenId && (
        <>
          <div
            className="fixed inset-0 z-[60]"
            onClick={() => setMenuOpenId(null)}
          />
          <div className="fixed bottom-24 right-6 z-[65] w-36 overflow-hidden rounded-lg border border-[#4A3A2A] bg-[#2B211A] shadow-2xl">
            <button
              type="button"
              onClick={() => {
                const id = menuOpenId;
                setMenuOpenId(null);
                router.push(`/sanctuary/timeline/edit/${id}`);
              }}
              className="font-mono-retro flex w-full items-center gap-3 px-4 py-3 text-left text-[10px] uppercase tracking-[0.16em] text-[#A89678] transition-colors hover:bg-[#1F1812] hover:text-[#D9A441]"
            >
              ✏️ Edit
            </button>
            <button
              type="button"
              onClick={() => {
                setDeleteId(menuOpenId);
                setMenuOpenId(null);
              }}
              className="font-mono-retro flex w-full items-center gap-3 border-t border-[#4A3A2A] px-4 py-3 text-left text-[10px] uppercase tracking-[0.16em] text-[#C97F6B] transition-colors hover:bg-[#1F1812]"
            >
              🗑 Delete
            </button>
          </div>
        </>
      )}

      {/* ═══ DELETE CONFIRMATION ═══ */}
      {deleteId && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center bg-black/80 px-6"
          onClick={() => !deleting && setDeleteId(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#4A3A2A] bg-[#2B211A] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-mono-retro text-[9px] uppercase tracking-[0.28em] text-[#C97F6B]">
              Delete this milestone
            </p>
            <h2 className="font-serif-vintage mt-3 text-2xl">
              Remove this moment from the path?
            </h2>
            <p className="font-serif-vintage mt-3 text-sm leading-6 text-[#A89678]">
              This milestone will be gone for good.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                disabled={deleting}
                className="font-mono-retro flex-1 rounded-lg border border-[#4A3A2A] px-4 py-3 text-[10px] uppercase tracking-[0.2em] text-[#A89678] transition-all hover:border-[#D9A441] hover:text-[#D9A441] disabled:opacity-40"
              >
                Keep it
              </button>
              <button
                type="button"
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

      <div className="pb-16 text-center">
        <p className="font-serif-vintage text-base italic text-[#A89678]">
          Some journeys are remembered by dates.
          <br />
          Ours is remembered by moments.
        </p>
      </div>
    </main>
  );
}
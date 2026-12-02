"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useViewer } from "../context/ViewerContext";

const viewerContent = {
  Bhavii: {
    greeting: "Welcome back, Bhavii.",
    subtext: "Take your time. There's always something worth remembering.",
  },
  Vaiduu: {
    greeting: "Welcome back, Vaiduu.",
    subtext: "Take your time. There's always something worth remembering.",
  },
};

export default function SanctuaryDashboard() {
  const router = useRouter();
  const { viewer, loading } = useViewer();

  if (loading || !viewer) {
    return <main className="min-h-screen bg-[#1F1812]" />;
  }

  const content = viewerContent[viewer.name];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#1F1812] px-5 py-8 text-[#F2E4C9] sm:px-8">
      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-[#D9A441]/8 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-[#C97F6B]/8 blur-3xl"
      />

      <section className="relative z-10 mx-auto w-full max-w-5xl">
        {/* Top */}
        <header className="pt-8 sm:pt-12">
          <div className="flex items-center justify-between">
            <p className="font-mono-retro text-[10px] font-medium uppercase tracking-[0.35em] text-[#D9A441]">
              Sanctuary
            </p>
            <span className="font-mono-retro text-[10px] uppercase tracking-[0.2em] text-[#6B5A48]">
              Bhavii × Vaiduu
            </span>
          </div>

          <div className="mt-20 max-w-2xl">
            <p className="font-mono-retro text-[11px] uppercase tracking-[0.3em] text-[#D9A441]">
              A place to return to
            </p>
            <h1 className="font-serif-vintage mt-4 text-4xl leading-[1.05] tracking-[-0.025em] sm:text-6xl">
              {content.greeting}
            </h1>
            <p className="font-serif-vintage mt-6 max-w-lg text-lg leading-8 text-[#A89678] sm:text-xl">
              {content.subtext}
            </p>
          </div>
        </header>

        {/* Divider */}
        <div className="my-16 flex items-center gap-4">
          <span className="h-px flex-1 bg-[#4A3A2A]" />
          <span className="text-xs text-[#D9A441]">✦</span>
          <span className="h-px flex-1 bg-[#4A3A2A]" />
        </div>

        {/* Cards */}
        <section>
          <div className="mb-7 flex items-end justify-between">
            <div>
              <p className="font-mono-retro text-[10px] uppercase tracking-[0.28em] text-[#C97F6B]">
                The archive
              </p>
              <h2 className="font-serif-vintage mt-2 text-3xl">
                Things worth keeping.
              </h2>
            </div>
            <span className="hidden font-mono-retro text-[10px] uppercase tracking-[0.2em] text-[#6B5A48] sm:block">
              our little collection
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* 01 — Soul Metro Line */}
            <button
              onClick={() => router.push("/sanctuary/timeline")}
              className="group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[1.4rem] border border-[#4A3A2A] bg-[#2B211A] p-6 text-left transition-all duration-500 hover:-translate-y-1 hover:border-[#D9A441]/60 sm:p-7"
            >
              <span className="font-serif-vintage absolute right-6 top-6 text-2xl text-[#C97F6B]/40 transition-transform duration-500 group-hover:rotate-6 sm:right-7 sm:top-7">
                01
              </span>

              <div>
                <p className="font-mono-retro text-[10px] uppercase tracking-[0.28em] text-[#D9A441]">
                  Soul Metro Line
                </p>
                <h3 className="font-serif-vintage mt-10 text-2xl leading-tight sm:text-3xl">
                  Where it all began.
                </h3>
                <p className="font-serif-vintage mt-3 max-w-[260px] text-sm leading-6 text-[#A89678]">
                  Aapdi little love story — First smile thi lai ne life line
                  sudhi.
                </p>
              </div>

              <span className="font-mono-retro mt-6 self-end text-xs text-[#A89678] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#D9A441]">
                Walk through it →
              </span>
            </button>

            {/* 02 — Memory Vault */}
            <button
              onClick={() => router.push("/sanctuary/vault")}
              className="group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[1.4rem] border border-[#4A3A2A] bg-[#2B211A] p-6 text-left transition-all duration-500 hover:-translate-y-1 hover:border-[#D9A441]/60 sm:p-7"
            >
              <span className="font-serif-vintage absolute right-6 top-6 text-2xl text-[#D9A441]/40 sm:right-7 sm:top-7">
                02
              </span>

              <div>
                <p className="font-mono-retro text-[10px] uppercase tracking-[0.28em] text-[#D9A441]">
                  Memory Vault
                </p>
                <h3 className="font-serif-vintage mt-10 text-2xl leading-tight sm:text-3xl">
                  Memories
                </h3>
                <p className="font-serif-vintage mt-3 max-w-[260px] text-sm leading-6 text-[#A89678]">
                  Ketlak moments jivava mate hoy, ane ketlak sambhaline rakhva
                  mate.
                </p>
              </div>

              <span className="font-mono-retro mt-6 self-end text-xs text-[#A89678] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#D9A441]">
                Open the vault →
              </span>
            </button>

            {/* 03 — Someday */}
            <button
              onClick={() => router.push("/sanctuary/someday")}
              className="group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[1.4rem] border border-[#4A3A2A] bg-[#2B211A] p-6 text-left transition-all duration-500 hover:-translate-y-1 hover:border-[#D9A441]/60 sm:p-7"
            >
              <span className="font-serif-vintage absolute right-6 top-6 text-2xl text-[#C97F6B]/40 sm:right-7 sm:top-7">
                03
              </span>

              <div>
                <p className="font-mono-retro text-[10px] uppercase tracking-[0.28em] text-[#C97F6B]">
                  Someday
                </p>
                <h3 className="font-serif-vintage mt-10 text-2xl leading-tight sm:text-3xl">
                  Words that stayed.
                </h3>
                <p className="font-serif-vintage mt-3 max-w-[260px] text-sm leading-6 text-[#A89678]">
                  Aapda "ek divas karishu" plans, cute escapes, ane thoda
                  overdramatic dreams.
                </p>
              </div>

              <span className="font-mono-retro mt-6 self-end text-xs text-[#A89678] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#D9A441]">
                See our list →
              </span>
            </button>

            {/* 04 — Everyday Us */}
            <button
              onClick={() => router.push("/sanctuary/everyday")}
              className="group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[1.4rem] border border-[#4A3A2A] bg-[#2B211A] p-6 text-left transition-all duration-500 hover:-translate-y-1 hover:border-[#D9A441]/60 sm:p-7"
            >
              <span className="font-serif-vintage absolute right-6 top-6 text-2xl text-[#C97F6B]/40 transition-transform duration-500 group-hover:rotate-6 sm:right-7 sm:top-7">
                04
              </span>

              <div>
                <p className="font-mono-retro text-[10px] uppercase tracking-[0.28em] text-[#D9A441]">
                  Everyday Us
                </p>
                <h3 className="font-serif-vintage mt-10 text-2xl leading-tight sm:text-3xl">
                  The Days In Between.
                </h3>
                <p className="font-serif-vintage mt-3 max-w-[260px] text-sm leading-6 text-[#A89678]">
                  Moti memories vachche, aa nani moments j toh aapdi story ne
                  apni banave chhe.
                </p>
              </div>

              <span className="font-mono-retro mt-6 self-end text-xs text-[#A89678] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#D9A441]">
                Enter the chaos →
              </span>
            </button>
          </div>
        </section>

        {/* Closing */}
        <div className="my-20 text-center">
          <p className="font-serif-vintage text-xl italic text-[#A89678]">
            Some things are better kept than forgotten.
          </p>
        </div>

        {/* Logout */}
        <div className="pb-8 text-center">
          <button
            onClick={async () => {
              const supabase = createClient();
              await supabase.auth.signOut();
              router.replace("/");
            }}
            className="font-mono-retro text-[10px] uppercase tracking-[0.2em] text-[#6B5A48] transition-colors hover:text-[#D9A441]"
          >
            Leave quietly
          </button>
        </div>
      </section>
    </main>
  );
}
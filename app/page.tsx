import Link from "next/link";

export default function HomePage() {
  return (
    <main className="landing-bg relative flex min-h-screen items-center justify-center overflow-hidden px-6 text-[#2a201a]">
      {/* Warm ambient glow — soft gold */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2
                   h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2
                   rounded-full bg-[#a8863f]/10 blur-3xl"
      />

      {/* Rose tint bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 right-0
                   h-[28rem] w-[28rem]
                   rounded-full bg-[#a87068]/8 blur-3xl"
      />

      <section className="relative z-10 w-full max-w-md text-center">
        {/* Eyebrow */}
        <p className="font-mono-retro text-[10px] font-medium uppercase tracking-[0.4em] text-[#a8863f]">
          A Quiet Place for Us
        </p>

        {/* Main title */}
        <h1 className="font-serif-vintage mt-6 text-[4.5rem] font-medium leading-[0.95] tracking-[-0.03em] text-[#2a201a] sm:text-[6rem] md:text-[7rem]">
  Sanctuary
</h1>

        {/* Sub line */}
        <p className="font-serif-vintage mx-auto mt-8 max-w-[300px] text-xl italic leading-[1.5] text-[#6b5b4a]">
          A place for the moments
          <br />
          we don&apos;t want to lose.
        </p>

        {/* Divider */}
        <div className="my-10 flex items-center justify-center gap-4">
          <span className="h-px w-14 bg-[#c9bba9]" />
          <span className="font-serif-vintage text-sm text-[#a8863f]">✦</span>
          <span className="h-px w-14 bg-[#c9bba9]" />
        </div>

        {/* Names */}
        <p className="font-mono-retro text-xs tracking-[0.2em] text-[#6b5b4a]">
          BHAVII
          <span className="mx-3 text-[#a8863f]">×</span>
          VAIDUU
        </p>

        {/* Gujlish thought — handwritten */}
        <p className="font-handwriting mt-7 text-2xl leading-[1.4] text-[#6b5b4a]">
          Thodi vaat, thodi khamoshi,
          <br />
          ane vachche aapdi ghani badhi yaado.
        </p>

        {/* Enter button — transparent, dark only on hover */}
        <div className="mt-10">
          <Link
            href="/login"
            className="group inline-block rounded-full border border-[#2a201a]/70
                       bg-transparent px-9 py-3.5
                       font-mono-retro text-[11px] font-medium
                       tracking-[0.16em] text-[#2a201a]
                       transition-all duration-500
                       hover:border-[#2a201a] hover:bg-[#2a201a]
                       hover:text-[#f5ede0] hover:tracking-[0.24em]"
          >
            Enter quietly
          </Link>
        </div>

        {/* Footer */}
        <p className="font-mono-retro mt-16 text-[9px] uppercase tracking-[0.3em] text-[#a89378]">
          Kept between two
        </p>
      </section>
    </main>
  );
}
"use client";
/**
 * BookOfUs.tsx — vintage 3D page-flip memory book (self-contained, no extra dependencies).
 *
 * Setup:
 * 1. Copy the 5 images from book-of-us/ into your public folder at /public/book-of-us/
 *    (clean.jpg, texL.jpg, texR.jpg, polaroid.png, sprig.png).
 * 2. Import and use:  <BookOfUs />   (or pass your own `spreads`).
 *
 * First spread = letter (left) + chat (right). Next spreads = chats on both pages.
 */
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type Who = "B" | "V";
export type Msg = [who: Who, text: string, time: string];
export type ChatData = { kind: "chat"; day?: string; title?: string; sub?: string; infinity?: boolean; msgs: Msg[] };
export type PageData = { kind: "letter" } | { kind: "end" } | ChatData;
export type Spread = { left: PageData; right: PageData };

export type BookOfUsProps = {
  spreads?: Spread[];
  letterLines?: string[];
  signature?: string;
  nameB?: string;
  nameV?: string;
  /** Folder that holds the 5 images. Default: /book-of-us */
  assetsPath?: string;
  /** CSS height of the whole component. Default: 100dvh */
  height?: string;
  showControls?: boolean;
  /** Skip the closed-book intro and start with the book open. */
  skipIntro?: boolean;
  className?: string;
};

/* ---------- placeholder data (replace with real chats) ---------- */
const chat = (day: string, msgs: string[], extra: Partial<ChatData> = {}): ChatData => ({
  kind: "chat",
  day,
  msgs: msgs.map((s) => s.split("|") as unknown as Msg),
  ...extra,
});

const DEFAULT_LETTER = [
  "Dear Vaiduu,",
  "Some people make life better,",
  "and you are one of them.",
  "Thank you for being there —",
  "in my chaos, in my silence,",
  "in my every little happiness.",
  "Our bond is beyond labels,",
  "a mix of fights, jokes, care",
  "and countless memories.",
  "No matter what happens,",
  "I’ll always choose you.",
  "Because with you,",
  "even the ordinary moments",
  "feel special…",
];

export const DEFAULT_SPREADS: Spread[] = [
  {
    left: { kind: "letter" },
    right: chat("", ["B|Heyy Vaiduu ♡|9:42 PM", "V|Heyy Bhavii ♡|9:44 PM", "B|You busy?|9:45 PM", "V|Naiii, just thinking about you hehe|9:46 PM", "B|And I’m thinking about you too ♡|9:47 PM", "V|Always? :)|9:48 PM", "B|Always. Forever. ♡|9:49 PM"], { title: "Our Chats", sub: "A never-ending conversation ♡", infinity: true }),
  },
  {
    left: chat("12 March", ["V|Are you sleeping?|11:58 PM", "B|Nope. Can’t.|11:59 PM", "V|Same. Call me?|12:01 AM", "B|Calling now|12:01 AM", "V|Stay till I fall asleep|12:40 AM", "B|Always|12:41 AM"]),
    right: chat("13 March", ["B|Good morning, sleepyhead|8:05 AM", "V|Five more minutes|8:07 AM", "B|You said that an hour ago|8:09 AM", "V|Then five more hours|8:10 AM", "B|Haha, okay. Come for chai?|8:12 AM", "V|On my way|8:13 AM"]),
  },
  {
    left: chat("2 July", ["B|I’m not angry anymore|6:10 PM", "V|You were angry??|6:11 PM", "B|VAIDUU|6:11 PM", "V|Okay okay, sorry hehe|6:12 PM", "B|Come, I’ll get you ice cream|6:13 PM", "V|Now I’m forgiven?|6:14 PM"]),
    right: chat("9 August", ["V|Did you eat?|2:30 PM", "B|Not yet, so much work|2:31 PM", "V|Go eat. Right now.|2:31 PM", "B|Yes boss|2:32 PM", "V|Send me a photo of your plate|2:40 PM", "B|Happy now?|2:41 PM"]),
  },
  {
    left: chat("Tonight", ["B|Do you remember our first chat?|10:02 PM", "V|I do. You said “hi” and nothing else|10:03 PM", "B|I was nervous!|10:03 PM", "V|And now look at us|10:04 PM", "B|Never-ending conversation|10:05 PM", "V|Always?|10:05 PM"]),
    right: { kind: "end" },
  },
];

/* ---------- geometry (maps flat pages onto the photo's perspective) ---------- */
const MATRIX_L = "matrix3d(0.7817588679372376,0.11914786882209219,0,7.785852940636156e-05,-0.29072590991016733,0.6007797258073404,0,-0.0003690415197862469,0,0,1,0,265.0,203.0,0,1)";
const MATRIX_R = "matrix3d(1.040925708590275,0.08593619686362716,0,7.658887863930448e-05,-0.12508014157062944,0.7888499255501078,0,-0.00013644495973176977,0,0,1,0,729.0,266.0,0,1)";
const POL = [0, 554, 255, 246]; // [x, y, w, h] in page px
const SPG = [0, 291, 191, 310];
const STAGE_W = 1448;
const STAGE_H = 1086;
const FLIP_MS = 950;

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&family=Pinyon+Script&family=Nunito+Sans:wght@400;600&family=Cormorant+Garamond:ital,wght@1,500&display=swap');
.bou-root{width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;overflow:hidden;background:#0e0703;color:#e9c98f;font-family:'Cormorant Garamond',Georgia,serif;padding:4px}
.bou-fit{position:relative;flex:none;touch-action:pan-y}
.bou-stage{position:absolute;left:0;top:0;width:${STAGE_W}px;height:${STAGE_H}px;transform-origin:0 0;background-color:#120904;background-size:${STAGE_W}px ${STAGE_H}px;background-repeat:no-repeat;user-select:none;-webkit-user-select:none}
.bou-glow{position:absolute;left:-10px;top:-80px;width:360px;height:360px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(255,185,90,.3),transparent 62%);animation:bou-fl 2.6s infinite alternate}
@keyframes bou-fl{to{opacity:.45}}
.bou-plane{position:absolute;left:0;top:0;width:640px;height:800px;transform-origin:0 0}
.bou-persp{position:absolute;inset:0;perspective:1500px}
.bou-pg,.bou-leaf{position:absolute;inset:0}
.bou-leaf{display:none;background-size:100% 100%;will-change:transform;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bou-sh{position:absolute;inset:0;pointer-events:none;opacity:0}
.bou-leafL .bou-sh{background:linear-gradient(90deg,rgba(35,14,2,.9),rgba(35,14,2,0) 60%)}
.bou-leafR .bou-sh{background:linear-gradient(270deg,rgba(35,14,2,.9),rgba(35,14,2,0) 60%)}
.bou-letter{position:absolute;inset:0;padding:46px 20px 0 150px;font-family:'Mrs Saint Delafield','Pinyon Script',cursive;font-size:41px;line-height:41.5px;color:#2b190b;opacity:.92}
.bou-sg{text-align:right;margin-top:34px;padding-right:40px;font-size:46px}
.bou-img{position:absolute}
.bou-chat{position:absolute;inset:0;padding:50px 58px 46px;display:flex;flex-direction:column;font-family:'Nunito Sans',system-ui,sans-serif;color:#33200f}
.bou-frame{position:absolute;inset:24px 22px 26px;border:2px solid rgba(105,66,28,.55);pointer-events:none}
.bou-frame::after{content:"";position:absolute;inset:6px;border:1px solid rgba(105,66,28,.45)}
.bou-orn{position:absolute;width:34px;height:34px;stroke:rgba(95,58,22,.7);fill:none;stroke-width:1.6}
.bou-chat h3{font-family:'Pinyon Script',cursive;font-weight:400;font-size:52px;line-height:58px;text-align:center;margin:0}
.bou-sub{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:21px;text-align:center;margin-bottom:6px}
.bou-day{font-family:'Pinyon Script',cursive;font-size:44px;line-height:60px;text-align:center;margin-bottom:6px}
.bou-msgs{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;padding:8px 0 6px}
.bou-m{display:flex;gap:10px;align-items:flex-start;max-width:92%}
.bou-m.v{align-self:flex-end;flex-direction:row-reverse}
.bou-av{flex:none;width:40px;height:40px;border-radius:50%;background:#22130a;color:#ecd2a0;display:grid;place-items:center;font-size:19px;font-weight:600;margin-top:2px}
.bou-nm{font-size:15px;line-height:17px;font-weight:600;margin-bottom:3px}
.bou-m.v .bou-nm{text-align:right}
.bou-b{font-size:18px;line-height:22px;padding:8px 20px;border-radius:24px;border:1.5px solid rgba(110,72,34,.5);background:rgba(255,240,205,.22)}
.bou-m.v .bou-b{background:rgba(255,240,205,.14)}
.bou-tm{font-size:12px;text-align:right;opacity:.8;margin-top:3px}
.bou-foot{text-align:center;font-family:'Pinyon Script',cursive;font-size:32px;line-height:36px}
.bou-foot b{font-weight:400;display:block;font-size:30px}
.bou-end{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-family:'Pinyon Script',cursive;font-size:46px;line-height:68px;color:#33200f}
.bou-ctl{display:flex;align-items:center;gap:14px;font-size:16px}
.bou-ctl button{font:inherit;color:#e9c98f;background:rgba(0,0,0,.4);border:1px solid #c79a4e88;border-radius:2em;padding:.3em 1.2em;cursor:pointer}
.bou-ctl button:hover:not(:disabled){background:rgba(199,154,78,.25)}
.bou-ctl button:disabled{opacity:.35;cursor:default}
.bou-ctl button:focus-visible{outline:2px solid #ffd98a;outline-offset:2px}
.bou-scene{position:absolute;inset:0;background-size:${STAGE_W}px ${STAGE_H}px;background-repeat:no-repeat}
.bou-cb{position:absolute;left:424px;top:262px;width:620px;height:750px;perspective:1800px;cursor:pointer;outline:none}
.bou-cb>div{position:absolute}
.bou-cb-shadow{left:-40px;top:20px;width:700px;height:800px;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,.8),rgba(0,0,0,0) 68%);filter:blur(14px)}
.bou-cb-back{left:2px;top:2px;width:640px;height:768px;border-radius:8px 18px 18px 8px;background:#1a0c05;box-shadow:0 0 0 1px #000}
.bou-cb-pages{left:0;top:0;width:632px;height:760px;border-radius:4px 10px 10px 4px;background:linear-gradient(135deg,#e8cd97,#c4a064)}
.bou-cb-face{left:0;top:0;width:620px;height:750px;background-size:100% 100%}
.bou-cb-rib{left:430px;top:735px;width:26px;height:84px;background:linear-gradient(90deg,#5e1818,#a43232 50%,#5e1818);clip-path:polygon(0 0,100% 0,100% 100%,50% 88%,0 100%)}
.bou-cb-cover{left:0;top:0;width:620px;height:750px;transform-origin:0 50%;transform-style:preserve-3d}
.bou-cb-front,.bou-cb-rear{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bou-cb-rear{transform:rotateY(180deg);background-size:100% 100%;border-radius:4px 0 0 4px}
.bou-cb-front{border-radius:6px 16px 16px 6px;overflow:hidden;
 background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),linear-gradient(120deg,#6d3f1e 0%,#46260f 45%,#2b1508 100%);
 box-shadow:inset 0 0 70px rgba(0,0,0,.6),inset -3px 0 0 rgba(255,200,120,.1)}
.bou-cb-spine{position:absolute;left:0;top:0;bottom:0;width:62px;background:linear-gradient(90deg,#160a04,#4b2a14 60%,rgba(0,0,0,0))}
.bou-cb-spine::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(180deg,transparent 0 19%,rgba(220,176,96,.6) 19% 19.5%,transparent 19.5% 20%)}
.bou-cb-gold{position:absolute;left:84px;right:34px;top:34px;bottom:34px;border:2px solid rgba(222,178,98,.8);border-radius:4px}
.bou-cb-gold::after{content:"";position:absolute;inset:8px;border:1px solid rgba(222,178,98,.5)}
.bou-cb-front .bou-orn{stroke:#e0b564;width:40px;height:40px}
.bou-cb-title{position:absolute;left:84px;right:34px;top:34px;bottom:34px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.bou-gold{background:linear-gradient(180deg,#f8e09c,#d3a555 50%,#8f6628);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 1px rgba(0,0,0,.7))}
.bou-cb-title .l1{font-family:'Pinyon Script',cursive;font-size:66px;line-height:80px}
.bou-cb-title .l2{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:30px;letter-spacing:.2em;margin:6px 0 2px}
.bou-cb-title .l3{font-family:'Pinyon Script',cursive;font-size:92px;line-height:100px}
.bou-cb-title .l4{font-size:34px;margin-top:22px}
.bou-cb-hint{left:0;width:100%;top:800px;text-align:center;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:28px;letter-spacing:.14em;color:#e0b564;animation:bou-pulse 2.2s infinite ease-in-out}
.bou-cb.opening .bou-cb-hint{opacity:0;animation:none;transition:opacity .3s}
@keyframes bou-pulse{50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.bou-glow,.bou-cb-hint{animation:none}}
`;

/* ---------- small components ---------- */
const Orn = ({ style }: { style: React.CSSProperties }) => (
  <svg className="bou-orn" style={style} viewBox="0 0 34 34" aria-hidden="true">
    <path d="M2 2 C16 2 30 10 32 30" />
    <path d="M2 9 C12 9 22 14 24 24" />
    <circle cx="4" cy="4" r="1.6" />
  </svg>
);

type Ctx = { base: string; nameB: string; nameV: string; letter: string[]; signature: string };

function ChatPage({ c, ctx }: { c: ChatData; ctx: Ctx }) {
  return (
    <div className="bou-pg">
      <div className="bou-frame" />
      <Orn style={{ left: 30, top: 30 }} />
      <Orn style={{ right: 30, top: 30, transform: "scaleX(-1)" }} />
      <Orn style={{ left: 30, bottom: 32, transform: "scaleY(-1)" }} />
      <Orn style={{ right: 30, bottom: 32, transform: "scale(-1)" }} />
      <div className="bou-chat">
        {c.title ? (
          <>
            <h3>{c.title}</h3>
            <div className="bou-sub">— {c.sub} —</div>
          </>
        ) : (
          <div className="bou-day">{c.day}</div>
        )}
        <div className="bou-msgs">
          {c.msgs.map(([who, text, time], i) => (
            <div key={i} className={`bou-m ${who === "V" ? "v" : ""}`}>
              <div className="bou-av">{who}</div>
              <div>
                <div className="bou-nm">{who === "V" ? ctx.nameV : ctx.nameB}</div>
                <div className="bou-b">{text}</div>
                <div className="bou-tm">{time}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="bou-foot">
          ♡<b>— {ctx.nameB} × {ctx.nameV} —</b>
          {c.infinity ? "∞" : ""}
        </div>
      </div>
    </div>
  );
}

function LetterPage({ ctx }: { ctx: Ctx }) {
  return (
    <div className="bou-pg">
      <img className="bou-img" alt="" src={`${ctx.base}/sprig.png`} style={{ left: SPG[0], top: SPG[1], width: SPG[2] }} />
      <img className="bou-img" alt="" src={`${ctx.base}/polaroid.png`} style={{ left: POL[0], top: POL[1], width: POL[2] }} />
      <div className="bou-letter">
        {ctx.letter.map((l, i) => (
          <React.Fragment key={i}>
            {l}
            <br />
          </React.Fragment>
        ))}
        <div className="bou-sg">— {ctx.signature} ♡</div>
      </div>
    </div>
  );
}

function Page({ p, ctx }: { p: PageData; ctx: Ctx }) {
  if (p.kind === "letter") return <LetterPage ctx={ctx} />;
  if (p.kind === "end")
    return (
      <div className="bou-pg">
        <div className="bou-end">♡<br />{ctx.nameB} × {ctx.nameV}<br />∞</div>
      </div>
    );
  return <ChatPage c={p} ctx={ctx} />;
}

/* ---------- closed book (intro) ---------- */
function ClosedBook({
  base,
  opening,
  cbRef,
  coverRef,
}: {
  base: string;
  opening: boolean;
  cbRef: React.RefObject<HTMLDivElement | null>;
  coverRef: React.RefObject<HTMLDivElement | null>;
}) {
  const corner = (st: React.CSSProperties) => <Orn style={st} />;
  return (
    <div ref={cbRef} className={`bou-cb ${opening ? "opening" : ""}`} role="button" tabIndex={0} aria-label="Open the book">
      <div className="bou-cb-shadow" />
      <div className="bou-cb-back" />
      <div className="bou-cb-pages" />
      <div className="bou-cb-face" style={{ backgroundImage: `url(${base}/texR.jpg)` }} />
      <div className="bou-cb-rib" />
      <div ref={coverRef} className="bou-cb-cover">
        <div className="bou-cb-front">
          <div className="bou-cb-spine" />
          <div className="bou-cb-gold" />
          {corner({ left: 90, top: 40 })}
          {corner({ right: 40, top: 40, transform: "scaleX(-1)" })}
          {corner({ left: 90, bottom: 40, transform: "scaleY(-1)" })}
          {corner({ right: 40, bottom: 40, transform: "scale(-1)" })}
          <div className="bou-cb-title">
            <div className="l1 bou-gold">The Conversation</div>
            <div className="l2 bou-gold">between</div>
            <div className="l3 bou-gold">Two Souls</div>
            <div className="l4 bou-gold">♡</div>
          </div>
        </div>
        <div className="bou-cb-rear" style={{ backgroundImage: `url(${base}/texL.jpg)` }} />
      </div>
      <div className="bou-cb-hint">Tap to open</div>
    </div>
  );
}

/* ---------- main component ---------- */
export default function BookOfUs({
  spreads = DEFAULT_SPREADS,
  letterLines = DEFAULT_LETTER,
  signature = "Bhavii",
  nameB = "Bhavii",
  nameV = "Vaiduu",
  assetsPath = "/book-of-us",
  height = "100dvh",
  showControls = false,
  skipIntro = false,
  className,
}: BookOfUsProps) {
  const N = spreads.length - 1;
  const ctx: Ctx = { base: assetsPath, nameB, nameV, letter: letterLines, signature };

  const [cur, setCur] = useState(0);
  const [anim, setAnim] = useState<{ a: number; b: number } | null>(null);
  const curRef = useRef(0);
  const busyRef = useRef(false);
  const queuedRef = useRef(0);
  const rafRef = useRef(0);

  const leafL = useRef<HTMLDivElement>(null);
  const leafR = useRef<HTMLDivElement>(null);
  const fitRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const singleRef = useRef(false); // phone portrait: one page at a time
  const onRightRef = useRef(false);
  const [onRight, setOnRight] = useState(false);
  const swipedRef = useRef(false);
  const [phase, setPhase] = useState<"closed" | "opening" | "open">(skipIntro ? "open" : "closed");
  const phaseRef = useRef<"closed" | "opening" | "open">(skipIntro ? "open" : "closed");
  const sceneRef = useRef<HTMLDivElement>(null);
  const cbRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef<(d: number) => void>(() => {});
  const cameraRef = useRef<(animate: boolean) => void>(() => {});

  /* Flip request. A click during a flip is queued (not ignored) so the book always feels responsive. */
  const go = useCallback(
    (d: number) => {
      if (busyRef.current) {
        queuedRef.current = d;
        return;
      }
      const a = curRef.current;
      const b = a + d;
      if (b < 0 || b > N) return;
      busyRef.current = true;
      setAnim({ a, b });
    },
    [N]
  );

  /* Intro: the cover swings open, the book slides to the spine, the open book fades in. */
  const openBook = useCallback(() => {
    if (phaseRef.current !== "closed") return;
    phaseRef.current = "opening";
    setPhase("opening");
    if (singleRef.current) {
      onRightRef.current = false;
      setOnRight(false);
    }
    cameraRef.current(true);
    const scene = sceneRef.current;
    const cb = cbRef.current;
    const cover = coverRef.current;
    const finish = () => {
      phaseRef.current = "open";
      setPhase("open");
    };
    if (!scene || !cb || !cover) {
      finish();
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const D = reduce ? 1 : 2000;
    const SLIDE = 305;
    const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
    const ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
    let t0 = 0;
    const tick = (t: number) => {
      if (!t0) t0 = t;
      const u = Math.min((t - t0) / D, 1);
      const e = ease(u);
      cover.style.transform = `rotateY(${-180 * e}deg)`;
      cb.style.transform = `translateX(${SLIDE * e}px)`;
      scene.style.opacity = String(clamp01((u - 0.35) / 0.5));
      cb.style.opacity = String(1 - clamp01((u - 0.82) / 0.18));
      if (u < 1) requestAnimationFrame(tick);
      else finish();
    };
    requestAnimationFrame(tick);
  }, []);

  /* One step = one spread on wide screens, one single page on phones. */
  const step = useCallback(
    (d: number) => {
      if (phaseRef.current !== "open") {
        if (phaseRef.current === "closed") openBook();
        return;
      }
      if (!singleRef.current) {
        go(d);
        return;
      }
      if (busyRef.current) {
        queuedRef.current = d;
        return;
      }
      const p = curRef.current * 2 + (onRightRef.current ? 1 : 0);
      const p2 = p + d;
      if (p2 < 0 || p2 > N * 2 + 1) return;
      const s2 = Math.floor(p2 / 2);
      const r2 = p2 % 2 === 1;
      onRightRef.current = r2;
      setOnRight(r2);
      if (s2 !== curRef.current) go(s2 - curRef.current);
    },
    [N, go, openBook]
  );
  useIsoLayoutEffect(() => {
    stepRef.current = step;
  }, [step]);

  /* Animation runs with direct style updates (no React re-render per frame). */
  useIsoLayoutEffect(() => {
    if (!anim) return;
    const L = leafL.current!;
    const R = leafR.current!;
    const fwd = anim.b > anim.a;
    const shL = L.lastElementChild as HTMLElement;
    const shR = R.lastElementChild as HTMLElement;
    const apply = (deg: number) => {
      const s = 0.75 * Math.sin((deg * Math.PI) / 180);
      if (deg < 90) {
        R.style.display = "block";
        L.style.display = "none";
        R.style.transform = `rotateY(${-deg}deg)`;
        shR.style.opacity = String(s);
      } else {
        L.style.display = "block";
        R.style.display = "none";
        L.style.transform = `rotateY(${180 - deg}deg)`;
        shL.style.opacity = String(s);
      }
    };
    const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
    apply(fwd ? 0 : 180);
    let t0 = 0;
    const step = (t: number) => {
      if (!t0) t0 = t;
      const u = Math.min((t - t0) / FLIP_MS, 1);
      const e = ease(u);
      apply(fwd ? e * 180 : 180 - e * 180);
      if (u < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        // Leaf stays visible until React has committed the new pages (hidden in the effect below),
        // otherwise the old page blinks for one frame.
        curRef.current = anim.b;
        setCur(anim.b);
        setAnim(null);
        busyRef.current = false;
        const q = queuedRef.current;
        queuedRef.current = 0;
        if (q) setTimeout(() => stepRef.current(q), 0);
      }
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [anim, go]);

  /* Hide the leaves only after the new pages are in the DOM (no blink) */
  useIsoLayoutEffect(() => {
    if (anim) return;
    if (leafL.current) leafL.current.style.display = "none";
    if (leafR.current) leafR.current.style.display = "none";
  }, [anim]);

  /* Keyboard */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if ((e.key === "Enter" || e.key === " ") && phaseRef.current === "closed") {
        e.preventDefault();
        openBook();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, openBook]);

  /* Fit to screen. Wide screens: whole book. Portrait phones: zoom on ONE page (upright, readable). */
  useEffect(() => {
    const LC = [437, 612]; // centre of left page on the photo
    const RC = [1036, 648]; // centre of right page
    const CC = [734, 636]; // centre of the closed book
    const lay = { k: 1, aw: 0, ah: 0 };
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
    const camera = (animate: boolean) => {
      const stage = stageRef.current;
      if (!stage) return;
      if (singleRef.current) {
        const c = phaseRef.current === "closed" ? CC : onRightRef.current ? RC : LC;
        const tx = clamp(lay.aw / 2 - c[0] * lay.k, lay.aw - STAGE_W * lay.k, 0);
        const ty = clamp(lay.ah / 2 - c[1] * lay.k, lay.ah - STAGE_H * lay.k, 0);
        stage.style.transition = animate ? `transform ${FLIP_MS}ms ease-in-out` : "none";
        stage.style.transform = `translate(${tx}px,${ty}px) scale(${lay.k})`;
      } else {
        stage.style.transition = "none";
        stage.style.transform = `scale(${lay.k})`;
      }
    };
    cameraRef.current = camera;
    const resize = () => {
      const fit = fitRef.current;
      if (!fit) return;
      const host = fit.parentElement!;
      const aw = host.clientWidth - 8;
      const ah = host.clientHeight - (showControls ? 56 : 8);
      const single = aw < ah;
      singleRef.current = single;
      lay.aw = aw;
      lay.ah = ah;
      if (single) {
        lay.k = Math.max(aw / 640, ah / STAGE_H);
        fit.style.width = aw + "px";
        fit.style.height = ah + "px";
        fit.style.overflow = "hidden";
      } else {
        lay.k = Math.min(aw / STAGE_W, ah / STAGE_H, 1.1);
        fit.style.width = STAGE_W * lay.k + "px";
        fit.style.height = STAGE_H * lay.k + "px";
        fit.style.overflow = "visible";
      }
      camera(false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(fitRef.current!.parentElement!);
    window.addEventListener("resize", resize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [showControls]);

  /* Phone: slide the camera to the page we moved to (runs together with the flip) */
  useEffect(() => {
    cameraRef.current(true);
  }, [onRight]);

  /* Tap left / right side, or swipe */
  const onClick = (e: React.MouseEvent) => {
    if (swipedRef.current) return; // a swipe already handled this touch
    const r = fitRef.current!.getBoundingClientRect();
    step((e.clientX - r.left) / r.width > 0.5 ? 1 : -1);
  };
  const touch = useRef<[number, number] | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touch.current = [e.touches[0].clientX, e.touches[0].clientY];
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const st = touch.current;
    touch.current = null;
    if (!st) return;
    const d = e.changedTouches[0].clientX - st[0];
    if (Math.abs(d) > 40) {
      swipedRef.current = true; // stop the follow-up click from flipping twice
      setTimeout(() => (swipedRef.current = false), 400);
      step(d < 0 ? 1 : -1);
    }
  };

  /* Which page sits on each side right now */
  const A = anim?.a ?? cur;
  const B = anim?.b ?? cur;
  const fwd = B > A;
  const baseLeft = anim ? (fwd ? spreads[A].left : spreads[B].left) : spreads[cur].left;
  const baseRight = anim ? (fwd ? spreads[B].right : spreads[A].right) : spreads[cur].right;
  const leafRight = anim ? (fwd ? spreads[A].right : spreads[B].right) : null;
  const leafLeft = anim ? (fwd ? spreads[B].left : spreads[A].left) : null;

  return (
    <div className={`bou-root ${className ?? ""}`} style={{ height }}>
      <style>{CSS}</style>
      <div ref={fitRef} className="bou-fit" onClick={onClick} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div ref={stageRef} className="bou-stage" style={{ backgroundImage: `url(${assetsPath}/table.jpg)` }}>
          <div ref={sceneRef} className="bou-scene" style={{ backgroundImage: `url(${assetsPath}/clean.jpg)`, opacity: phase === "open" ? 1 : 0 }}>
          <div className="bou-plane" style={{ transform: MATRIX_L }}>
            <div className="bou-persp">
              <div className="bou-pg"><Page p={baseLeft} ctx={ctx} /></div>
              <div ref={leafL} className="bou-leaf bou-leafL" style={{ transformOrigin: "100% 50%", backgroundImage: `url(${assetsPath}/texL.jpg)` }}>
                <div className="bou-pg">{leafLeft && <Page p={leafLeft} ctx={ctx} />}</div>
                <div className="bou-sh" />
              </div>
            </div>
          </div>
          <div className="bou-plane" style={{ transform: MATRIX_R }}>
            <div className="bou-persp">
              <div className="bou-pg"><Page p={baseRight} ctx={ctx} /></div>
              <div ref={leafR} className="bou-leaf bou-leafR" style={{ transformOrigin: "0 50%", backgroundImage: `url(${assetsPath}/texR.jpg)` }}>
                <div className="bou-pg">{leafRight && <Page p={leafRight} ctx={ctx} />}</div>
                <div className="bou-sh" />
              </div>
            </div>
          </div>
          </div>
          <div className="bou-glow" />
          {phase !== "open" && <ClosedBook base={assetsPath} opening={phase === "opening"} cbRef={cbRef} coverRef={coverRef} />}
        </div>
      </div>
      {showControls && (
        <div className="bou-ctl">
          <button aria-label="Previous page" disabled={cur === 0 && !anim} onClick={() => step(-1)}>Previous</button>
          <span>Pages {cur * 2 + 1}–{cur * 2 + 2} of {N * 2 + 2}</span>
          <button aria-label="Next page" disabled={cur === N && !anim} onClick={() => step(1)}>Next</button>
        </div>
      )}
    </div>
  );
}

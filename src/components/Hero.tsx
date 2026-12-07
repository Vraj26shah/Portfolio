import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { FiArrowDownRight, FiArrowUpRight } from "react-icons/fi";
import DecryptedText from "./bits/DecryptedText";
import Magnet from "./bits/Magnet";
import { RESUME_URL } from "../data";
import { prefersReduced, scrollToHash } from "../motion";

const COLS = 6;
const ROWS = 3;

/** A word drawn as COLS×ROWS clipped copies, so its tiles can arrive scrambled. */
function TileWord({ word }: { word: string }) {
  const cells = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const top = (r * 100) / ROWS;
      const left = (c * 100) / COLS;
      const bottom = 100 - ((r + 1) * 100) / ROWS;
      const right = 100 - ((c + 1) * 100) / COLS;
      cells.push(
        <span
          key={`${r}-${c}`}
          className="tile-word__cell"
          data-r={r}
          data-c={c}
          style={{ clipPath: `inset(${top}% ${right}% ${bottom}% ${left}%)` }}
        >
          {word}
        </span>,
      );
    }
  }
  return (
    <span className="tile-word" aria-hidden="true">
      <span className="tile-word__sizer">{word}</span>
      {cells}
    </span>
  );
}

function LocalTime() {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular">{t} IST</span>;
}

const fragments = [
  { cls: "frag--a", depth: 260, d: 34, body: (<><b>ld.param.u64</b> %rd1, [in];<br /><s>mov.u32 %r9, %r9;</s><br /><b>add.s32</b> %r2, %r1, 4;</>) },
  { cls: "frag--b", depth: 420, d: 60, body: (<><i className="ok" /> 452 passed <span>· 0 failed</span></>) },
  { cls: "frag--c", depth: 160, d: 22, body: (<>razorpay_signature<br /><b>HMAC-SHA256</b> verified</>) },
  { cls: "frag--d", depth: 340, d: 46, body: (<>Analyzer → Executor →<br />Validator → <b>Reporter</b></>) },
  { cls: "frag--e", depth: 520, d: 74, body: (<>regs <b>28 → 15</b></>) },
];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const q = gsap.utils.selector(ref);

      // 1. Entrance: every tile starts at another tile's position, then settles.
      q(".tile-word").forEach((word: Element) => {
        const cells = Array.from(word.querySelectorAll<HTMLElement>(".tile-word__cell"));
        const slots = gsap.utils.shuffle(cells.map((c) => ({ r: +c.dataset.r!, c: +c.dataset.c! })));
        cells.forEach((cell, i) => {
          const from = slots[i];
          gsap.fromTo(
            cell,
            {
              xPercent: (from.c - +cell.dataset.c!) * (100 / COLS),
              yPercent: (from.r - +cell.dataset.r!) * (100 / ROWS),
              color: i % 5 === 0 ? "#ff5a1f" : undefined,
            },
            { xPercent: 0, yPercent: 0, color: "inherit", duration: 1.1, delay: 0.25 + Math.random() * 0.55, ease: "expo.inOut" },
          );
        });
      });
      gsap.from(q(".hero__rise"), { y: 28, autoAlpha: 0, duration: 0.9, stagger: 0.08, delay: 1.1, ease: "power3.out" });
      gsap.from(q(".frag"), { autoAlpha: 0, scale: 0.9, duration: 1, stagger: 0.1, delay: 1.3, ease: "power3.out" });

      // 2. Scroll-out: four depths leave at four speeds.
      const st = { trigger: ref.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(q(".hero__name"), { yPercent: -38, scale: 0.92, ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__grid"), { yPercent: 18, ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__foot"), { y: -90, autoAlpha: 0, ease: "none", scrollTrigger: { ...st, end: "60% top" } });
      q(".frag").forEach((el: HTMLElement) => {
        gsap.to(el, { y: -parseFloat(el.dataset.depth!), ease: "none", scrollTrigger: st });
      });
    },
    { scope: ref },
  );

  return (
    <section id="home" ref={ref} className="hero" data-theme="ink">
      <div className="hero__grid" aria-hidden="true" />

      <div className="hero__frags" aria-hidden="true">
        {fragments.map((f) => (
          <div key={f.cls} className={`frag ${f.cls}`} data-depth={f.depth}>
            <div className="frag__in" style={{ ["--d" as string]: f.d }}>{f.body}</div>
          </div>
        ))}
      </div>

      <div className="wrap hero__inner">
        <div className="hero__top hero__rise">
          <span className="mono">
            <DecryptedText text="Software engineer · Bhopal, India" animateOn="view" sequential speed={28} revealDirection="start" />
          </span>
          <span className="mono hero__status"><i className="dot" /> Open to SDE roles · 2027</span>
        </div>

        <h1 className="hero__name">
          <span className="sr-only">Vraj Shah, software engineer</span>
          <TileWord word="VRAJ" />
          <TileWord word="SHAH" />
        </h1>

        <div className="hero__foot">
          <p className="hero__lede hero__rise">
            I write compilers, run a paid notes platform for 500+ students, and shipped Flutter and FastAPI
            at Inspira this summer. Final-year CS at VIT Bhopal.
          </p>
          <div className="hero__actions hero__rise">
            <Magnet padding={60} magnetStrength={4} tilt={0}>
              <a className="btn btn--solid" href="#work" onClick={(e) => { e.preventDefault(); scrollToHash("#work"); }}>
                See the work <FiArrowDownRight />
              </a>
            </Magnet>
            <Magnet padding={60} magnetStrength={4} tilt={0}>
              <a className="btn btn--line" href={RESUME_URL} target="_blank" rel="noreferrer">
                Read my résumé <FiArrowUpRight />
              </a>
            </Magnet>
          </div>
          <div className="hero__meta mono hero__rise">
            <span>Local time</span>
            <LocalTime />
          </div>
        </div>
      </div>
    </section>
  );
}

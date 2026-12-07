import { useRef, useState, useEffect } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { FiArrowDownRight, FiArrowUpRight } from "react-icons/fi";
import LiquidEther from "./bits/LiquidEther";
import HeroName from "./HeroName";
import RoleRotator from "./RoleRotator";
import Magnet from "./bits/Magnet";
import { RESUME_URL } from "../data";
import { prefersReduced, scrollToHash, afterPaint } from "../motion";

const ROLES = ["software engineer", "full-stack developer", "backend engineer", "Flutter developer", "AI engineer", "systems engineer"];
// One warm family: signal orange, amber, ember red.
const FLUID = ["#ff5a1f", "#ffb347", "#c2321b"];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  // The WebGL fluid runs everywhere it can run smoothly (touch drags it on phones too);
  // low-memory or low-core devices get a CSS glow that costs almost nothing.
  const [mobile] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 899px)").matches);
  const [fluid] = useState(() => {
    if (typeof window === "undefined") return false;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const weak = (nav.deviceMemory ?? 8) <= 3 || (nav.hardwareConcurrency ?? 8) <= 4;
    return !weak && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  // The fluid starts after the first paint, over the CSS glow, so it never delays the first view.
  const [fluidOn, setFluidOn] = useState(false);
  useEffect(() => (fluid ? afterPaint(() => setFluidOn(true)) : undefined), [fluid]);

  useGSAP(
    (ctx) => {
      if (prefersReduced()) return;
      return afterPaint(() => ctx.add(() => {
      const q = gsap.utils.selector(ref);
      const st = { trigger: ref.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(q(".hero__name"), { yPercent: -60, ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__bg"), { yPercent: 30, ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__veil"), { opacity: 1, ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__bottom"), { y: -40, ease: "none", scrollTrigger: st });
      }));
    },
    { scope: ref },
  );


  return (
    <section id="home" ref={ref} className="hero">
      <div className="hero__bg" aria-hidden="true">
        {fluidOn ? (
          <LiquidEther
            colors={FLUID}
            mouseForce={18}
            cursorSize={mobile ? 70 : 100}
            resolution={mobile ? 0.2 : 0.28}
            autoDemo
            autoSpeed={0.4}
            autoIntensity={2}
            maxDevicePixelRatio={1}
          />
        ) : (
          <div className="hero__glow"><i /><i /><i /></div>
        )}
      </div>
      <div className="hero__veil" aria-hidden="true" />

      <div className="wrap hero__inner">
        <div className="hero__top hero__rise" style={{ ["--r" as string]: 0 }}>
          <span className="mono">Bhopal, India · Remote or on-site</span>
          <span className="mono">Open to full-time and intern roles · Class of 2027</span>
        </div>

        <HeroName />

        <div className="hero__bottom">
          <p className="hero__line hero__rise" style={{ ["--r" as string]: 1 }}>
            <span>Hire me as a</span>
            <RoleRotator words={ROLES} className="hero__rot" />
          </p>
          <p className="hero__lede hero__rise" style={{ ["--r" as string]: 2 }}>
            Final-year CS at VIT Bhopal. I run ScholarStack for 500+ paying students, wrote a PTX assembler in C++,
            and shipped Flutter and FastAPI at Inspira.
          </p>
          <div className="hero__actions hero__rise" style={{ ["--r" as string]: 3 }}>
            <Magnet padding={70} magnetStrength={3} tilt={0}>
              <a className="btn btn--solid" href="#work" onClick={(e) => { e.preventDefault(); scrollToHash("#work"); }}>
                See my work <FiArrowDownRight />
              </a>
            </Magnet>
            <Magnet padding={70} magnetStrength={3} tilt={0}>
              <a className="btn btn--glass" href={RESUME_URL} target="_blank" rel="noreferrer">
                Résumé PDF <FiArrowUpRight />
              </a>
            </Magnet>
          </div>
        </div>
      </div>
    </section>
  );
}

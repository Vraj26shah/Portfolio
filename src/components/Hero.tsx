import { useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { FiArrowDownRight, FiArrowUpRight } from "react-icons/fi";
import LiquidEther from "./bits/LiquidEther";
import Shuffle from "./bits/Shuffle";
import RotatingText from "./bits/RotatingText";
import Magnet from "./bits/Magnet";
import { RESUME_URL } from "../data";
import { prefersReduced, scrollToHash } from "../motion";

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

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const q = gsap.utils.selector(ref);
      gsap.from(q(".hero__rise"), { y: 26, autoAlpha: 0, duration: 0.9, stagger: 0.08, delay: 0.5, ease: "power3.out" });
      const st = { trigger: ref.current, start: "top top", end: "bottom top", scrub: true };
      gsap.to(q(".hero__name"), { yPercent: -60, ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__bg"), { yPercent: 30, ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__veil"), { opacity: 1, ease: "none", scrollTrigger: st });
      gsap.to(q(".hero__bottom"), { y: -40, ease: "none", scrollTrigger: st });
    },
    { scope: ref },
  );

  const shuffle = { shuffleDirection: "up" as const, duration: 0.5, shuffleTimes: 2, stagger: 0.04, triggerOnHover: true, triggerOnce: true, scrambleCharset: "ABCDEFGHJKLMNPRSTUVXYZ0123456789", tag: "span" as const };

  return (
    <section id="home" ref={ref} className="hero">
      <div className="hero__bg" aria-hidden="true">
        {fluid ? (
          <LiquidEther
            colors={FLUID}
            mouseForce={18}
            cursorSize={mobile ? 70 : 100}
            resolution={mobile ? 0.22 : 0.35}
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
        <div className="hero__top hero__rise">
          <span className="mono">Bhopal, India · Remote or on-site</span>
          <span className="mono">Open to full-time and intern roles · Class of 2027</span>
        </div>

        <h1 className="hero__name" aria-label="Vraj Shah">
          <Shuffle text="VRAJ" {...shuffle} />
          <Shuffle text="SHAH" {...shuffle} />
        </h1>

        <div className="hero__bottom">
          <p className="hero__line hero__rise">
            <span>Hire me as a</span>
            <RotatingText texts={ROLES} mainClassName="hero__rot" staggerFrom="last" staggerDuration={0.02} rotationInterval={2400} />
          </p>
          <p className="hero__lede hero__rise">
            Final-year CS at VIT Bhopal. I run ScholarStack for 500+ paying students, wrote a PTX assembler in C++,
            and shipped Flutter and FastAPI at Inspira.
          </p>
          <div className="hero__actions hero__rise">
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

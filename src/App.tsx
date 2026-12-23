import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  FiArrowUpRight, FiBriefcase, FiDownload, FiFileText, FiGithub, FiGrid, FiHome, FiLinkedin, FiMail, FiLayers, FiSmartphone,
} from "react-icons/fi";
import Hero from "./components/Hero";
import Architecture from "./components/Architecture";
import TargetCursor from "./components/bits/TargetCursor";
import ContactForm from "./components/ContactForm";
import { visuals } from "./components/Visuals";
import ClickSpark from "./components/bits/ClickSpark";
import Counter from "./components/Counter";
import SpotlightCard from "./components/bits/SpotlightCard";
import Dock from "./components/bits/Dock";
import SkillBalls from "./components/SkillBalls";
import FloatHeading from "./components/FloatHeading";
import RollWord from "./components/RollWord";
import Magnet from "./components/bits/Magnet";
import {
  APK_URL, archive, EMAIL, experience, papers, projects, RESUME_URL, socials, toolbox, type Project, roles } from "./data";
import { bindDepthLayers, prefersReduced, scrollToHash, afterPaint, keepTriggersFresh } from "./motion";
import "./App.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const open = (url: string) => window.open(url, "_blank", "noopener");
const social = (label: string) => socials.find((s) => s.label === label)!.href;

function Media({ p }: { p: Project }) {
  const Visual = visuals[p.id];
  if (p.phones) {
    return (
      <div className="media media--phones">
        {p.phones.map((src, i) => (
          <img key={src} src={src} alt={`ShopSphere screen ${i + 1}`} className="phone-shot" style={{ ["--i" as string]: i }} width={412} height={915} loading="lazy" decoding="async" />
        ))}
      </div>
    );
  }
  if (p.shot) {
    return (
      <div className="media">
        <a className="browser cursor-target" href={p.live} target="_blank" rel="noreferrer" aria-label={`Open ${p.title} live`}>
          <div className="browser__bar"><i /><i /><i /><span>{p.live?.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span></div>
          <img src={p.shot} alt={`${p.title} live site`} width={1440} height={900} loading="lazy" decoding="async" />
        </a>
        <div className="media__float" data-float>
          {Visual && <Visual />}
        </div>
      </div>
    );
  }
  return (
    <div className="media media--solo">
      {Visual && <Visual />}
    </div>
  );
}

function Bento() {
  // The clock writes its text directly, so the cards never re-render while you scroll.
  const clock = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
    const f = () => {
      const parts = fmt.formatToParts(new Date());
      const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
      const time = `${get("hour")}:${get("minute")}`, ampm = get("dayPeriod").toUpperCase();
      const el = clock.current;
      if (!el || el.dataset.t === time + ampm) return;
      el.dataset.t = time + ampm;
      el.textContent = time;
      const s = document.createElement("span");
      s.className = "bento__ampm";
      s.textContent = ampm;
      el.append(s);
    };
    f();
    const id = setInterval(f, 20000);
    return () => clearInterval(id);
  }, []);
  const card = "bento__card cursor-target";
  return (
    <div className="bento">
      <SpotlightCard className={`${card} bento--big`} spotlightColor="rgba(255,90,31,.28)" theme="dark">
        <span className="mono bento__k">Founder · since Sep 2023</span>
        <p className="bento__huge"><Counter to={500} duration={2} suffix="+" /></p>
        <p className="bento__t">students pay for notes on ScholarStack, a marketplace I built and still run alone.</p>
        <div className="bento__row">
          <span><b><Counter to={10000} duration={2} separator="," prefix="₹" suffix="+" /></b> a month</span>
          <span><b>99%+</b> uptime</span>
          <span><b>0</b> files downloaded</span>
        </div>
      </SpotlightCard>
      <SpotlightCard className={`${card} bento--award`} spotlightColor="rgba(255,179,71,.3)" theme="dark">
        <span className="mono bento__k">Hackathon</span>
        <p className="bento__big">Runner-up</p>
        <p className="bento__t">HackByte, IIT Jabalpur. A 36-hour build. Also a Solvit Hackathon finalist.</p>
      </SpotlightCard>
      <SpotlightCard className={card} spotlightColor="rgba(47,107,255,.3)" theme="dark">
        <span className="mono bento__k">VIT Bhopal · B.Tech CSE</span>
        <p className="bento__big"><Counter to={8.56} decimals={2} duration={1.6} /></p>
        <p className="bento__t">CGPA, graduating 2027.</p>
      </SpotlightCard>
      <SpotlightCard className={card} spotlightColor="rgba(255,90,31,.25)" theme="dark">
        <span className="mono bento__k">Latest build</span>
        <p className="bento__mid">ptxlite</p>
        <p className="bento__t">A PTX assembler in C++17. Cut kernels from 15 to 8 instructions.</p>
      </SpotlightCard>
      <SpotlightCard className={card} spotlightColor="rgba(60,207,122,.25)" theme="dark">
        <span className="mono bento__k">Bhopal, India</span>
        <p ref={clock} className="bento__big tabular" />
        <p className="bento__t">My local time, IST.</p>
      </SpotlightCard>
      <a className="bento__link" href={social("Medium")} target="_blank" rel="noreferrer">
        <SpotlightCard className={`${card} bento--wide`} spotlightColor="rgba(255,255,255,.18)" theme="dark">
          <span className="mono bento__k">Writing</span>
          <p className="bento__mid"><Counter to={40} duration={1.4} suffix="+" /> articles · 2 papers in publication</p>
          <p className="bento__t">On systems and software architecture, on Medium. Read them <FiArrowUpRight /></p>
        </SpotlightCard>
      </a>
    </div>
  );
}

// Sizes set in script follow the root font size (index.css): 1 at the 1440x900 design size, more on big screens.
const uiScale = () => (typeof window === "undefined" ? 1 : parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1);

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const [arch, setArch] = useState<Project | null>(null);
  // Opening "How it's built" adds a history entry, so the phone's back gesture or the browser's Back
  // button closes it instead of leaving the site. Closing it any other way takes that entry back off.
  const openArch = useCallback((p: Project) => {
    if (!history.state?.arch) history.pushState({ ...history.state, arch: true }, "");
    setArch(p);
  }, []);
  const closeArch = useCallback(() => {
    if (history.state?.arch) history.back(); // popstate below clears it
    else setArch(null);
  }, []);
  useEffect(() => {
    const onPop = () => { if (!history.state?.arch) setArch(null); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const [desktop] = useState(() => typeof window !== "undefined" && window.matchMedia("(pointer: fine) and (min-width: 900px)").matches);
  const [UI_SCALE, setUiScale] = useState(uiScale);
  useEffect(() => {
    let t = 0;
    const on = () => { clearTimeout(t); t = window.setTimeout(() => setUiScale(uiScale()), 150); };
    window.addEventListener("resize", on);
    return () => { clearTimeout(t); window.removeEventListener("resize", on); };
  }, []);

  useEffect(() => {
    // #how-<project> opens that project's architecture directly, so a diagram can be linked to.
    const m = location.hash.match(/^#how-(.+)$/);
    const hit = m && projects.find((p) => p.id === m[1]);
    if (hit) openArch(hit);
  }, [openArch]);

  useEffect(() => {
    history.scrollRestoration = "manual";
  }, []);

  useGSAP(
    (ctx) => {
      if (prefersReduced()) return;
      let cleanup = () => {};
      const stopFresh = keepTriggersFresh();
      const cancel = afterPaint(() => ctx.add(() => {
      bindDepthLayers(root.current!);

      // Stacked project cards: each one shrinks back as the next slides over it.
      const mm = gsap.matchMedia();
      // Phone cards are taller than the screen: each sticks once its bottom reaches the bottom of the screen,
      // so it is read in full before the next one slides over it.
      const setTops = () => {
        // phones, and wide screens too short for a whole card (a phone turned sideways); matches App.css
        const phone = window.matchMedia("(max-width: 899px), (max-height: 560px)").matches;
        gsap.utils.toArray<HTMLElement>(".pcard").forEach((card) => {
          // an upright desktop monitor: the card is shorter than the screen (App.css), so it is held in the middle
          const tall = !phone && window.matchMedia("(max-aspect-ratio: 1/1)").matches;
          card.style.top = phone ? `${Math.min(64, window.innerHeight - card.offsetHeight)}px`
            : tall ? `${Math.max(0, Math.round((window.innerHeight - card.offsetHeight) / 2))}px` : "";
        });
      };
      setTops();
      ScrollTrigger.addEventListener("refreshInit", setTops);
      mm.add("(min-width: 0px)", () => {
        gsap.utils.toArray<HTMLElement>(".pstack").forEach((stack) => {
        const cards = Array.from(stack.querySelectorAll<HTMLElement>(":scope > .pcard"));
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (next) {
            const st = { trigger: next, start: "top bottom", end: () => `top ${Math.max(0, parseFloat(next.style.top) || 0)}px`, scrub: true };
            gsap.to(card.querySelector(".pcard__in"), { scale: 0.94, ease: "none", scrollTrigger: st });
            gsap.to(card.querySelector(".pcard__shade"), { opacity: 0.35, ease: "none", scrollTrigger: st });
          }
          if (card.querySelector("[data-float]")) gsap.fromTo(card.querySelectorAll("[data-float]"), { y: 120 }, { y: -60, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
          gsap.fromTo(card.querySelector(".pcard__num"), { yPercent: 40 }, { yPercent: -40, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
        });
        });
      });

      // ScholarStack tile reader and ptxlite fold, inside the cards.
      gsap.utils.toArray<HTMLElement>(".pcard").forEach((card) => {
        const tiles = card.querySelectorAll<HTMLElement>(".reader__tile");
        if (tiles.length) {
          const slots = gsap.utils.shuffle(Array.from(tiles).map((t) => ({ r: +t.dataset.r!, c: +t.dataset.c! })));
          tiles.forEach((t, i) =>
            gsap.fromTo(t, { xPercent: (slots[i].c - +t.dataset.c!) * 25, yPercent: (slots[i].r - +t.dataset.r!) * 20 }, {
              xPercent: 0, yPercent: 0, duration: 1.1, delay: 0.2, ease: "power3.inOut", scrollTrigger: { trigger: card, start: "top 55%", once: true },
            }));
        }
        const dead = card.querySelectorAll(".code__lines .is-dead");
        if (dead.length) {
          const tl = gsap.timeline({ delay: 0.3, scrollTrigger: { trigger: card, start: "top 40%", once: true } });
          tl.to(dead, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, duration: 0.6, stagger: 0.12, ease: "power2.inOut" }, 0);
          card.querySelectorAll<HTMLElement>("[data-from]").forEach((n) => {
            const o = { v: +n.dataset.from! };
            tl.to(o, { v: +n.dataset.to!, duration: 1.2, ease: "power2.out", onUpdate: () => { n.textContent = String(Math.round(o.v)); } }, 0);
          });
        }
      });

      // Cards rise into the grid together; when done the inline transform is removed, so every card sits exactly on its row.
      gsap.from(".bento__card", { y: 60, opacity: 0, duration: 0.9, stagger: 0.07, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: ".bento", start: "top 85%", once: true } });
      // Experience: the sticky year follows whichever entry is in the middle of the screen.
      const yearEl = document.querySelector<HTMLElement>(".xp__big");
      gsap.utils.toArray<HTMLElement>(".xp__item").forEach((item) => {
        ScrollTrigger.create({
          trigger: item, start: "top 55%", end: "bottom 55%",
          onToggle: (self) => {
            item.classList.toggle("is-on", self.isActive);
            if (self.isActive && yearEl && yearEl.textContent !== item.dataset.year) {
              yearEl.textContent = item.dataset.year!;
              gsap.fromTo(yearEl, { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "power3.out", overwrite: true });
            }
          },
        });
      });
      gsap.fromTo(".resume__page", { y: 160 }, { y: -80, ease: "none", scrollTrigger: { trigger: ".resume", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".resume__ghost", { y: 60 }, { y: -160, ease: "none", scrollTrigger: { trigger: ".resume", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".contact__mail", { xPercent: 12 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "top 25%", scrub: true } });
      ScrollTrigger.refresh();
      cleanup = () => { mm.revert(); ScrollTrigger.removeEventListener("refreshInit", setTops); };
      }));
      return () => { cancel(); stopFresh(); cleanup(); };
    },
    { scope: root },
  );

  const dockItems = useMemo(() => [
    { icon: <FiHome />, label: "Home", onClick: () => scrollToHash("#home") },
    { icon: <FiGrid />, label: "Work", onClick: () => scrollToHash("#work") },
    { icon: <FiBriefcase />, label: "Experience", onClick: () => scrollToHash("#experience") },
    { icon: <FiFileText />, label: "Résumé", onClick: () => scrollToHash("#resume") },
    { separator: true },
    { icon: <FiGithub />, label: "GitHub", onClick: () => open(social("GitHub")) },
    { icon: <FiLinkedin />, label: "LinkedIn", onClick: () => open(social("LinkedIn")) },
    { icon: <FiMail />, label: "Write to me", onClick: () => scrollToHash("#contact") },
  ], []);


  return (
    <ClickSpark sparkColor={["#ff5a1f", "#ffb347", "#f4f1ea"]} sparkCount={10} sparkRadius={24} sparkSize={10} duration={450} shape="line">
      <div ref={root} className="site">
        <a className="skip" href="#main">Skip to content</a>
        {desktop && <TargetCursor targetSelector="a, button, .cursor-target" cursorColor="#ffffff" spinDuration={3} hoverDuration={0.12} showLabel={false} />}

        <header className="top">
          <div className="wrap top__in">
            <a className="top__mark" href="#home" onClick={(e) => { e.preventDefault(); scrollToHash("#home"); }}>
              <span className="top__tile" aria-hidden="true"><i /><i /><i /><i /></span>Vraj Shah
            </a>
            <a className="btn btn--sm btn--glass top__mail" href={`mailto:${EMAIL}`}><FiMail /> <span>{EMAIL}</span></a>
          </div>
        </header>

        <main id="main">
          <Hero />

          <div className="band" aria-hidden="true">
            {[
              "ScholarStack ✦ ptxlite ✦ AgentForge ✦ ShopSphere ✦ Father’s Advice ✦",
              "C++ ✦ TypeScript ✦ Python ✦ Dart ✦ Flutter ✦ FastAPI ✦ Cloudflare ✦",
            ].map((t, i) => (
              <div key={t} className={`marquee${i ? " marquee--rev marquee--outline" : ""}`}>
                <div className="marquee__track">{[0, 1, 2, 3].map((k) => <span key={k}>{t}&nbsp;</span>)}</div>
              </div>
            ))}
          </div>

          <section id="about" className="about">
            <div className="wrap">
              <p className="mono label">About</p>
              <FloatHeading>A final-year student who already runs a product 500+ students pay for.</FloatHeading>
              <Bento />
            </div>
          </section>

          <section id="work" className="work">
            <div className="wrap work__head">
              <p className="mono label">Work</p>
              <FloatHeading>Five projects, all shipped. Open them, install one, read the code.</FloatHeading>
            </div>
            <div className="pstack">
              {projects.map((p, i) => (
                <article key={p.id} className="pcard" id={`p-${p.id}`} style={{ ["--ground" as string]: p.ground, ["--tint" as string]: p.tint, zIndex: i + 1 }}>
                  <div className="pcard__in">
                    <span className="pcard__shade" aria-hidden="true" />
                    <span className="pcard__num" aria-hidden="true">{p.index}</span>
                    <div className="pcard__grid">
                      <div className="pcard__copy">
                        <p className="mono pcard__meta"><span>{p.index} / 05</span><span>{p.when}</span></p>
                        <h3 className="pcard__title">{p.title}</h3>
                        <p className="pcard__kind">{p.kind}</p>
                        <p className="pcard__body">{p.body}</p>
                        <dl className="pcard__facts">
                          {p.facts.map((f) => (<div key={f.label}><dd>{f.value}</dd><dt>{f.label}</dt></div>))}
                        </dl>
                        <ul className="chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
                        <div className="pcard__links">
                          {p.live && <a className="btn btn--tint" href={p.live} target="_blank" rel="noreferrer">{p.liveLabel} <FiArrowUpRight /></a>}
                          {p.apk && <a className="btn btn--tint" href={APK_URL} download><FiSmartphone /> Download the APK</a>}
                          <a className="btn btn--glass" href={p.github} target="_blank" rel="noreferrer"><FiGithub /> Code</a>
                          <button className="btn btn--glass" onClick={() => openArch(p)}><FiLayers /> How it’s built</button>
                        </div>
                        {p.apk && <p className="pcard__note mono">Android 64-bit · 23 MB · v1.0.0</p>}
                      </div>
                      <div className="pcard__media">
                        <Media p={p} />
                      </div>
                    </div>
                  </div>
                </article>
              )).flatMap((el, i) => (i < projects.length - 1 ? [el, <div key={`gap-${i}`} className="pstack__hold" aria-hidden="true" />] : [el]))}
            </div>

            <div className="wrap more">
              <p className="mono label">Also on GitHub</p>
              <ul className="more__list">
                {archive.map((a) => (
                  <li key={a.title}>
                    <a className="more__row" href={a.href} target="_blank" rel="noreferrer">
                      <span className="more__t">{a.title}</span>
                      <span className="more__w">{a.what}</span>
                      <span className="mono more__s">{a.stack}</span>
                      <FiArrowUpRight aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section id="experience" className="xp">
            <div className="wrap xp__grid">
              <div className="xp__side">
                <p className="mono label">Experience</p>
                <FloatHeading className="xp__title">Where I’ve worked and studied.</FloatHeading>
                <p className="xp__big" aria-hidden="true">{experience[0].mark}</p>
              </div>
              <ol className="xp__list">
                {experience.map((e, i) => (
                  <li key={e.org} className={`xp__item${i === 0 ? " is-on" : ""}`} data-year={e.mark}>
                    <p className="mono xp__when"><span>{e.kind}</span>{e.when}</p>
                    <h3 className="xp__org">{e.org}</h3>
                    <p className="xp__role">{e.role}</p>
                    <ul className="xp__pts">{e.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                    <ul className="xp__tags">{e.tags.map((t) => <li key={t} className="mono">{t}</li>)}</ul>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section id="toolbox" className="tools">
            <div className="wrap">
              <p className="mono label">Roles and skills</p>
              <FloatHeading>Not one role. Six, with proof.</FloatHeading>
              <div className="tools__grid">
                <ol className="roles">
                  {roles.map((r, i) => (
                    <li key={r.title} className="roles__row">
                      <span className="mono roles__n">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3>{r.title}</h3>
                        <p>{r.proof}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="tools__pit">
                  <SkillBalls />
                  <ul className="ideas">
                    {toolbox.find((g) => g.group === "Ideas I use")!.tools.map((t) => <li key={t.name}>{t.name}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section id="writing" className="writing">
            <div className="wrap">
              <p className="mono label">Writing</p>
              <div className="papers">
                {papers.map((p, i) => (
                  <a key={p.href} className="paper cursor-target" href={p.href} target="_blank" rel="noreferrer">
                    <span className="mono paper__tag">Paper 0{i + 1} <em className="paper__status"><i aria-hidden="true" />In publication</em></span>
                    <strong>{p.title}</strong>
                    <span className="paper__go">Read the manuscript <FiArrowUpRight /></span>
                  </a>
                ))}
                <a className="paper paper--medium cursor-target" href={social("Medium")} target="_blank" rel="noreferrer">
                  <span className="mono">Medium · 40+ articles</span>
                  <strong>Systems and software architecture, written up as I learn it.</strong>
                  <span className="paper__go">Read on Medium <FiArrowUpRight /></span>
                </a>
              </div>
            </div>
          </section>

          <section id="resume" className="resume">
            <span className="resume__ghost" aria-hidden="true">RÉSUMÉ</span>
            <div className="wrap resume__grid">
              <div>
                <p className="mono label">Résumé</p>
                <FloatHeading>One page. Every number on it is real.</FloatHeading>
                <p className="resume__p">Updated December 2026. One page: education, skills, Inspira, ScholarStack, four projects and the hackathons.</p>
                <div className="resume__actions">
                  <Magnet padding={60} magnetStrength={3} tilt={0}>
                    <a className="btn btn--solid" href={RESUME_URL} target="_blank" rel="noreferrer">Open the PDF <FiArrowUpRight /></a>
                  </Magnet>
                  <a className="btn btn--glass" href={RESUME_URL} download="Vraj_Shah_Resume.pdf"><FiDownload /> Download</a>
                </div>
              </div>
              <a className="resume__page cursor-target" href={RESUME_URL} target="_blank" rel="noreferrer" aria-label="Open Vraj Shah's résumé PDF">
                <img src="/work/resume-page.webp" alt="First page of Vraj Shah's résumé" width={900} height={1165} loading="lazy" decoding="async" />
              </a>
            </div>
          </section>

          <section id="contact" className="contact">
            <div className="wrap">
              <p className="mono label">Contact</p>
              <h2 className="contact__h" aria-label="Let’s talk">
                <RollWord text="LET’S" delay={150} /> <RollWord text="TALK" delay={150} />
              </h2>
              <p className="contact__sub">Hiring for engineering, full-stack, backend, mobile or AI work? The form goes straight to my inbox, and you get a copy.</p>
            </div>
            <a className="contact__mail cursor-target" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <div className="wrap contact__grid">
              <div className="contact__form"><ContactForm /></div>
              <ul className="contact__social">
                {socials.map((s) => (
                  <li key={s.label}><a href={s.href} target="_blank" rel="noreferrer">{s.label} <FiArrowUpRight /></a></li>
                ))}
                <li><a href={RESUME_URL} target="_blank" rel="noreferrer">Résumé PDF <FiArrowUpRight /></a></li>
              </ul>
            </div>
          </section>
        </main>

        <footer className="foot">
          <div className="wrap foot__in">
            <span>© {new Date().getFullYear()} Vraj Shah · Bhopal</span>
            <span className="mono">React · GSAP · Lenis · WebGL · React Bits</span>
          </div>
        </footer>

        <div className="dock-host">
          <Dock items={dockItems} baseItemSize={Math.round(46 * UI_SCALE)} magnification={Math.round(68 * UI_SCALE)} panelHeight={Math.round(64 * UI_SCALE)} accentColor="#ff5a1f" showLabels />
        </div>

        {arch && <Architecture project={arch} onClose={closeArch} />}
      </div>
    </ClickSpark>
  );
}

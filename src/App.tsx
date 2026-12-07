import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { FiArrowUpRight, FiDownload, FiGithub, FiMaximize2 } from "react-icons/fi";
import Hero from "./components/Hero";
import Lightbox from "./components/Lightbox";
import ContactForm from "./components/ContactForm";
import { visuals } from "./components/Visuals";
import ClickSpark from "./components/bits/ClickSpark";
import ScrollVelocity from "./components/bits/ScrollVelocity";
import CountUp from "./components/bits/CountUp";
import Magnet from "./components/bits/Magnet";
import SpotlightCard from "./components/bits/SpotlightCard";
import { archive, EMAIL, experience, navLinks, papers, projects, RESUME_URL, socials, toolbox } from "./data";
import { bindDepthLayers, prefersReduced, scrollToHash, startPointerParallax, startSmoothScroll } from "./motion";
import "./App.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const statement =
  "In my first semester I started ScholarStack, a notes marketplace for VIT Bhopal. It now has 500+ active students and earns ₹10,000+ a month. Every page is served as scrambled tiles, so no note has ever been downloaded.";

function Nav({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const h = e.currentTarget.getAttribute("href");
    if (!h?.startsWith("#")) return;
    e.preventDefault();
    setOpen(false);
    scrollToHash(h);
  };
  useEffect(() => {
    document.documentElement.classList.toggle("is-locked", open);
  }, [open]);
  return (
    <>
      <header className={`nav${open ? " is-open" : ""}`}>
        <div className="wrap nav__in">
          <a href="#home" className="nav__mark" onClick={go} aria-label="Vraj Shah, back to top">
            <span className="nav__tile" aria-hidden="true"><i /><i /><i /><i /></span>
            Vraj Shah
          </a>
          <nav className="nav__links" aria-label="Primary">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={go} className={active === l.href.slice(1) ? "is-active" : undefined}>
                {l.label}
              </a>
            ))}
          </nav>
          <a className="btn btn--solid btn--sm nav__cta" href={RESUME_URL} target="_blank" rel="noreferrer">
            Résumé <FiArrowUpRight />
          </a>
          <button className="nav__toggle" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
            <span /><span />
          </button>
        </div>
      </header>
      <div id="menu" className={`menu${open ? " is-open" : ""}`} aria-hidden={!open}>
        <nav className="wrap menu__in" aria-label="Mobile">
          {navLinks.map((l, i) => (
            <a key={l.href} href={l.href} onClick={go} tabIndex={open ? 0 : -1} style={{ ["--i" as string]: i }}>
              <span className="mono">0{i + 1}</span>{l.label}
            </a>
          ))}
          <a href={RESUME_URL} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1} style={{ ["--i" as string]: navLinks.length }}>
            <span className="mono">PDF</span>Résumé
          </a>
        </nav>
      </div>
    </>
  );
}

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("home");
  const [diagram, setDiagram] = useState<{ src: string; title: string } | null>(null);
  const [peek, setPeek] = useState<string | null>(null);
  const peekRef = useRef<HTMLDivElement>(null);
  const closeDiagram = useCallback(() => setDiagram(null), []);

  useEffect(() => {
    history.scrollRestoration = "manual";
    const stopScroll = startSmoothScroll();
    const stopPointer = startPointerParallax();
    return () => { stopScroll(); stopPointer(); };
  }, []);

  // Which section is under the nav.
  useEffect(() => {
    const ids = ["home", ...navLinks.map((l) => l.href.slice(1))];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  // Archive hover preview follows the pointer.
  useEffect(() => {
    const el = peekRef.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    const move = (e: PointerEvent) => { xTo(e.clientX); yTo(e.clientY); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const scope = root.current!;
      bindDepthLayers(scope);

      // Statement: words light up as you read down.
      gsap.fromTo(
        ".statement__w",
        { opacity: 0.14 },
        { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: ".statement__text", start: "top 78%", end: "bottom 45%", scrub: true } },
      );

      // Work chapters.
      gsap.utils.toArray<HTMLElement>(".chapter").forEach((ch) => {
        const st = { trigger: ch, start: "top bottom", end: "bottom top", scrub: true };
        ScrollTrigger.create({ trigger: ch, start: "top bottom", end: "bottom top", toggleClass: "is-in" });
        gsap.fromTo(ch.querySelector(".chapter__num"), { yPercent: 30 }, { yPercent: -60, ease: "none", scrollTrigger: st });
        gsap.fromTo(ch.querySelector(".chapter__plate"), { yPercent: 14 }, { yPercent: -14, ease: "none", scrollTrigger: st });
        gsap.fromTo(ch.querySelector(".chapter__stage"), { y: 90 }, { y: -90, ease: "none", scrollTrigger: st });
        gsap.fromTo(ch.querySelectorAll(".chapter__chip"), { y: 160 }, { y: -160, ease: "none", stagger: 0.04, scrollTrigger: st });
        gsap.from(ch.querySelectorAll(".chapter__copy > *"), {
          y: 40, autoAlpha: 0, duration: 0.8, stagger: 0.07, ease: "power3.out",
          scrollTrigger: { trigger: ch, start: "top 70%", once: true },
        });

        // ScholarStack: tiles start scrambled and settle as the chapter scrolls in.
        const tiles = ch.querySelectorAll<HTMLElement>(".reader__tile");
        if (tiles.length) {
          const slots = gsap.utils.shuffle(Array.from(tiles).map((t) => ({ r: +t.dataset.r!, c: +t.dataset.c! })));
          tiles.forEach((t, i) => {
            gsap.fromTo(
              t,
              { xPercent: (slots[i].c - +t.dataset.c!) * 25, yPercent: (slots[i].r - +t.dataset.r!) * 20 },
              { xPercent: 0, yPercent: 0, ease: "power2.inOut", scrollTrigger: { trigger: ch, start: "top 85%", end: "top 15%", scrub: 0.6 } },
            );
          });
        }

        // ptxlite: dead instructions fold away, counters fall.
        const dead = ch.querySelectorAll(".code__lines .is-dead");
        if (dead.length) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: ch, start: "top 60%", end: "top 5%", scrub: 0.6 } });
          tl.to(dead, { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, stagger: 0.05, ease: "power1.in" }, 0);
          ch.querySelectorAll<HTMLElement>("[data-from]").forEach((n) => {
            const o = { v: +n.dataset.from! };
            tl.to(o, { v: +n.dataset.to!, ease: "none", onUpdate: () => { n.textContent = String(Math.round(o.v)); } }, 0);
          });
        }
      });

      // Toolbox: columns drift at different rates.
      gsap.utils.toArray<HTMLElement>(".tools__col").forEach((col, i) => {
        const d = [60, -40, 90, -20, 50][i % 5];
        gsap.fromTo(col, { y: d }, { y: -d, ease: "none", scrollTrigger: { trigger: ".tools", start: "top bottom", end: "bottom top", scrub: true } });
      });

      // Contact: the address slides in from the right while you approach it.
      gsap.fromTo(".contact__mail", { xPercent: 10 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: ".contact", start: "top bottom", end: "top 20%", scrub: true } });

      // Résumé sheet rises over its shadow.
      gsap.fromTo(".resume__sheet", { y: 120 }, { y: -40, ease: "none", scrollTrigger: { trigger: ".resume", start: "top bottom", end: "bottom top", scrub: true } });

      ScrollTrigger.refresh();
    },
    { scope: root },
  );

  return (
    <ClickSpark sparkColor={["#ff5a1f", "#f2efe8"]} sparkCount={9} sparkRadius={22} sparkSize={9} duration={420} shape="line">
      <div ref={root} className="site">
        <a className="skip" href="#main">Skip to content</a>
        <Nav active={active} />

        <main id="main">
          <Hero />

          {/* ── Statement ─────────────────────────── */}
          <section className="statement" data-theme="paper" data-depth-scope>
            <span className="statement__ghost" data-depth="-140" aria-hidden="true">₹10k</span>
            <div className="wrap">
              <p className="mono label">Where it started</p>
              <h2 className="statement__text">
                {statement.split(" ").map((w, i) => (
                  <span key={i} className="statement__w">{w} </span>
                ))}
              </h2>
              <dl className="stats">
                <div><dt>CGPA at VIT Bhopal</dt><dd><CountUp to={8.56} decimals={2} duration={1.6} /></dd></div>
                <div><dt>automated tests on ScholarStack</dt><dd><CountUp to={450} duration={1.6} suffix="+" /></dd></div>
                <div><dt>peer-reviewed papers</dt><dd><CountUp to={2} duration={1} /></dd></div>
                <div><dt>technical articles</dt><dd><CountUp to={40} duration={1.4} suffix="+" /></dd></div>
              </dl>
            </div>
          </section>

          <div className="band band--accent" aria-hidden="true">
            <ScrollVelocity
              texts={["Compilers · Platforms · Pipelines · Mobile ·", "C++ · TypeScript · Python · Dart · SQL · Bash ·"]}
              velocity={60}
              numCopies={6}
              outlineAlternate
              className="band__text"
            />
          </div>

          {/* ── Work ──────────────────────────────── */}
          <section id="work" className="work" data-theme="ink">
            <div className="wrap work__head">
              <p className="mono label">Selected work · 05</p>
              <h2 className="h-xl">Things I built that people use, plus one that runs on a GPU.</h2>
            </div>

            {projects.map((p, i) => {
              const Visual = visuals[p.id];
              return (
                <article key={p.id} className={`chapter${i % 2 ? " chapter--flip" : ""}`} id={`p-${p.id}`}>
                  <span className="chapter__num" aria-hidden="true">{p.index}</span>
                  <div className="wrap chapter__grid">
                    <div className="chapter__copy">
                      <p className="mono label">{p.index} · {p.when}</p>
                      <h3 className="chapter__title">{p.title}</h3>
                      <p className="chapter__kind">{p.kind}</p>
                      <p className="chapter__body">{p.body}</p>
                      <dl className="facts">
                        {p.facts.map((f) => (
                          <div key={f.label}><dd>{f.value}</dd><dt>{f.label}</dt></div>
                        ))}
                      </dl>
                      <ul className="stack" aria-label={`${p.title} stack`}>
                        {p.stack.map((s) => <li key={s}>{s}</li>)}
                      </ul>
                      <div className="chapter__links">
                        {p.live && (
                          <a className="btn btn--solid" href={p.live} target="_blank" rel="noreferrer">
                            {p.liveLabel} <FiArrowUpRight />
                          </a>
                        )}
                        <a className="btn btn--line" href={p.github} target="_blank" rel="noreferrer">
                          <FiGithub /> Read the code
                        </a>
                        {p.diagram && (
                          <button className="link-u" onClick={() => setDiagram({ src: p.diagram!, title: p.title })}>
                            <FiMaximize2 /> View the architecture
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="chapter__visual">
                      <div className="chapter__plate" aria-hidden="true" />
                      <div className="chapter__stage">
                        <Visual />
                      </div>
                      <span className="chapter__chip chapter__chip--a" aria-hidden="true">{p.facts[0].value} {p.facts[0].label}</span>
                      <span className="chapter__chip chapter__chip--b" aria-hidden="true">{p.facts[1].value} {p.facts[1].label}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          {/* ── Experience ────────────────────────── */}
          <section id="experience" className="exp" data-theme="paper" data-depth-scope>
            <span className="exp__ghost" data-depth-x="-160" aria-hidden="true">2023–2027</span>
            <div className="wrap">
              <p className="mono label">Experience and education</p>
              <h2 className="h-xl">Where I’ve worked, and where I study.</h2>
              <ol className="exp__list">
                {experience.map((e) => (
                  <li key={e.org} className="exp__row">
                    <div className="exp__when mono">{e.when}</div>
                    <div className="exp__who">
                      <h3>{e.org}</h3>
                      <p>{e.role}</p>
                      <ul className="stack stack--light">{e.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                    </div>
                    <ul className="exp__pts">
                      {e.points.map((pt) => <li key={pt}>{pt}</li>)}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ── Archive ───────────────────────────── */}
          <section className="archive" data-theme="paper">
            <div className="wrap">
              <p className="mono label">Earlier projects</p>
              <h2 className="h-l">Four smaller builds from the first two years.</h2>
              <ul className="archive__list" onPointerLeave={() => setPeek(null)}>
                {archive.map((a, i) => (
                  <li key={a.title}>
                    <a href={a.href} target="_blank" rel="noreferrer" className="archive__row" onPointerEnter={() => setPeek(a.diagram)}>
                      <span className="mono archive__i">0{i + 1}</span>
                      <span className="archive__t">{a.title}</span>
                      <span className="archive__w">{a.what}</span>
                      <span className="mono archive__s">{a.stack}</span>
                      <FiArrowUpRight className="archive__arrow" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div ref={peekRef} className={`peek${peek ? " is-on" : ""}`} aria-hidden="true">
              {archive.map((a) => (
                <img key={a.diagram} src={a.diagram} alt="" width={300} height={300} loading="lazy" className={peek === a.diagram ? "is-on" : undefined} />
              ))}
            </div>
          </section>

          {/* ── Toolbox ───────────────────────────── */}
          <section id="toolbox" className="tools" data-theme="ink">
            <div className="wrap">
              <p className="mono label">Toolbox</p>
              <h2 className="h-xl">What I reach for, grouped the way my résumé does it.</h2>
              <div className="tools__cols">
                {toolbox.map((g) => (
                  <div key={g.group} className="tools__col">
                    <SpotlightCard className="tools__card" spotlightColor="rgba(255, 90, 31, 0.22)" theme="dark">
                      <h3 className="mono">{g.group}</h3>
                      <ul>
                        {g.tools.map((t) => (
                          <li key={t.name}>
                            {t.icon ? <img src={`/icons/${t.icon}.svg`} alt="" width={26} height={26} loading="lazy" decoding="async" /> : <span className="tools__dot" aria-hidden="true" />}
                            {t.name}
                          </li>
                        ))}
                      </ul>
                    </SpotlightCard>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── Writing and recognition ───────────── */}
          <section id="writing" className="writing" data-theme="paper" data-depth-scope>
            <div className="wrap writing__grid">
              <div>
                <p className="mono label">Writing and recognition</p>
                <h2 className="h-xl">Two papers, forty articles, one hackathon podium.</h2>
              </div>
              <div className="writing__list">
                <div className="award" data-depth="40">
                  <span className="award__big">2nd</span>
                  <div><strong>Runner-up, HackByte</strong><p>IIT Jabalpur, a 36-hour hackathon.</p></div>
                </div>
                <div className="award" data-depth="20">
                  <span className="award__big">Top</span>
                  <div><strong>Finalist, Solvit Hackathon</strong><p>A municipal-services interface built in 12 hours.</p></div>
                </div>
                <h3 className="mono writing__sub">Papers</h3>
                {papers.map((p) => (
                  <a key={p.href} className="paper" href={p.href} target="_blank" rel="noreferrer">
                    <span>{p.title}</span><FiArrowUpRight aria-hidden="true" />
                  </a>
                ))}
                <a className="paper" href="https://medium.com/@vraj1012006shah" target="_blank" rel="noreferrer">
                  <span><img src="/icons/medium.svg" alt="" width={20} height={20} loading="lazy" /> 40+ articles on systems and software architecture, on Medium</span>
                  <FiArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          {/* ── Résumé ────────────────────────────── */}
          <section id="resume" className="resume" data-theme="ink">
            <div className="wrap resume__grid">
              <div className="resume__copy">
                <p className="mono label">Résumé · December 2026</p>
                <h2 className="h-xl">One page, everything above, in the order a recruiter reads it.</h2>
                <div className="resume__actions">
                  <Magnet padding={50} magnetStrength={4} tilt={0}>
                    <a className="btn btn--solid" href={RESUME_URL} target="_blank" rel="noreferrer">
                      Open the PDF <FiArrowUpRight />
                    </a>
                  </Magnet>
                  <a className="btn btn--line" href={RESUME_URL} download="Vraj_Shah_Resume.pdf">
                    <FiDownload /> Download it
                  </a>
                </div>
              </div>
              <a className="resume__sheet" href={RESUME_URL} target="_blank" rel="noreferrer" aria-label="Open Vraj Shah's résumé PDF">
                <div className="sheet">
                  <strong className="sheet__name">Vraj Shah</strong>
                  <span className="sheet__line">Bhopal, India · github.com/Vraj26shah</span>
                  {["Education", "Skills", "Work experience", "Projects", "Achievements"].map((h, i) => (
                    <div key={h} className="sheet__block">
                      <span className="sheet__h">{h}</span>
                      {Array.from({ length: [2, 3, 6, 7, 2][i] }, (_, j) => (
                        <i key={j} style={{ width: `${62 + ((i * 7 + j * 13) % 36)}%` }} />
                      ))}
                    </div>
                  ))}
                </div>
              </a>
            </div>
          </section>

          {/* ── Contact ───────────────────────────── */}
          <section id="contact" className="contact" data-theme="accent">
            <div className="wrap">
              <p className="mono label">Contact</p>
              <h2 className="h-xl contact__h">Hiring for an SDE role, or building something hard? Write to me.</h2>
            </div>
            <a className="contact__mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <div className="wrap contact__grid">
              <ContactForm />
              <div className="contact__side">
                <p>The form lands in my inbox straight away, and you get a copy of what you sent.</p>
                <ul className="contact__social">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target="_blank" rel="noreferrer" className="link-u">{s.label} <FiArrowUpRight aria-hidden="true" /></a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </main>

        <footer className="foot" data-theme="ink">
          <div className="wrap foot__in">
            <span>© {new Date().getFullYear()} Vraj Shah</span>
            <span className="mono">Built with React, GSAP, Lenis and React Bits</span>
            <a href="#home" className="link-u" onClick={(e) => { e.preventDefault(); scrollToHash("#home"); }}>Back to top</a>
          </div>
        </footer>

        {diagram && <Lightbox src={diagram.src} title={diagram.title} onClose={closeDiagram} />}
      </div>
    </ClickSpark>
  );
}

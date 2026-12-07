import { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiPause, FiPlay, FiX } from "react-icons/fi";
import type { Project } from "../data";

type Props = { project: Project; onClose: () => void };

const STEP_MS = 4200;

/**
 * "How it's built": what the project is and what it achieved, then one request walked through
 * the system step by step. Each step lights up the parts of the diagram it touches; it plays on
 * its own and any step can be picked by hand.
 */
export default function Architecture({ project: p, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const walkRef = useRef<HTMLElement>(null);
  const flow = p.arch.flow;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") { setPlaying(false); setStep((s) => Math.min(flow.length - 1, s + 1)); }
      if (e.key === "ArrowLeft") { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }
    };
    window.addEventListener("keydown", onKey);
    const y = window.scrollY;
    document.documentElement.classList.add("is-locked");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("is-locked");
      window.scrollTo(0, y);
    };
  }, [onClose, flow.length]);

  // Auto-advance; stops on the last step so the walk-through ends rather than looping forever.
  useEffect(() => {
    if (!playing) return;
    if (step >= flow.length - 1) { const t = window.setTimeout(() => setPlaying(false), STEP_MS); return () => clearTimeout(t); }
    const t = window.setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [playing, step, flow.length]);

  // Once the step bar is pinned (you've scrolled into the diagram), bring the lit part into view.
  useEffect(() => {
    const panel = panelRef.current, walk = walkRef.current;
    if (!panel || !walk || panel.scrollTop < walk.offsetTop - 4) return;
    const hit = panel.querySelector<HTMLElement>(".arch__node.is-hit");
    if (!hit) return;
    const top = hit.getBoundingClientRect().top - panel.getBoundingClientRect().top;
    const room = walk.offsetHeight + 16;
    if (top < room || top + hit.offsetHeight > panel.clientHeight - 16) {
      panel.scrollBy({ top: top - room, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }, [step]);

  const pick = (i: number) => { setPlaying(false); setStep(i); };
  const toggle = () => {
    if (!playing && step >= flow.length - 1) setStep(0);
    setPlaying((v) => !v);
  };
  const hits = new Set(flow[step]?.at ?? []);
  const focused = hits.size > 0;

  return (
    <div className="arch" role="dialog" aria-modal="true" aria-label={`How ${p.title} is built`} onClick={onClose}
      style={{ ["--ground" as string]: p.ground, ["--tint" as string]: p.tint }}>
      <div ref={panelRef} className="arch__panel" onClick={(e) => e.stopPropagation()}>
        <header className="arch__head">
          <div>
            <p className="mono arch__kicker">How it’s built</p>
            <h2 className="arch__title">{p.title}</h2>
            <p className="arch__kind">{p.kind}</p>
          </div>
          <button ref={closeRef} className="arch__close" onClick={onClose} aria-label="Close"><FiX /></button>
        </header>

        <div className="arch__lead">
          <p className="arch__body">{p.body}</p>
          <dl className="arch__facts">
            {p.facts.map((f) => (
              <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>
            ))}
          </dl>
        </div>

        <section ref={walkRef} className="arch__walk" aria-label="One request, step by step">
          <div className="arch__walkbar">
            <h3 className="mono arch__sub">Follow one request</h3>
            <div className="arch__ctrl">
              <button onClick={() => pick(Math.max(0, step - 1))} disabled={step === 0} aria-label="Previous step"><FiChevronLeft /></button>
              <button onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? <FiPause /> : <FiPlay />}</button>
              <button onClick={() => pick(Math.min(flow.length - 1, step + 1))} disabled={step === flow.length - 1} aria-label="Next step"><FiChevronRight /></button>
            </div>
          </div>
          <ol className="arch__steps">
            {flow.map((f, i) => (
              <li key={f.say} className={i === step ? "is-on" : i < step ? "is-done" : ""}>
                <button onClick={() => pick(i)} aria-current={i === step ? "step" : undefined}>
                  <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                  <i>{i === step && playing ? <em key={step} style={{ animationDuration: `${STEP_MS}ms` }} /> : null}</i>
                </button>
              </li>
            ))}
          </ol>
          <p className="arch__say" aria-live="polite" key={step}>{flow[step]?.say}</p>
        </section>

        <ol className={`arch__stages${focused ? " has-hit" : ""}`} style={{ ["--n" as string]: p.arch.stages.length }}>
          {p.arch.stages.map((s, i) => {
            const on = s.nodes.some((n) => hits.has(n.name));
            return (
              <li key={s.label} className={`arch__stage${on ? " is-on" : ""}`} style={{ ["--i" as string]: i }}>
                <p className="mono arch__label"><span>{String(i + 1).padStart(2, "0")}</span>{s.label}</p>
                <ul className="arch__nodes">
                  {s.nodes.map((n) => (
                    <li key={n.name} className={`arch__node${hits.has(n.name) ? " is-hit" : ""}`}>
                      <b>{n.name}</b>
                      <span>{n.note}</span>
                    </li>
                  ))}
                </ul>
                {i < p.arch.stages.length - 1 && <i className="arch__link" aria-hidden="true"><em /></i>}
              </li>
            );
          })}
        </ol>

        <div className="arch__foot">
          <div>
            <h3 className="mono arch__sub">Stack</h3>
            <ul className="chips arch__chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
          <div className="arch__links">
            {p.live && <a className="btn btn--tint btn--sm" href={p.live} target="_blank" rel="noreferrer">{p.liveLabel}</a>}
            <a className="btn btn--glass btn--sm" href={p.github} target="_blank" rel="noreferrer">Read the code</a>
          </div>
        </div>
      </div>
    </div>
  );
}

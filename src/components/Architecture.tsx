import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  FiX, FiUser, FiUsers, FiGlobe, FiSmartphone, FiServer, FiShield, FiCreditCard, FiDatabase, FiScissors, FiImage,
  FiFileText, FiCode, FiGitBranch, FiCpu, FiCheckCircle, FiKey, FiSearch, FiZap, FiSend, FiWifi, FiLayers, FiBox,
  FiRepeat, FiAlertTriangle, FiPlay, FiPause, FiChevronLeft, FiChevronRight,
} from "react-icons/fi";
import type { ChartIcon, Project } from "../data";

const ICONS: Record<ChartIcon, ReactNode> = {
  user: <FiUser />, users: <FiUsers />, web: <FiGlobe />, phone: <FiSmartphone />, server: <FiServer />, shield: <FiShield />,
  card: <FiCreditCard />, db: <FiDatabase />, cut: <FiScissors />, canvas: <FiImage />, file: <FiFileText />, code: <FiCode />,
  tree: <FiGitBranch />, cpu: <FiCpu />, check: <FiCheckCircle />, key: <FiKey />, search: <FiSearch />, zap: <FiZap />,
  send: <FiSend />, wifi: <FiWifi />, layers: <FiLayers />, box: <FiBox />, swap: <FiRepeat />, alert: <FiAlertTriangle />,
};

const STEP_MS = 3400;

type Props = { project: Project; onClose: () => void };

/** "How it's built": a flowchart of what happens, step by step, in words anyone can follow. */
export default function Architecture({ project: p, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const steps = p.arch.steps;
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { setPlaying(false); setAt((i) => Math.min(steps.length - 1, i + 1)); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { setPlaying(false); setAt((i) => Math.max(0, i - 1)); }
    };
    window.addEventListener("keydown", onKey);
    const y = window.scrollY;
    document.documentElement.classList.add("is-locked");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("is-locked");
      window.scrollTo(0, y);
    };
  }, [onClose, steps.length]);

  // walk through the steps on a loop until the visitor takes over
  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => setAt((i) => (i + 1) % steps.length), STEP_MS);
    return () => clearTimeout(id);
  }, [playing, at, steps.length]);

  const pick = (i: number) => { setPlaying(false); setAt(i); };
  const cur = steps[at];

  return (
    <div className="arch" role="dialog" aria-modal="true" aria-label={`How ${p.title} is built`} onClick={onClose}
      style={{ ["--ground" as string]: p.ground, ["--tint" as string]: p.tint }}>
      <div className="arch__panel" onClick={(e) => e.stopPropagation()}>
        <header className="arch__head">
          <div>
            <p className="mono arch__kicker">How it’s built</p>
            <h2 className="arch__title">{p.title}</h2>
            <p className="arch__kind">{p.arch.intro}</p>
          </div>
          <button ref={closeRef} className="arch__close" onClick={onClose} aria-label="Close"><FiX /></button>
        </header>

        <div className="fc">
          <ol className="fc__chart">
            {steps.map((s, i) => (
              <li key={s.title} className={`fc__row${i === at ? " is-on" : ""}${i < at ? " is-done" : ""}`}>
                <div className="fc__main">
                  <button type="button" className="fc__box" onClick={() => pick(i)} aria-current={i === at ? "step" : undefined}>
                    <span className="fc__icon" aria-hidden="true">{ICONS[s.icon]}</span>
                    <span className="fc__words">
                      <span className="fc__title"><em className="mono">{String(i + 1).padStart(2, "0")}</em>{s.title}</span>
                      <span className="mono fc__tech">{s.tech}</span>
                      <span className="fc__text">{s.text}</span>
                    </span>
                  </button>
                  {i < steps.length - 1 && (
                    <div className={`fc__edge${i === at ? " is-run" : ""}`} aria-hidden="true">
                      <i />
                      {s.edge && <span className="mono">{s.edge}</span>}
                    </div>
                  )}
                </div>
                {s.side && (
                  <div className="fc__side">
                    <span className="mono fc__when">{s.side.when}</span>
                    <div className="fc__alt">
                      <span className="fc__icon fc__icon--alt" aria-hidden="true">{ICONS[s.side.icon]}</span>
                      <span><b>{s.side.title}</b><span>{s.side.text}</span></span>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>

          <aside className="fc__info">
            <div className="fc__now" aria-live="polite">
              <p className="mono fc__count">Step {at + 1} of {steps.length}</p>
              <h3 className="fc__nowtitle">{cur.title}</h3>
              <p className="fc__nowtext">{cur.text}</p>
              <p className="mono fc__nowtech"><span>Built with</span>{cur.tech}</p>
              <div className="fc__ctrl">
                <button type="button" onClick={() => pick(Math.max(0, at - 1))} disabled={at === 0} aria-label="Previous step"><FiChevronLeft /></button>
                <button type="button" className="fc__play" onClick={() => setPlaying((v) => !v)}>
                  {playing ? <><FiPause /> Pause</> : <><FiPlay /> Play</>}
                </button>
                <button type="button" onClick={() => pick(Math.min(steps.length - 1, at + 1))} disabled={at === steps.length - 1} aria-label="Next step"><FiChevronRight /></button>
              </div>
              <div className="fc__bar" aria-hidden="true">{steps.map((_, i) => <i key={i} className={i <= at ? "on" : ""} />)}</div>
            </div>

            {p.arch.note && <p className="fc__note"><FiCheckCircle aria-hidden="true" /> {p.arch.note}</p>}

            <div>
              <h3 className="mono arch__sub">Stack</h3>
              <ul className="chips arch__chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
              <div className="arch__links">
                {p.live && <a className="btn btn--tint btn--sm" href={p.live} target="_blank" rel="noreferrer">{p.liveLabel}</a>}
                <a className="btn btn--glass btn--sm" href={p.github} target="_blank" rel="noreferrer">Read the code</a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

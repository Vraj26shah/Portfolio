import { useEffect, useRef, useState } from "react";
import { FiX } from "react-icons/fi";
import type { Project } from "../data";

type Props = { project: Project; onClose: () => void };

/** "How it's built": the project's architecture as a live diagram, then the path one request takes. */
export default function Architecture({ project: p, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  // the flow step being pointed at or tapped; its parts light up in the diagram
  const [step, setStep] = useState(-1);
  const hits = new Set(step >= 0 ? p.arch.flow[step].at : []);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const y = window.scrollY;
    document.documentElement.classList.add("is-locked");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("is-locked");
      window.scrollTo(0, y);
    };
  }, [onClose]);

  return (
    <div className="arch" role="dialog" aria-modal="true" aria-label={`How ${p.title} is built`} onClick={onClose}
      style={{ ["--ground" as string]: p.ground, ["--tint" as string]: p.tint }}>
      <div className="arch__panel" onClick={(e) => e.stopPropagation()}>
        <header className="arch__head">
          <div>
            <p className="mono arch__kicker">How it’s built</p>
            <h2 className="arch__title">{p.title}</h2>
            <p className="arch__kind">{p.kind}</p>
          </div>
          <button ref={closeRef} className="arch__close" onClick={onClose} aria-label="Close"><FiX /></button>
        </header>

        <div className="arch__board">
        <ol className={`arch__stages${hits.size ? " has-hit" : ""}`} style={{ ["--n" as string]: p.arch.stages.length }}>
          {p.arch.stages.map((s, i) => (
            <li key={s.label} className="arch__stage" style={{ ["--i" as string]: i }}>
              <p className="mono arch__label"><span>{String(i + 1).padStart(2, "0")}</span>{s.label}<small>{s.nodes.length} {s.nodes.length === 1 ? "part" : "parts"}</small></p>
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
          ))}
        </ol>
        </div>

        <div className="arch__foot">
          <div>
            <h3 className="mono arch__sub">One request, start to finish <em>· point at a step to see its parts</em></h3>
            <ol className="arch__flow">
              {p.arch.flow.map((f, i) => (
                <li key={f.say} className={i === step ? "is-on" : ""}
                  tabIndex={0}
                  onMouseEnter={() => setStep(i)} onMouseLeave={() => setStep(-1)}
                  onFocus={() => setStep(i)} onBlur={() => setStep(-1)}
                  onClick={() => setStep((s) => (s === i ? -1 : i))}>
                  {f.say}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="mono arch__sub">Stack</h3>
            <ul className="chips arch__chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            <div className="arch__links">
              {p.live && <a className="btn btn--tint btn--sm" href={p.live} target="_blank" rel="noreferrer">{p.liveLabel}</a>}
              <a className="btn btn--glass btn--sm" href={p.github} target="_blank" rel="noreferrer">Read the code</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

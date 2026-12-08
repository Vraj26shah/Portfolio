import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  FiX, FiUser, FiUsers, FiGlobe, FiSmartphone, FiServer, FiShield, FiCreditCard, FiDatabase, FiScissors, FiImage,
  FiFileText, FiCode, FiGitBranch, FiCpu, FiCheckCircle, FiKey, FiSearch, FiZap, FiSend, FiWifi, FiLayers, FiBox,
  FiRepeat, FiAlertTriangle, FiPlay, FiPause, FiChevronLeft, FiChevronRight, FiCalendar,
} from "react-icons/fi";
import type { ChartIcon, ChartStep, Project } from "../data";

const ICONS: Record<ChartIcon, ReactNode> = {
  user: <FiUser />, users: <FiUsers />, web: <FiGlobe />, phone: <FiSmartphone />, server: <FiServer />, shield: <FiShield />,
  card: <FiCreditCard />, db: <FiDatabase />, cut: <FiScissors />, canvas: <FiImage />, file: <FiFileText />, code: <FiCode />,
  tree: <FiGitBranch />, cpu: <FiCpu />, check: <FiCheckCircle />, key: <FiKey />, search: <FiSearch />, zap: <FiZap />,
  send: <FiSend />, wifi: <FiWifi />, layers: <FiLayers />, box: <FiBox />, swap: <FiRepeat />, alert: <FiAlertTriangle />,
};

const STEP_MS = 3400;

/** What travels along the arrow out of a step; a decision's arrow is its "yes" path. */
const edgeLabel = (s: ChartStep) => (s.kind === "check" ? `yes · ${s.edge ?? ""}` : s.edge ?? "");

/**
 * The row a "what if" box goes in: a free row in the same column that no arrow crosses (the arrow out of
 * this step runs between its row and the next step's row), nearest first. No free row: an extra row below.
 */
function sideLanes(steps: ChartStep[], lanes: number) {
  const out: number[] = [];
  steps.forEach((s, i) => {
    if (!s.side) return;
    const next = steps[i + 1]?.lane ?? s.lane;
    const lo = Math.min(s.lane, next), hi = Math.max(s.lane, next);
    const free = Array.from({ length: lanes }, (_, l) => l)
      .filter((l) => l < lo || l > hi)
      .sort((a, b) => Math.abs(a - s.lane) - Math.abs(b - s.lane) || b - a);
    out[i] = free.length ? free[0] : lanes;
  });
  return out;
}

type Edge = { d: string; lx: number; ly: number; lw: number; label: string; i: number };
type SideLink = { d: string; i: number };

type Props = { project: Project; onClose: () => void };

/** "How it's built": the project in full, then a swimlane flowchart of how it works. */
export default function Architecture({ project: p, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const { steps, lanes } = p.arch;
  const side = useMemo(() => sideLanes(steps, lanes.length), [steps, lanes.length]);
  const extraRow = side.some((l) => l === lanes.length);
  const rows = lanes.length + (extraRow ? 1 : 0);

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

  // Connectors are drawn from the boxes' real positions, so they stay exact at every width.
  const board = useRef<HTMLDivElement>(null);
  const boxes = useRef<(HTMLButtonElement | null)[]>([]);
  const sides = useRef<(HTMLDivElement | null)[]>([]);
  const [geo, setGeo] = useState<{ w: number; h: number; edges: Edge[]; links: SideLink[] }>({ w: 0, h: 0, edges: [], links: [] });

  const measure = useCallback(() => {
    const el = board.current;
    if (!el || !el.offsetWidth) return;
    const o = el.getBoundingClientRect();
    const box = (n: Element | null) => {
      const r = n!.getBoundingClientRect();
      const left = r.left - o.left, top = r.top - o.top;
      return { left, top, right: left + r.width, bottom: top + r.height, w: r.width, cx: left + r.width / 2, cy: top + r.height / 2 };
    };
    const edges: Edge[] = [];
    const links: SideLink[] = [];
    steps.forEach((s, i) => {
      const a = box(boxes.current[i]);
      const next = steps[i + 1];
      if (next) {
        const b = box(boxes.current[i + 1]);
        const label = edgeLabel(s);
        if (next.lane === s.lane) {
          edges.push({ i, label, d: `M${a.right},${a.cy} H${b.left - 3}`, lx: (a.right + b.left) / 2, ly: a.top - 6, lw: 150 });
        } else {
          const down = next.lane > s.lane;
          edges.push({ i, label, d: `M${a.cx},${down ? a.bottom : a.top} V${b.cy} H${b.left - 3}`,
            lx: (a.cx + b.left) / 2, ly: b.cy - 6, lw: Math.max(70, b.left - a.cx - 14) });
        }
      }
      if (s.side) {
        const c = box(sides.current[i]);
        const x = a.left + a.w * 0.78;
        const below = side[i] > s.lane;
        links.push({ i, d: below ? `M${x},${a.bottom} V${c.top - 3}` : `M${x},${a.top} V${c.bottom + 3}` });
      }
    });
    setGeo({ w: o.width, h: o.height, edges, links });
  }, [steps, side]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (board.current) ro.observe(board.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  // Long flows scroll sideways: keep the active step in view, and show which edges still hide steps.
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ l: false, r: false });
  const readEdges = useCallback(() => {
    const s = scroller.current;
    if (s) setEdges({ l: s.scrollLeft > 4, r: s.scrollLeft + s.clientWidth < s.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    readEdges();
    const s = scroller.current, b = boxes.current[at];
    if (!s || !b || s.scrollWidth <= s.clientWidth) return;
    const left = b.getBoundingClientRect().left - s.getBoundingClientRect().left + s.scrollLeft;
    s.scrollTo({ left: Math.max(0, left - s.clientWidth / 2 + b.offsetWidth / 2), behavior: "smooth" });
  }, [at, geo.w, readEdges]);

  const state = (i: number) => (i === at ? " is-on" : i < at ? " is-done" : "");

  return (
    <div className="arch" role="dialog" aria-modal="true" aria-label={`How ${p.title} is built`} onClick={onClose}
      style={{ ["--ground" as string]: p.ground, ["--tint" as string]: p.tint }}>
      <div className="arch__panel" onClick={(e) => e.stopPropagation()}>
        {/* Pinned to the top of the panel, so the way out is always on screen however far it is scrolled. */}
        <div className="arch__closebar">
          <button ref={closeRef} className="arch__close" onClick={onClose} aria-label="Close"><FiX aria-hidden="true" /><span>Close</span></button>
        </div>
        <header className="arch__head">
          <div className="arch__intro">
            <p className="mono arch__kicker">How it’s built</p>
            <h2 className="arch__title">{p.title}</h2>
            <p className="arch__kind">{p.kind} <span className="mono"><FiCalendar aria-hidden="true" /> {p.when}</span></p>
            <p className="arch__body">{p.body}</p>
          </div>
        </header>

        <dl className="arch__facts">
          {p.facts.map((f) => <div key={f.label}><dd>{f.value}</dd><dt>{f.label}</dt></div>)}
        </dl>

        <section className="map" aria-label="Architecture">
          <div className="arch__charthead">
            <h3 className="mono arch__sub">Architecture</h3>
            <p>Every part in the repository, layer by layer.</p>
          </div>
          <div className="map__sheet">
            {p.arch.system.map((l) => (
              <div key={l.layer} className="map__layer">
                <p className="map__name">{l.layer}</p>
                <ul className="map__parts">
                  {l.parts.map((part) => <li key={part.name}><b>{part.name}</b><span>{part.note}</span></li>)}
                </ul>
              </div>
            ))}
          </div>
          {p.arch.limits && (
            <p className="map__limits"><b>Known limits:</b> {p.arch.limits.join(" · ")}</p>
          )}
        </section>

        <div className="arch__charthead">
          <h3 className="mono arch__sub">One request, step by step</h3>
          <p>{p.arch.intro}</p>
          <ul className="sl__key" aria-label="Legend">
            <li><i className="k-pill" />Start / end</li>
            <li><i className="k-box" />Step</li>
            <li><i className="k-dia" />Decision</li>
            <li><i className="k-db" />Data store</li>
            <li><i className="k-alt" />What if</li>
          </ul>
        </div>

        {/* Desktop: swimlanes, one row per part of the system, steps left to right */}
        {edges.l || edges.r ? <p className="sl__hint mono">Scroll sideways or press play to follow all {p.arch.steps.length} steps →</p> : null}
        <div className={`sl__scroll${edges.l ? " is-l" : ""}${edges.r ? " is-r" : ""}`} ref={scroller} onScroll={readEdges}>
        <div className="sl" ref={board} style={{ ["--cols" as string]: steps.length, ["--rows" as string]: rows }}>
          {lanes.map((l, r) => (
            <div key={l.name} className="sl__lane" style={{ gridRow: r + 1 }}>
              <b>{l.name}</b><span className="mono">{l.tech}</span>
            </div>
          ))}
          {extraRow && <div className="sl__lane sl__lane--alt" style={{ gridRow: rows }}><b>If something fails</b><span className="mono">fallbacks</span></div>}

          {steps.map((s, i) => (
            <div key={s.title} className="sl__cell" style={{ gridColumn: i + 2, gridRow: s.lane + 1 }}>
              <button type="button" ref={(n) => { boxes.current[i] = n; }} onClick={() => pick(i)}
                className={`sl__box sl__box--${s.kind ?? "step"}${state(i)}`} aria-current={i === at ? "step" : undefined}>
                <span className="sl__icon" aria-hidden="true"><span>{ICONS[s.icon]}</span></span>
                <span className="sl__words">
                  <span className="sl__title"><em className="mono">{String(i + 1).padStart(2, "0")}</em>{s.title}</span>
                  <span className="mono sl__tech">{s.tech}</span>
                </span>
              </button>
            </div>
          ))}
          {steps.map((s, i) => s.side && (
            <div key={`side-${s.title}`} className="sl__cell" style={{ gridColumn: i + 2, gridRow: side[i] + 1 }}>
              <div ref={(n) => { sides.current[i] = n; }} className={`sl__alt${i === at ? " is-on" : ""}`}>
                <span className="mono sl__when">{s.side.when}</span>
                <span className="sl__alttitle"><span aria-hidden="true">{ICONS[s.side.icon]}</span>{s.side.title}</span>
                <span className="sl__alttext">{s.side.text}</span>
              </div>
            </div>
          ))}

          <svg className="sl__wires" width={geo.w} height={geo.h} aria-hidden="true">
            <defs>
              <marker id="sl-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="#c2410c" />
              </marker>
              <marker id="sl-a-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="#1d1c1a" />
              </marker>
            </defs>
            {geo.links.map((l) => <path key={`l${l.i}`} d={l.d} className={`sl__link${l.i === at ? " is-on" : ""}`} markerEnd="url(#sl-a-dim)" />)}
            {geo.edges.map((e) => (
              <path key={`e${e.i}`} d={e.d} className={`sl__wire${e.i === at ? " is-run" : e.i < at ? " is-done" : ""}`}
                markerEnd={e.i === at ? "url(#sl-a)" : "url(#sl-a-dim)"} />
            ))}
          </svg>
          {geo.edges.map((e) => e.label && (
            <span key={`t${e.i}`} className={`mono sl__label${e.i === at ? " is-run" : ""}`} style={{ left: e.lx, top: e.ly, maxWidth: e.lw }}>{e.label}</span>
          ))}
        </div>
        </div>

        {/* Phones: the same steps top to bottom */}
        <ol className="fc__chart">
          {steps.map((s, i) => (
            <li key={s.title} className={`fc__row${state(i)}`}>
              <div className="fc__main">
                <button type="button" className={`fc__box fc__box--${s.kind ?? "step"}`} onClick={() => pick(i)} aria-current={i === at ? "step" : undefined}>
                  <span className="fc__icon" aria-hidden="true">{ICONS[s.icon]}</span>
                  <span className="fc__words">
                    <span className="fc__title"><em className="mono">{String(i + 1).padStart(2, "0")}</em>{s.title}</span>
                    <span className="mono fc__tech">{lanes[s.lane].name} · {s.tech}</span>
                    <span className="fc__text">{s.text}</span>
                  </span>
                </button>
                {i < steps.length - 1 && (
                  <div className={`fc__edge${i === at ? " is-run" : ""}`} aria-hidden="true">
                    <i />
                    {s.edge && <span className="mono">{edgeLabel(s)}</span>}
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

        <div className="sl__now" aria-live="polite">
          <div className="sl__nowcopy">
            <p className="mono fc__count">Step {at + 1} of {steps.length} · {lanes[cur.lane].name}</p>
            <h3 className="fc__nowtitle">{cur.title}</h3>
            <p className="fc__nowtext">{cur.text}</p>
            <p className="mono fc__nowtech"><span>Built with</span>{cur.tech}</p>
          </div>
          <div className="sl__nowctrl">
            <div className="fc__ctrl">
              <button type="button" onClick={() => pick(Math.max(0, at - 1))} disabled={at === 0} aria-label="Previous step"><FiChevronLeft /></button>
              <button type="button" className="fc__play" onClick={() => setPlaying((v) => !v)}>
                {playing ? <><FiPause /> Pause</> : <><FiPlay /> Play</>}
              </button>
              <button type="button" onClick={() => pick(Math.min(steps.length - 1, at + 1))} disabled={at === steps.length - 1} aria-label="Next step"><FiChevronRight /></button>
            </div>
            <div className="fc__bar" aria-hidden="true">{steps.map((_, i) => <i key={i} className={i <= at ? "on" : ""} />)}</div>
          </div>
        </div>

        <div className="arch__foot2">
          <div>
            <h3 className="mono arch__sub">Full stack</h3>
            <ul className="chips arch__chips">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
            {p.arch.note && <p className="fc__note"><FiCheckCircle aria-hidden="true" /> {p.arch.note}</p>}
          </div>
          <div className="arch__links">
            {p.live && <a className="btn btn--tint btn--sm" href={p.live} target="_blank" rel="noreferrer">{p.liveLabel}</a>}
            <a className="btn btn--glass btn--sm" href={p.github} target="_blank" rel="noreferrer">Read the code</a>
            <button className="btn btn--glass btn--sm" onClick={onClose}><FiX aria-hidden="true" /> Back to the page</button>
          </div>
        </div>
      </div>
    </div>
  );
}

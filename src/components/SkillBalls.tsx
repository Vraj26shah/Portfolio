import { useEffect, useMemo, useRef, useState } from "react";
import { toolbox } from "../data";

type Ball = { x: number; y: number; vx: number; vy: number; r: number; el: HTMLDivElement | null; group: string };

const GROUPS = toolbox.filter((g) => g.group !== "Ideas I use");

/**
 * A pit of skill balls. They drop in when the section reaches the screen, roll under
 * gravity, and can be flicked or dragged. Physics only runs while it is on screen.
 */
export default function SkillBalls() {
  const box = useRef<HTMLDivElement>(null);
  const balls = useRef<Ball[]>([]);
  const [active, setActive] = useState<string | null>(null);

  const items = useMemo(() => GROUPS.flatMap((g) => g.tools.map((t) => ({ ...t, group: g.group }))), []);

  useEffect(() => {
    const host = box.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = host.clientWidth, H = host.clientHeight;
    const size = () => (W < 560 ? 28 : W < 1000 ? 38 : 46);
    const els = Array.from(host.querySelectorAll<HTMLDivElement>(".ball"));

    const place = (drop: boolean) => {
      const r = size();
      const cols = Math.max(1, Math.floor(W / (r * 2.1)));
      balls.current = els.map((el, i) => ({
        el,
        group: el.dataset.group!,
        r,
        x: r + ((i % cols) / cols) * (W - 2 * r) + Math.random() * 6,
        y: drop ? -r * 2 - Math.floor(i / cols) * r * 2.3 - Math.random() * 120 : H - r - Math.floor(i / cols) * r * 1.9,
        vx: (Math.random() - 0.5) * 2,
        vy: 0,
      }));
      els.forEach((el) => el.style.setProperty("--d", `${r * 2}px`));
    };

    let raf = 0, running = false, started = false;
    const pointer = { x: -999, y: -999, vx: 0, vy: 0, down: false, grab: -1 };

    const step = () => {
      const bs = balls.current;
      for (const b of bs) {
        b.vy += 0.5;
        b.vx *= 0.995; b.vy *= 0.995;
        // pointer nudges balls it passes through
        const dx = b.x - pointer.x, dy = b.y - pointer.y, d = Math.hypot(dx, dy);
        if (d < b.r + 26 && d > 0 && pointer.grab < 0) { b.vx += (dx / d) * 1.6 + pointer.vx * 0.25; b.vy += (dy / d) * 1.6 + pointer.vy * 0.25; }
        b.x += b.vx; b.y += b.vy;
        if (b.x < b.r) { b.x = b.r; b.vx *= -0.6; }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -0.6; }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy *= -0.45; b.vx *= 0.96; }
      }
      if (pointer.grab >= 0) {
        const g = bs[pointer.grab];
        g.vx = (pointer.x - g.x) * 0.3; g.vy = (pointer.y - g.y) * 0.3;
      }
      for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i], c = bs[j];
          const dx = c.x - a.x, dy = c.y - a.y, min = a.r + c.r, d2 = dx * dx + dy * dy;
          if (d2 < min * min && d2 > 0.01) {
            const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, push = (min - d) / 2;
            a.x -= nx * push; a.y -= ny * push; c.x += nx * push; c.y += ny * push;
            const rel = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
            if (rel < 0) { const k = -rel * 0.85; a.vx -= nx * k * 0.5; a.vy -= ny * k * 0.5; c.vx += nx * k * 0.5; c.vy += ny * k * 0.5; }
          }
        }
      }
      for (const b of bs) b.el!.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px, 0)`;
      pointer.vx *= 0.8; pointer.vy *= 0.8;
      raf = running ? requestAnimationFrame(step) : 0;
    };

    const start = () => {
      if (!started) { place(!reduced); started = true; }
      if (reduced) { for (let k = 0; k < 400; k++) { running = false; step(); } return; }
      if (!running) { running = true; raf = requestAnimationFrame(step); }
    };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.15 });
    io.observe(host);
    const ro = new ResizeObserver(() => {
      const nw = host.clientWidth, nh = host.clientHeight;
      if (Math.abs(nw - W) < 2 && Math.abs(nh - H) < 2) return;
      W = nw; H = nh;
      if (started) place(false);
    });
    ro.observe(host);

    const local = (e: PointerEvent) => { const r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pointer.vx = p.x - pointer.x; pointer.vy = p.y - pointer.y;
      if (Math.abs(pointer.vx) > 80) pointer.vx = 0;
      if (Math.abs(pointer.vy) > 80) pointer.vy = 0;
      pointer.x = p.x; pointer.y = p.y;
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      pointer.x = p.x; pointer.y = p.y;
      pointer.grab = balls.current.findIndex((b) => Math.hypot(b.x - p.x, b.y - p.y) < b.r);
      if (pointer.grab >= 0) host.setPointerCapture(e.pointerId);
    };
    const onUp = () => { pointer.grab = -1; };
    const onLeave = () => { pointer.x = pointer.y = -999; pointer.grab = -1; };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointerup", onUp);
    host.addEventListener("pointercancel", onUp);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      stop(); io.disconnect(); ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerup", onUp);
      host.removeEventListener("pointercancel", onUp);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const shake = () => balls.current.forEach((b) => { b.vy -= 10 + Math.random() * 8; b.vx += (Math.random() - 0.5) * 14; });

  return (
    <div className="balls">
      <div className="balls__bar">
        <div className="balls__filters" role="group" aria-label="Highlight a group">
          {GROUPS.map((g) => (
            <button key={g.group} className={`balls__chip${active === g.group ? " is-on" : ""}`} aria-pressed={active === g.group}
              onClick={() => setActive(active === g.group ? null : g.group)}>
              {g.group} <span>{g.tools.length}</span>
            </button>
          ))}
        </div>
        <button className="balls__shake mono" onClick={shake}>Shake ↻</button>
      </div>
      <div ref={box} className={`balls__pit${active ? " has-active" : ""}`} aria-label="Skills, drag or flick them">
        <p className="balls__ghost" aria-hidden="true"><span>{items.length}</span> tools. Grab one.</p>
        {items.map((t) => (
          <div key={t.name} className={`ball${active === t.group ? " is-on" : ""}`} data-group={t.group} title={t.name}>
            {t.icon ? <img src={`/icons/${t.icon}.svg`} alt="" draggable={false} width={40} height={40} /> : <b>{t.name}</b>}
            <span className="ball__tip">{t.name}</span>
          </div>
        ))}
      </div>
      <ul className="sr-only">{items.map((t) => <li key={t.name}>{t.group}: {t.name}</li>)}</ul>
    </div>
  );
}

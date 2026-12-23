import { useEffect, useMemo, useRef, useState } from "react";
import { toolbox } from "../data";

type Ball = { x: number; y: number; vx: number; vy: number; r: number; i: number; a: number; wait: number };
type Item = { name: string; icon?: string; group: string };

const GROUPS = toolbox.filter((g) => g.group !== "Ideas I use");

/**
 * A pit of skill balls drawn on one canvas. They drop in when the pit reaches the screen,
 * can be dragged, flicked or shaken, and the loop sleeps once everything has settled
 * or the pit leaves the screen, so it costs nothing while you scroll past.
 */
export default function SkillBalls() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const activeRef = useRef<string | null>(null);
  const api = useRef<{ wake: () => void; shake: () => void } | null>(null);
  const items: Item[] = useMemo(() => GROUPS.flatMap((g) => g.tools.map((t) => ({ ...t, group: g.group }))), []);

  useEffect(() => {
    activeRef.current = active;
    api.current?.wake();
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, R = 40;
    let balls: Ball[] = [];
    let raf = 0, visible = false, started = false, last = 0, calm = 0;
    let hover = -1;
    const pointer = { x: -999, y: -999, vx: 0, vy: 0, t: 0, grab: -1, inside: false, ox: 0, oy: 0 };

    // Icons rasterised once into small offscreen canvases.
    // Each logo is rasterised once into a small bitmap at ball size; drawing a vector image every
    // frame would re-render the SVG 60 times a second.
    const sprites: (HTMLCanvasElement | null)[] = items.map(() => null);
    const sprite = (i: number, size: number) => {
      const im = imgs[i];
      if (!im || !im.complete || !im.naturalWidth) return null;
      const px = Math.round(size * dpr);
      let sp = sprites[i];
      if (!sp || sp.width !== px) {
        sp = document.createElement("canvas");
        sp.width = sp.height = px;
        sp.getContext("2d")!.drawImage(im, 0, 0, px, px);
        sprites[i] = sp;
      }
      return sp;
    };
    // Ball shading also rendered once per size, then stamped.
    let shade: HTMLCanvasElement | null = null;
    const ballSprite = (r: number) => {
      const px = Math.round(r * 2 * dpr);
      if (shade && shade.width === px) return shade;
      shade = document.createElement("canvas");
      shade.width = shade.height = px;
      const g2 = shade.getContext("2d")!;
      g2.scale(dpr, dpr);
      const g = g2.createRadialGradient(r * 0.65, r * 0.6, r * 0.1, r, r, r);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.6, "#ebe6da"); g.addColorStop(1, "#b7b0a0");
      g2.fillStyle = g; g2.beginPath(); g2.arc(r, r, r, 0, Math.PI * 2); g2.fill();
      return shade;
    };

    const imgs: (HTMLImageElement | null)[] = items.map((t) => {
      if (!t.icon) return null;
      const im = new Image();
      im.decoding = "async";
      im.src = `/icons/${t.icon}.svg`;
      im.onload = () => { if (started) sprite(items.indexOf(t), R * 1.02); wake(); };
      return im;
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Size from the pit's area: all the balls together cover about a third of it, so they settle in
      // the lower part and leave the heading above them readable.
      // On desktop the caps grow with the page scale (index.css; the caps were drawn at a 12.8px root), so big screens get bigger balls, not more empty pit.
      const k = window.innerWidth >= 900 ? Math.max(1, parseFloat(getComputedStyle(document.documentElement).fontSize) / 12.8 || 1) : 1;
      R = Math.round(Math.min((W < 560 ? 30 : 42) * k, Math.max(18 * k, Math.sqrt((W * H * 0.34) / (Math.PI * items.length)))));
    };

    // Balls are released one after another from just above the pit, at random spots, with a little
    // sideways drift and spin, so they tumble in instead of landing all at once.
    const place = (drop: boolean) => {
      const cols = Math.max(1, Math.floor(W / (R * 2.05)));
      const order = items.map((_, i) => i).sort(() => Math.random() - 0.5);
      balls = items.map((_, i) => {
        const k = order.indexOf(i);
        return {
          i, r: R, a: Math.random() * Math.PI * 2,
          x: drop ? R + Math.random() * (W - 2 * R) : R + ((i % cols) + 0.5) * ((W - 2 * R) / cols),
          y: drop ? -R - 4 : H - R - Math.floor(i / cols) * R * 1.9,
          vx: drop ? (Math.random() - 0.5) * 160 : 0, vy: drop ? 120 + Math.random() * 80 : 0,
          wait: drop ? 0.25 + k * 0.07 : 0,
        };
      });
    };

    // After a layout change the balls stay where they are, scaled into the new box; nothing jumps.
    const refit = (oldW: number, oldH: number) => {
      for (const b of balls) {
        b.x = Math.min(W - b.r, Math.max(b.r, (b.x / (oldW || W)) * W));
        b.y = Math.min(H - b.r, b.y + (H - oldH));
        b.r = R;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const act = activeRef.current;
      for (const b of balls) {
        const it = items[b.i];
        const dim = act && it.group !== act;
        ctx.globalAlpha = dim ? 0.18 : 1;
        // shadow
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath(); ctx.ellipse(b.x + 3, b.y + b.r * 0.9, b.r * 0.8, b.r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
        // ball
        ctx.drawImage(ballSprite(b.r), b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        if (act && !dim) { ctx.lineWidth = 3; ctx.strokeStyle = "#ff5a1f"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); }
        const s = b.r * 1.02;
        const sp = sprite(b.i, s);
        if (sp) {
          ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
          ctx.drawImage(sp, -s / 2, -s / 2, s, s);
          ctx.restore();
        } else {
          ctx.fillStyle = "#14130f";
          ctx.font = `600 ${Math.round(b.r * 0.3)}px Geist, system-ui, sans-serif`;
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
          ctx.fillText(it.name, 0, 0, b.r * 1.7);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (hover >= 0) {
        const b = balls.find((x) => x.i === hover);
        if (b) {
          const label = items[hover].name;
          ctx.font = "600 12px Geist, system-ui, sans-serif";
          const w = ctx.measureText(label).width + 16;
          const x = Math.min(Math.max(b.x - w / 2, 4), W - w - 4), y = Math.max(b.y - b.r - 30, 4);
          ctx.fillStyle = "#f4f1ea";
          ctx.beginPath(); ctx.roundRect(x, y, w, 22, 6); ctx.fill();
          ctx.fillStyle = "#14130f"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
          ctx.fillText(label, x + 8, y + 11);
        }
      }
    };

    // Physics in seconds, with fixed substeps so it feels the same at 60 Hz and 144 Hz.
    const physics = (dt: number) => {
      const G = 1500, SUB = 3, h = dt / SUB;
      const WALL = 0.72, FLOOR = 0.55, BALL = 0.78, AIR = Math.pow(0.6, h); // restitution, air drag per second
      for (let s = 0; s < SUB; s++) {
        for (const b of balls) {
          if (b.wait > 0) { b.wait -= h; continue; }
          b.vy += G * h;
          b.vx *= AIR; b.vy *= AIR;
          if (pointer.inside && pointer.grab < 0) {
            // The hand only nudges a ball it actually brushes, in proportion to how fast it moves.
            const dx = b.x - pointer.x, dy = b.y - pointer.y, d = Math.hypot(dx, dy), reach = b.r + 4;
            const speed = Math.min(1500, Math.hypot(pointer.vx, pointer.vy));
            if (d < reach && d > 0 && speed > 40) {
              const k = (1 - d / reach) * speed * 2.2 * h;
              b.vx += (dx / d) * k * 0.6 + pointer.vx * k * 0.0016; b.vy += (dy / d) * k * 0.6 + pointer.vy * k * 0.0016;
            }
          }
          b.x += b.vx * h; b.y += b.vy * h;
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * WALL; }
          if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * WALL; }
          if (b.y < -b.r * 6) { b.y = -b.r * 6; b.vy = Math.abs(b.vy) * 0.3; }
          if (b.y > H - b.r) {
            b.y = H - b.r;
            b.vy = Math.abs(b.vy) > 60 ? -Math.abs(b.vy) * FLOOR : 0;
            b.vx *= Math.pow(0.35, h); // rolling friction
          }
          // Rolling: spin follows horizontal travel.
          b.a += (b.vx * h) / b.r;
        }
        if (pointer.grab >= 0) {
          // A soft spring towards the hand, so a held ball swings and lags a little like a real one.
          const g = balls[pointer.grab];
          const kx = (pointer.x - pointer.ox - g.x), ky = (pointer.y - pointer.oy - g.y);
          g.vx += (kx * 90 - g.vx * 11) * h;
          g.vy += (ky * 90 - g.vy * 11) * h - G * h * 0.85;
        }
        for (let i = 0; i < balls.length; i++) {
          const a = balls[i];
          if (a.wait > 0) continue;
          for (let j = i + 1; j < balls.length; j++) {
            const c = balls[j];
            if (c.wait > 0) continue;
            const dx = c.x - a.x, dy = c.y - a.y, min = a.r + c.r;
            if (Math.abs(dx) > min || Math.abs(dy) > min) continue;
            const d2 = dx * dx + dy * dy;
            if (d2 >= min * min || d2 < 0.0001) continue;
            const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, push = (min - d) * 0.5;
            const ia = pointer.grab === i ? 0.1 : 1, ic = pointer.grab === j ? 0.1 : 1; // a held ball is heavy
            a.x -= nx * push * ia; a.y -= ny * push * ia; c.x += nx * push * ic; c.y += ny * push * ic;
            const rel = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
            if (rel < 0) {
              const k = (-rel * (1 + BALL)) / (ia + ic);
              a.vx -= nx * k * ia; a.vy -= ny * k * ia; c.vx += nx * k * ic; c.vy += ny * k * ic;
              // glancing hits pass a little spin along
              const tx = -ny, ty = nx, slide = (c.vx - a.vx) * tx + (c.vy - a.vy) * ty;
              a.a += slide * 0.0004; c.a -= slide * 0.0004;
            }
          }
        }
      }
    };

    const frame = (t: number) => {
      const dt = Math.min((t - last) / 1000 || 0.016, 1 / 30);
      last = t;
      physics(dt);
      draw();
      let energy = 0;
      for (const b of balls) energy += Math.abs(b.vx) + Math.abs(b.vy);
      const queued = balls.some((b) => b.wait > 0);
      calm = !queued && energy / balls.length < 4 && pointer.grab < 0 ? calm + 1 : 0;
      pointer.vx *= 0.82; pointer.vy *= 0.82;
      raf = visible && calm < 40 ? requestAnimationFrame(frame) : 0;
    };

    function wake() {
      calm = 0;
      if (!started || !visible || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    const start = () => {
      visible = true;
      if (!started) {
        resize(); place(!reduced); started = true;
        if (reduced) { for (let k = 0; k < 240; k++) physics(1 / 60); draw(); return; }
      }
      if (!reduced) wake();
    };

    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) start(); else { visible = false; cancelAnimationFrame(raf); raf = 0; } }, { threshold: 0.2 });
    io.observe(canvas);
    let rw = 0;
    const ro = new ResizeObserver(() => {
      const w = canvas.clientWidth;
      if (!started || Math.abs(w - rw) < 2) { rw = w; return; }
      const ow = W, oh = H;
      rw = w; resize(); refit(ow, oh); draw(); wake();
    });
    ro.observe(canvas);

    let rect = canvas.getBoundingClientRect();
    const local = (e: PointerEvent) => ({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    const hit = (x: number, y: number) => balls.findIndex((b) => (b.x - x) ** 2 + (b.y - y) ** 2 < b.r * b.r);
    const onEnter = () => { rect = canvas.getBoundingClientRect(); pointer.inside = true; };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      const now = performance.now(), dtp = Math.max(8, now - pointer.t) / 1000;
      if (pointer.x > -900) {
        // smoothed hand velocity in px/s, used for flicks
        pointer.vx = pointer.vx * 0.5 + ((p.x - pointer.x) / dtp) * 0.5;
        pointer.vy = pointer.vy * 0.5 + ((p.y - pointer.y) / dtp) * 0.5;
      }
      pointer.t = now; pointer.x = p.x; pointer.y = p.y; pointer.inside = true;
      const hIdx = hit(p.x, p.y);
      const next = hIdx >= 0 ? balls[hIdx].i : -1;
      if (next !== hover) { hover = next; canvas.style.cursor = next >= 0 ? "grab" : ""; }
      if (e.pointerType === "mouse" || pointer.grab >= 0) wake();
    };
    const onDown = (e: PointerEvent) => {
      rect = canvas.getBoundingClientRect();
      const p = local(e);
      pointer.x = p.x; pointer.y = p.y;
      pointer.grab = hit(p.x, p.y);
      if (pointer.grab >= 0 && e.pointerType !== "mouse") { hover = balls[pointer.grab].i; pointer.inside = true; }
      if (pointer.grab >= 0) {
        const g = balls[pointer.grab];
        pointer.ox = p.x - g.x; pointer.oy = p.y - g.y; // hold the ball where it was grabbed
        pointer.vx = pointer.vy = 0; pointer.t = performance.now();
        canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; wake();
      }
    };
    const onUp = () => {
      if (pointer.grab >= 0) {
        // Let go: the ball keeps the hand's speed, so a flick throws it.
        const g = balls[pointer.grab], cap = 2600;
        g.vx = Math.max(-cap, Math.min(cap, (g.vx + pointer.vx * 0.7) / 1.7 * 1.2)); g.vy = Math.max(-cap, Math.min(cap, (g.vy + pointer.vy * 0.7) / 1.7 * 1.2));
      }
      pointer.grab = -1; canvas.style.cursor = ""; wake();
    };
    const onLeave = () => { pointer.inside = false; pointer.x = pointer.y = -999; hover = -1; if (!raf && started) draw(); };
    const onScroll = () => { rect = canvas.getBoundingClientRect(); };
    // A finger on a ball grabs it (the page does not scroll); a finger on empty space scrolls as usual.
    const onTouchStart = (e: TouchEvent) => {
      rect = canvas.getBoundingClientRect();
      const t = e.touches[0];
      if (t && hit(t.clientX - rect.left, t.clientY - rect.top) >= 0) e.preventDefault();
    };
    const onTouchEnd = () => { hover = -1; if (!raf && started) draw(); };
    canvas.addEventListener("touchstart", onTouchStart, { passive: false });
    canvas.addEventListener("touchend", onTouchEnd);
    canvas.addEventListener("pointerenter", onEnter);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    api.current = {
      wake,
      shake: () => { for (const b of balls) { b.vy -= 650 + Math.random() * 500; b.vx += (Math.random() - 0.5) * 600; } wake(); },
    };

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      canvas.removeEventListener("pointerenter", onEnter);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchend", onTouchEnd);
    };
  }, [items]);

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
        <button className="balls__shake mono" onClick={() => api.current?.shake()}>Shake ↻</button>
      </div>
      <div className="balls__pit">
        <p className="balls__ghost" aria-hidden="true"><span>{items.length}</span> tools. Grab one, throw it.</p>
        <canvas ref={canvasRef} className="balls__canvas" aria-label="Skills you can drag, throw and shake" role="img" />
      </div>
      <ul className="sr-only">{items.map((t) => <li key={t.name}>{t.group}: {t.name}</li>)}</ul>
    </div>
  );
}

import { useEffect, useRef } from "react";

const WORDS = ["VRAJ", "SHAH"];
const CREAM = "#f4f1ea", ACCENT = "#ff5a1f", HOT_CREAM = "#ffb347", HOT_ACCENT = "#ffe1a8";

/**
 * The name as a field of particles, like an LED matrix that compiles itself:
 * - it starts as the finished name, at its normal size, so it reads from the first frame,
 * - the pointer (or a finger) pushes them apart like sand and they glow hot, then spring back,
 * - a click or tap sends a shockwave through them,
 * - every few seconds a ripple rolls through, so it is never static.
 *
 * The real text stays in the DOM (hidden once the canvas is drawn) for layout, screen readers and
 * search. One canvas, typed arrays, batched drawing; the loop stops once everything has settled
 * or the hero is off screen.
 */
export default function HeroName() {
  const ref = useRef<HTMLHeadingElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const h1 = ref.current!, canvas = cvRef.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cells = Array.from(h1.querySelectorAll<HTMLElement>(".hn__c"));
    let dpr = 1, PAD = 0, W = 0, H = 0, STEP = 4, SIZE = 3;
    let N = 0;
    let hx = new Float32Array(0), hy = hx, x = hx, y = hx, vx = hx, vy = hx, heat = hx, wait = hx;
    let tone = new Uint8Array(0);
    let raf = 0, visible = true, last = 0, alive = true;
    // pointer in screen coordinates; turned into canvas coordinates once per frame
    const ptr = { x: -1e4, y: -1e4, cx: 0, cy: 0, on: false, t: 0 };
    let wave = -1; // x position of the idle ripple, -1 when none

    // Sample the letters, at the exact boxes the DOM text occupies, into particle home positions.
    const build = (intro: boolean) => {
      const mobile = window.innerWidth < 900;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      PAD = mobile ? 36 : 70;
      const r0 = h1.getBoundingClientRect();
      if (r0.width < 10) return false;
      W = Math.ceil(r0.width + PAD * 2); H = Math.ceil(r0.height + PAD * 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
      canvas.style.left = canvas.style.top = `${-PAD}px`;

      const fs = parseFloat(getComputedStyle(h1).fontSize);
      STEP = Math.max(3, Math.round(fs / (mobile ? 30 : 42)));
      SIZE = STEP * 0.8;

      const off = document.createElement("canvas");
      off.width = W; off.height = H;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.font = `1000 ${fs}px "Roboto Flex", "Arial Black", sans-serif`;
      (o as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = "ultra-expanded";
      o.textBaseline = "alphabetic";
      const lastWord = h1.querySelectorAll(".hn__w")[1];
      cells.forEach((c) => {
        const r = c.getBoundingClientRect();
        const ch = c.textContent ?? "";
        const m = o.measureText(ch);
        const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
        const sx = Math.min(1.5, Math.max(0.6, (r.width * 0.96) / (inkW || 1)));
        const cx = r.left - r0.left + PAD + r.width / 2, cy = r.top - r0.top + PAD + r.height / 2;
        o.save();
        o.translate(cx, cy + (asc - desc) / 2);
        o.scale(sx, 1);
        o.fillStyle = lastWord?.contains(c) ? "#00ff00" : "#ff0000";
        o.fillText(ch, -(m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, 0);
        o.restore();
      });
      const data = o.getImageData(0, 0, W, H).data;
      const px: number[] = [], py: number[] = [], pt: number[] = [];
      for (let j = Math.floor(STEP / 2); j < H; j += STEP) {
        for (let i = Math.floor(STEP / 2); i < W; i += STEP) {
          const k = (j * W + i) * 4;
          if (data[k + 3] > 140) { px.push(i); py.push(j); pt.push(data[k + 1] > data[k] ? 1 : 0); }
        }
      }
      N = px.length;
      hx = Float32Array.from(px); hy = Float32Array.from(py); tone = Uint8Array.from(pt);
      x = new Float32Array(N); y = new Float32Array(N); vx = new Float32Array(N); vy = new Float32Array(N);
      heat = new Float32Array(N); wait = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        if (intro) {
          // scattered, then released left to right: the name "compiles" across the screen
          const a = Math.random() * Math.PI * 2, d = 0.25 + Math.random() * 0.6;
          x[i] = hx[i] + Math.cos(a) * W * d * 0.5;
          y[i] = hy[i] + Math.sin(a) * H * d;
          wait[i] = (hx[i] / W) * 0.75 + Math.random() * 0.25;
          heat[i] = 1;
        } else { x[i] = hx[i]; y[i] = hy[i]; }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      h1.classList.add("hn--live");
      return true;
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      // four colour buckets, one fill each
      for (let pass = 0; pass < 4; pass++) {
        const t = pass & 1, hot = pass >> 1;
        ctx.fillStyle = hot ? (t ? HOT_ACCENT : HOT_CREAM) : (t ? ACCENT : CREAM);
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          if (tone[i] !== t || (heat[i] > 0.35 ? 1 : 0) !== hot) continue;
          const s = SIZE * (1 + heat[i] * 0.5);
          ctx.rect(x[i] - s / 2, y[i] - s / 2, s, s);
        }
        ctx.fill();
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(2.5, last ? (now - last) / 16.67 : 1);
      last = now;
      const R = Math.max(70, STEP * 24), R2 = R * R;
      if (ptr.on) { const r = canvas.getBoundingClientRect(); ptr.x = ptr.cx - r.left; ptr.y = ptr.cy - r.top; }
      const pointerLive = ptr.on && now - ptr.t < 1200;
      if (wave >= 0) { wave += dt * W / 80; if (wave > W + 60) wave = -1; }
      let moving = false;
      for (let i = 0; i < N; i++) {
        if (wait[i] > 0) { wait[i] -= dt / 60; moving = true; continue; }
        let ax = (hx[i] - x[i]) * 0.05, ay = (hy[i] - y[i]) * 0.05;
        if (pointerLive) {
          const dx = x[i] - ptr.x, dy = y[i] - ptr.y, d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const d = Math.sqrt(d2) || 1, f = 1 - d / R;
            ax += (dx / d) * f * f * 9; ay += (dy / d) * f * f * 9;
            if (f > heat[i]) heat[i] = f;
          }
        }
        if (wave >= 0) {
          const w = 1 - Math.abs(x[i] - wave) / 36;
          if (w > 0) { ay -= w * 0.45; if (w * 0.5 > heat[i]) heat[i] = w * 0.5; }
        }
        vx[i] = (vx[i] + ax * dt) * Math.pow(0.86, dt);
        vy[i] = (vy[i] + ay * dt) * Math.pow(0.86, dt);
        x[i] += vx[i] * dt; y[i] += vy[i] * dt;
        heat[i] *= Math.pow(0.95, dt);
        if (heat[i] < 0.01) heat[i] = 0;
        if (!moving && (Math.abs(vx[i]) > 0.02 || Math.abs(vy[i]) > 0.02 || Math.abs(hx[i] - x[i]) > 0.15 || Math.abs(hy[i] - y[i]) > 0.15 || heat[i] > 0)) moving = true;
      }
      draw();
      if ((moving || pointerLive || wave >= 0) && visible) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    const wake = () => { if (!raf && visible && alive) raf = requestAnimationFrame(frame); };

    const locate = (cx: number, cy: number) => {
      ptr.cx = cx; ptr.cy = cy; ptr.on = true; ptr.t = performance.now();
      wake();
    };
    const shock = (cx: number, cy: number) => {
      const r = canvas.getBoundingClientRect();
      const sx = cx - r.left, sy = cy - r.top;
      if (sx < 0 || sy < 0 || sx > W || sy > H) return;
      const R = Math.max(140, STEP * 50);
      for (let i = 0; i < N; i++) {
        const dx = x[i] - sx, dy = y[i] - sy, d = Math.hypot(dx, dy) || 1;
        if (d > R) continue;
        const f = (1 - d / R) * 22;
        vx[i] += (dx / d) * f + (Math.random() - 0.5) * 4;
        vy[i] += (dy / d) * f + (Math.random() - 0.5) * 4;
        heat[i] = 1;
      }
      wake();
    };
    const hero = h1.closest("section") ?? h1;
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") locate(e.clientX, e.clientY); };
    const onDown = (e: PointerEvent) => shock(e.clientX, e.clientY);
    const onLeave = () => { ptr.on = false; wake(); };
    const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) locate(t.clientX, t.clientY); };
    const onTouchEnd = () => { ptr.on = false; };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerdown", onDown);
    hero.addEventListener("pointerleave", onLeave);
    hero.addEventListener("touchstart", onTouch, { passive: true });
    hero.addEventListener("touchmove", onTouch, { passive: true });
    hero.addEventListener("touchend", onTouchEnd, { passive: true });

    const ripple = () => {
      if (!visible || document.hidden || performance.now() - ptr.t < 4000 || wave >= 0) return;
      wave = 0; wake();
    };
    const every = window.setInterval(ripple, 6500);

    let built = false;
    const start = () => {
      if (!alive || built) return;
      // start assembled, exactly where the text already is: the name is readable from the first frame
      built = build(false);
      if (built) draw();
    };
    // wait for the display font, so the particles take the real letter shapes
    const fontReady = document.fonts?.load(`1000 100px "Roboto Flex"`).catch(() => undefined) ?? Promise.resolve();
    Promise.race([fontReady, new Promise((r) => setTimeout(r, 2500))]).then(() => requestAnimationFrame(start));

    let lastW = window.innerWidth, rt = 0;
    const onResize = () => {
      if (Math.abs(window.innerWidth - lastW) < 2) return; // ignore phone toolbar height changes
      lastW = window.innerWidth;
      clearTimeout(rt);
      rt = window.setTimeout(() => { if (built) { build(false); draw(); } }, 200);
    };
    window.addEventListener("resize", onResize);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
    io.observe(h1);

    return () => {
      alive = false;
      cancelAnimationFrame(raf); clearInterval(every); clearTimeout(rt);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerdown", onDown);
      hero.removeEventListener("pointerleave", onLeave);
      hero.removeEventListener("touchstart", onTouch);
      hero.removeEventListener("touchmove", onTouch);
      hero.removeEventListener("touchend", onTouchEnd);
      h1.classList.remove("hn--live");
    };
  }, []);

  return (
    <h1 ref={ref} className="hero__name hn" aria-label="Vraj Shah">
      <span className="hn__row" aria-hidden="true">
        {WORDS.map((w) => (
          <span key={w} className="hn__w">
            {Array.from(w).map((ch, i) => <span key={i} className="hn__c">{ch}</span>)}
          </span>
        ))}
      </span>
      <canvas ref={cvRef} className="hn__cv" aria-hidden="true" />
    </h1>
  );
}
